/**
 * Shows the last dev server port (from .dev-server-port) and whether something is listening.
 */
import fs from "fs";
import net from "net";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT_FILE = path.resolve(__dirname, "../artifacts/tap-battle/.dev-server-port");
const DEFAULT_PORT = 5173;

function isPortListening(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: "127.0.0.1" });
    const done = (ok) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(500);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
}

function findListeningDevPort() {
  if (process.platform !== "win32") return null;
  try {
    const output = execSync("netstat -ano | findstr LISTENING", {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    });
    for (let port = 5173; port <= 5199; port++) {
      if (output.includes(`:${port}`) && output.includes("LISTENING")) {
        return port;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function main() {
  let recorded = null;
  if (fs.existsSync(PORT_FILE)) {
    const n = Number(fs.readFileSync(PORT_FILE, "utf8").trim());
    if (!Number.isNaN(n) && n > 0) recorded = n;
  }

  const port = recorded ?? DEFAULT_PORT;
  const up = await isPortListening(port);
  const scanned = up ? port : await findListeningDevPort();

  if (scanned && (await isPortListening(scanned))) {
    console.log(`Dev server is running on port ${scanned}`);
    console.log(`  http://localhost:${scanned}/`);
    return;
  }

  console.log("No dev server detected on ports 5173–5199.");
  if (recorded) {
    console.log(`  Last recorded port: ${recorded} (run pnpm dev to start)`);
  } else {
    console.log("  Run: pnpm dev");
  }
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
