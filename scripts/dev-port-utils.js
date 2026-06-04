/**
 * Shared port / process helpers for local Vite dev (Windows-first).
 */
import net from "net";
import { execSync } from "child_process";

export const DEFAULT_DEV_PORT = 5173;
export const MAX_DEV_PORT = 5199;

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** True if something accepts TCP connections on this port. */
export function isPortListening(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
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

function canBindPort(port, host) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });
    server.listen(port, host);
  });
}

/** Port is unavailable if anything is listening or bind fails on 0.0.0.0 / 127.0.0.1. */
export async function isPortInUse(port) {
  if (await isPortListening(port)) return true;
  if (!(await canBindPort(port, "0.0.0.0"))) return true;
  if (!(await canBindPort(port, "127.0.0.1"))) return true;
  return false;
}

export function getProcessCommandLineWin(pid) {
  try {
    const out = execSync(
      `powershell -NoProfile -Command "(Get-CimInstance Win32_Process -Filter \\"ProcessId=${pid}\\").CommandLine"`,
      { encoding: "utf8", stdio: ["pipe", "pipe", "ignore"],
      },
    );
    return out.trim();
  } catch {
    try {
      const out = execSync(`wmic process where processid=${pid} get commandline`, {
        encoding: "utf8",
        stdio: ["pipe", "pipe", "ignore"],
      });
      return out.replace(/CommandLine\s*/i, "").trim();
    } catch {
      return "";
    }
  }
}

export function isLikelyProjectDevProcess(commandLine) {
  if (!commandLine) return false;
  return /vite-dev\.js|vite\.js|vite\\bin\\vite|\/vite\/bin\/vite|tap-battle|@workspace\/tap-battle/i.test(
    commandLine,
  );
}

/** PIDs listening on exact port (avoids matching :51730 when looking for :5173). */
export function getListeningPidsWin(port) {
  if (process.platform !== "win32") return [];
  try {
    const output = execSync("netstat -ano -p tcp", {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    });
    const pids = new Set();
    const portRe = new RegExp(`:${port}\\s`);
    for (const line of output.split(/\r?\n/)) {
      if (!line.includes("LISTENING") || !portRe.test(line)) continue;
      const pid = line.trim().split(/\s+/).pop();
      if (pid && /^\d+$/.test(pid) && pid !== "0") pids.add(Number(pid));
    }
    return [...pids];
  } catch {
    return [];
  }
}

export function getListenerPidWin(port) {
  const pids = getListeningPidsWin(port);
  return pids.length === 1 ? pids[0] : pids[0] ?? null;
}

export async function killPidWin(pid) {
  try {
    execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** Stop Vite / vite-dev listeners on one port (project dev servers only). */
export async function releaseProjectDevServerOnPort(port) {
  if (process.platform !== "win32") return 0;
  const pids = getListeningPidsWin(port);
  let stopped = 0;
  for (const pid of pids) {
    const cmd = getProcessCommandLineWin(pid);
    if (!isLikelyProjectDevProcess(cmd)) continue;
    if (await killPidWin(pid)) {
      console.log(`[dev] Stopped stale dev server (PID ${pid}) on port ${port}`);
      stopped++;
    }
  }
  if (stopped > 0) await sleep(500);
  return stopped;
}

export async function releaseProjectDevServersInRange(start, end) {
  let total = 0;
  for (let port = start; port <= end; port++) {
    total += await releaseProjectDevServerOnPort(port);
  }
  return total;
}

export async function waitForListen(port, timeoutMs, host = "127.0.0.1") {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPortListening(port, host)) return true;
    await sleep(200);
  }
  return false;
}

export async function waitForListenerPid(port, expectedPid, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const listener = getListenerPidWin(port);
    if (listener === expectedPid) return true;
    await sleep(200);
  }
  return false;
}

export async function findAvailablePort(start, end = MAX_DEV_PORT) {
  for (let port = start; port <= end; port++) {
    await releaseProjectDevServerOnPort(port);
    if (!(await isPortInUse(port))) return port;
  }
  return null;
}
