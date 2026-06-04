import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const lockfiles = ["package-lock.json", "yarn.lock"];

for (const name of lockfiles) {
  const filePath = path.join(rootDir, name);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

const userAgent = process.env.npm_config_user_agent || "";
if (!userAgent.includes("pnpm/")) {
  console.error("Use pnpm instead of npm or yarn to install dependencies.");
  process.exit(1);
}
