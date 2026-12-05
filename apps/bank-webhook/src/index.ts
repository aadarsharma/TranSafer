import "dotenv/config";
import { timingSafeEqual } from "crypto";
import express from "express";
import db from "@repo/db/client";
import { settleDeposit } from "@repo/db/settle";

const secret = process.env.HDFC_WEBHOOK_SECRET;
if (!secret) {
    console.error("HDFC_WEBHOOK_SECRET is not set");
    process.exit(1);
}

function isFromBank(received: string | undefined) {
    const encoder = new TextEncoder();
    const a = encoder.encode(received ?? "");
    const b = encoder.encode(secret as string);
    return a.length === b.length && timingSafeEqual(a, b);
}

const app = express();

app.use(express.json())

app.post("/hdfcWebhook", async (req, res) => {
    if (!isFromBank(req.get("x-webhook-secret"))) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const { token, user_identifier, amount } = req.body ?? {};
    if (typeof token !== "string" || !token) {
        return res.status(400).json({ message: "Invalid token" });
    }

    try {
        const deposit = await db.onRampTransaction.findUnique({ where: { token } });
        // The request must match what was recorded when the transaction was created
        const matches = deposit && deposit.userId === Number(user_identifier) && deposit.amount === Number(amount);
        const captured = matches ? await settleDeposit(db, token, "Success") : false;

        if (!captured) {
            return res.status(409).json({ message: "No matching pending transaction" });
        }
        res.json({ message: "Captured" })
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: "Error while processing webhook" })
    }
})

app.listen(3003);
