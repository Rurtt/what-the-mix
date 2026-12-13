export function origin() {
  return new URL(
    process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000"),
  ).origin;
}
