import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import env from "@next/env";
env.loadEnvConfig(process.cwd());
const keys = [
  "DATABASE_URL",
  "DATABASE_URL_UNPOOLED",
  "SESSION_SECRET",
  "AI_API_KEY",
  ...Array.from({ length: 8 }, (_, i) => "AI_API_KEY_" + (i + 2)),
  "MINTER_PRIVATE_KEY",
  "ELEVENLABS_API_KEY",
  "TEST_DATABASE_URL",
];
// A database URL starts with a public protocol. Match the password instead.
const markers = new Set();
for (const key of keys) {
  const value = process.env[key];
  if (!value) continue;
  if (key.endsWith("DATABASE_URL") || key === "DATABASE_URL_UNPOOLED") {
    markers.add(value);
    const password = new URL(value).password;
    if (password) {
      markers.add(password.slice(0, 12));
      markers.add(decodeURIComponent(password).slice(0, 12));
    }
  } else {
    markers.add(value.slice(0, 8));
  }
}
const git = (...args) =>
  execFileSync("git", args, { maxBuffer: 128 * 1024 * 1024 });
let count = 0;
function scan(buffer) {
  count++;
  const content = buffer.toString();
  if (
    [...markers].some((p) => content.includes(p)) ||
    /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|(?:^|\n)(?:AI_API_KEY(?:_\d)?|SESSION_SECRET|DATABASE_URL(?:_UNPOOLED)?|MINTER_PRIVATE_KEY|ELEVENLABS_API_KEY)\s*=[ \t]*[^\s#]/.test(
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
  "bundle files and Git streams. Configured secret markers",
  markers.size,
);
