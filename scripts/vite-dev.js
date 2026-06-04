/**
 * Starts tap-battle Vite on a free port (5173+).
 * Cleans stale project dev servers, retries on "port in use", and only prints
 * the success banner after Vite reports ready and the port accepts connections.
 */
import { spawn } from "child_process";
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  DEFAULT_DEV_PORT,
  MAX_DEV_PORT,
  getListeningPidsWin,
  getProcessCommandLineWin,
  isLikelyProjectDevProcess,
  isPortInUse,
  releaseProjectDevServerOnPort,
  releaseProjectDevServersInRange,
  sleep,
  waitForListen,
} from "./dev-port-utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TAP_BATTLE_DIR = path.resolve(__dirname, "../artifacts/tap-battle");
const PORT_FILE = path.join(TAP_BATTLE_DIR, ".dev-server-port");

const STARTUP_TIMEOUT_MS = 45_000;
const VITE_READY_RE = /VITE v[\d.]+\s+ready/i;
const VITE_LOCAL_RE = /Local:\s+(https?:\/\/[^\s]+)/i;
const PORT_IN_USE_RE = /port\s+\d+\s+is\s+already\s+in\s+use|EADDRINUSE/i;

function getPreferredPort() {
  const devPort = process.env.DEV_PORT;
  if (devPort !== undefined && devPort !== "") {
    const n = Number(devPort);
    if (!Number.isNaN(n) && n > 0) return n;
  }
  return DEFAULT_DEV_PORT;
}

