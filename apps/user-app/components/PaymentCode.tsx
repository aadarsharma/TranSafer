import { Card } from "@repo/ui/card";
import QRCode from "qrcode";

// A phone camera opens this link, which fills in the recipient on the send page
export async function PaymentCode({ number }: { number: string }) {
    const base = process.env.NEXTAUTH_URL || "http://localhost:3001";
    const src = await QRCode.toDataURL(new URL(`/p2p?to=${number}`, base).toString(), { width: 440, margin: 1 });
    return <Card title="Your payment code">
        <div className="flex flex-col items-center text-center">
            {/* A generated data URL gains nothing from next/image */}
            <img src={src} alt={`QR code to send money to ${number}`} width={220} height={220} />
            <p className="mt-3 text-sm font-medium">{number}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Scan with a phone camera to pay you</p>
        </div>
    </Card>
}
