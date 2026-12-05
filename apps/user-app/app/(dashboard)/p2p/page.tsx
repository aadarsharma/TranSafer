import type { Metadata } from "next";
import { Card } from "@repo/ui/card";
import { ActivityList } from "../../../components/ActivityList";
import { PageHeader } from "../../../components/PageHeader";
import { SendMoneyForm } from "../../../components/SendMoneyForm";
import { getBalance, getPinStatus, getRecentRecipients, getTransfers, requireUser } from "../../lib/data";

export const metadata: Metadata = { title: "Send money" };

export default async function P2PPage({ searchParams }: { searchParams: Promise<{ to?: string | string[] }> }) {
    const [user, balance, transfers, pin] = await Promise.all([requireUser(), getBalance(), getTransfers(), getPinStatus()]);
    const { to: raw } = await searchParams;
    const to = typeof raw === "string" ? raw.replace(/\D/g, "").slice(0, 10) : "";

    return <>
        <PageHeader title="Send money" subtitle="Instant transfers to any TranSafer user." />
        <div className="grid items-start gap-6 lg:grid-cols-2">
            <SendMoneyForm key={to} hasPin={pin.hasPin} demo={pin.demo} balance={balance.amount} ownNumber={user.number} recipients={getRecentRecipients(transfers)} initialNumber={to} />
            <Card title="Recent transfers">
                <ActivityList items={transfers.slice(0, 6)} empty="No transfers yet" />
            </Card>
        </div>
    </>
}