function resolveViteBin() {
  const candidates = [
    path.join(TAP_BATTLE_DIR, "node_modules", "vite", "bin", "vite.js"),
    path.join(TAP_BATTLE_DIR, "node_modules", ".bin", "vite"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  try {
    const require = createRequire(path.join(TAP_BATTLE_DIR, "package.json"));
    const pkgJson = require.resolve("vite/package.json");
    const bin = path.join(path.dirname(pkgJson), "bin", "vite.js");
    if (fs.existsSync(bin)) return bin;
  } catch {
    // fall through
  }
  throw new Error(
    "Vite not found. Run `pnpm install` from the repo root, then try `pnpm dev` again.",
  );
}

function writePortFile(port) {
  try {
    fs.writeFileSync(PORT_FILE, String(port), "utf8");
  } catch (err) {
    console.warn(`[dev] Could not write ${PORT_FILE}:`, err.message);
  }
}

function printAccessBanner(port, localUrl) {
  const localhost = localUrl ?? `http://localhost:${port}/`;
  const local = `http://127.0.0.1:${port}/`;
  console.log("");
  console.log("═══════════════════════════════════════════════════════");
  console.log("  Tap Battle — dev server is running");
  console.log(`  Open in browser: ${localhost}`);
  console.log(`  (alternate)      ${local}`);
  console.log(`  Active port:     ${port}`);
  console.log("═══════════════════════════════════════════════════════");
  console.log("");
}

function logPortConflict(port) {
  const pids = getListeningPidsWin(port);
  if (pids.length === 0) {
    console.log(`[dev] Port ${port} is in use — trying next port…`);
    return;
  }
  for (const pid of pids) {
    const cmd = getProcessCommandLineWin(pid);
    const kind = isLikelyProjectDevProcess(cmd) ? "dev server" : "other process";
    console.log(`[dev] Port ${port} is in use by ${kind} (PID ${pid}) — trying next port…`);
  }
}

function forwardChunk(stream, chunk, state) {
  const text = chunk.toString();
  stream.write(text);
  if (PORT_IN_USE_RE.test(text)) state.portInUse = true;
  if (VITE_READY_RE.test(text)) state.viteReady = true;
  const localMatch = text.match(VITE_LOCAL_RE);
  if (localMatch) state.localUrl = localMatch[1];
}

/**
 * @returns {Promise<
 *   | { ok: true; port: number; localUrl?: string; child: import('child_process').ChildProcess }
 *   | { ok: false; reason: 'port_in_use' | 'failed'; message?: string }
 * >}
 */
function tryStartViteOnPort(viteBin, port) {
  return new Promise((resolve) => {
    const env = {
      ...process.env,
      PORT: String(port),
      BASE_PATH: process.env.BASE_PATH ?? "/",
    };

    const state = { portInUse: false, viteReady: false, localUrl: undefined };
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const child = spawn(
      process.execPath,
      [
        viteBin,
        "--config",
        "vite.config.ts",
        "--host",
        "0.0.0.0",
        "--port",
        String(port),
        "--strictPort",
      ],
      {
        cwd: TAP_BATTLE_DIR,
        env,
        stdio: ["inherit", "pipe", "pipe"],
      },
    );

    child.stdout?.on("data", (c) => forwardChunk(process.stdout, c, state));
    child.stderr?.on("data", (c) => forwardChunk(process.stderr, c, state));

    child.on("error", (err) => {
      finish({ ok: false, reason: "failed", message: err.message });
    });

    child.on("exit", (code) => {
      if (settled) return;
      if (state.portInUse) {
        finish({ ok: false, reason: "port_in_use" });
        return;
      }
      finish({
        ok: false,
        reason: "failed",
        message: code === null ? "Vite exited" : `Vite exited with code ${code}`,
      });
    });

    (async () => {
      const deadline = Date.now() + STARTUP_TIMEOUT_MS;
      while (Date.now() < deadline) {
        if (state.portInUse) {
          try {
            child.kill("SIGTERM");
          } catch {
            /* ignore */
          }
          await sleep(400);
          finish({ ok: false, reason: "port_in_use" });
          return;
        }

        if (child.exitCode !== null && !state.viteReady) {
          finish({
            ok: false,
            reason: state.portInUse ? "port_in_use" : "failed",
            message: `Vite exited with code ${child.exitCode}`,
          });
          return;
        }

        if (state.viteReady) {
          const listening = await waitForListen(port, 8000);
          if (listening) {
            finish({ ok: true, port, localUrl: state.localUrl, child });
            return;
          }
        }

        await sleep(150);
      }

      try {
        child.kill("SIGTERM");
      } catch {
        /* ignore */
      }
      finish({
        ok: false,
        reason: "failed",
        message: `Timed out starting Vite on port ${port}`,
      });
    })();
  });
}

async function startViteWithFallback(viteBin, preferredPort) {
  const stopped = await releaseProjectDevServersInRange(DEFAULT_DEV_PORT, MAX_DEV_PORT);
  if (stopped > 0) {
    console.log(`[dev] Cleaned up ${stopped} stale dev server process(es).`);
  }

  for (let port = preferredPort; port <= MAX_DEV_PORT; port++) {
    await releaseProjectDevServerOnPort(port);

    if (await isPortInUse(port)) {
      logPortConflict(port);
      continue;
    }

    if (port !== preferredPort) {
      console.log(`[dev] Port ${preferredPort} was busy → using ${port}`);
    }
    console.log(`[dev] Starting Vite on port ${port}…`);

    const result = await tryStartViteOnPort(viteBin, port);

    if (result.ok) {
      return result;
    }

    if (result.reason === "port_in_use") {
      await releaseProjectDevServerOnPort(port);
      continue;
    }

    throw new Error(result.message ?? "Failed to start Vite");
  }

  throw new Error(
    `No free port between ${preferredPort} and ${MAX_DEV_PORT}. Run: pnpm dev:stop`,
  );
}

async function main() {
  const preferred = getPreferredPort();
  const viteBin = resolveViteBin();
  const { port, localUrl, child } = await startViteWithFallback(viteBin, preferred);

  writePortFile(port);
  printAccessBanner(port, localUrl);

  child.on("exit", (code, signal) => {
    if (signal) {
      console.error(`[dev] Vite stopped (signal ${signal}).`);
      process.exit(1);
    }
    if (code !== 0 && code !== null) {
      console.error(`[dev] Vite exited with code ${code}.`);
      process.exit(code);
    }
  });
}

main().catch((err) => {
  console.error("[dev]", err.message ?? err);
  process.exit(1);
});
