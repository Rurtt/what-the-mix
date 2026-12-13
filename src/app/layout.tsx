import localFont from "next/font/local";
import "./globals.css";
import { APP_NAME } from "@/config/game";
const pixel = localFont({
  src: "../../node_modules/@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff2",
  variable: "--pixel",
});
const space = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--space",
  weight: "300 700",
});
export const metadata = {
  title: APP_NAME,
  description: "Fuse two items. Discover a new world.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={pixel.variable + " " + space.variable}>
      <body>{children}</body>
    </html>
  );
}
