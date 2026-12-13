import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import env from "@next/env";
env.loadEnvConfig(process.cwd());
const keys = [
  "DATABASE_URL",
  "SESSION_SECRET",
  "AI_API_KEY",
  "MINTER_PRIVATE_KEY",
  "ELEVENLABS_API_KEY",
  "TEST_DATABASE_URL",
];
const prefixes = keys.flatMap((k) =>
  process.env[k] ? [process.env[k].slice(0, 8)] : [],
);
const git = (...args) =>
  execFileSync("git", args, { maxBuffer: 128 * 1024 * 1024 });
let count = 0;
function scan(buffer) {
  count++;
  const content = buffer.toString();
  if (
    prefixes.some((p) => content.includes(p)) ||
    /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|(?:^|\n)(?:AI_API_KEY|SESSION_SECRET|DATABASE_URL|MINTER_PRIVATE_KEY|ELEVENLABS_API_KEY)\s*=[ \t]*[^\s#]/.test(
      content,
    )
  )
    throw Error("Potential secret found. Inspect privately.");
}
for (const file of readdirSync(".next/static", {
  recursive: true,
  withFileTypes: true,
})) {
  if (file.isFile()) scan(readFileSync(file.parentPath + "/" + file.name));
}
scan(git("log", "--all", "--no-color", "--format=%B", "-p", "--no-ext-diff"));
scan(git("diff", "HEAD", "--no-color"));
console.log(
  "Checked",
  count,
  "bundle files and Git streams. Configured secret prefixes",
  prefixes.length,
);
