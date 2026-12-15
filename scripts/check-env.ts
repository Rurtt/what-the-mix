import env from "@next/env";
import { providers } from "../src/lib/ai/client";
env.loadEnvConfig(process.cwd());
console.log("AI providers ready:", providers(process.env).length);
for (const [key, feature] of Object.entries({
  DATABASE_URL: "Neon",
  SESSION_SECRET: "production sessions",
  AI_BASE_URL: "live AI",
  AI_MODEL: "live AI",
  AI_API_KEY: "live AI",
  [process.env.NEXT_PUBLIC_KUB_CHAIN_ID === "96"
    ? "MINTER_PRIVATE_KEY"
    : "TESTNET_MINTER_PRIVATE_KEY"]: "mint signing",
  DISCOVERY_CONTRACT_ADDRESS: "chain reads and signing",
  NEXT_PUBLIC_APP_URL: "production origin",
  NEXT_PUBLIC_WEB3AUTH_CLIENT_ID: "Google login",
  ELEVENLABS_API_KEY: "offline effects",
  MINT_DAILY_BUDGET_WEI: "mint signing",
  MINT_MIN_RESERVE_WEI: "mint signing",
  ENABLE_SOLANA: "Solana proof",
  ENABLE_USDT: "USDT checkout",
  PACK_TREASURY: "USDT checkout",
  PACK_PRICE_UNITS: "USDT checkout",
  PACK_CHECKOUT: "USDT checkout",
  USDT_ADDRESS: "USDT checkout",
  APPROVED_MINT_ELEMENT_ID: "single selected discovery",
  [process.env.NEXT_PUBLIC_KUB_CHAIN_ID === "96"
    ? "ENABLE_MAINNET_MINT"
    : "ENABLE_TESTNET_MINT"]: "sponsored transactions",
})) {
  const value = process.env[key];
  if (
    !value ||
    (key.endsWith("_WEI") && !/^\d+$/.test(value)) ||
    (key.startsWith("ENABLE_") && value !== "true")
  )
    console.log(key, "missing or disabled —", feature, "off");
}
