import QRCode from "qrcode";
import Image from "next/image";
import { Feed } from "@/components/Feed";
import { APP_NAME } from "@/config/game";
import { origin } from "@/lib/auth/origin";
export const dynamic = "force-dynamic";
export default async function Live() {
  const url = origin();
  const qr = await QRCode.toString(url, { type: "svg", margin: 3 });
  return (
    <main className="projector">
      <Feed live />
      <section>
        <strong className="brand">
          <Image src="/logo.svg" alt={APP_NAME} width={260} height={120} />
        </strong>
        <div
          aria-label="Game QR code"
          role="img"
          dangerouslySetInnerHTML={{ __html: qr }}
        />
        <h2>
          {process.env.NEXT_PUBLIC_APP_URL ? "Scan to play" : "Local preview"}
        </h2>
        <small>{url}</small>
      </section>
    </main>
  );
}
