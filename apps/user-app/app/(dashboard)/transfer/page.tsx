import type { Metadata } from "next";
import { Card } from "@repo/ui/card";
import { ActivityList } from "../../../components/ActivityList";
import { AddMoneyForm } from "../../../components/AddMoneyForm";
import { BalancePanel } from "../../../components/BalancePanel";
import { PendingDeposits } from "../../../components/PendingDeposits";
import { simulatorEnabled } from "../../lib/simulator";
import { PageHeader } from "../../../components/PageHeader";
import { getBalance, getDeposits } from "../../lib/data";

export const metadata: Metadata = { title: "Add money" };

export default async function TransferPage() {
    const [balance, deposits] = await Promise.all([getBalance(), getDeposits()]);

    return <>
        <PageHeader title="Add money" subtitle="Top up your wallet from your bank." />
        <div className="grid items-start gap-6 lg:grid-cols-2">
            <AddMoneyForm simulated={simulatorEnabled()} />
            <div className="space-y-6">
                <BalancePanel amount={balance.amount} locked={balance.locked} />
                {simulatorEnabled() && <PendingDeposits deposits={deposits.filter(d => d.status === "Processing").map(d => ({ id: d.id, amount: d.amount, bank: d.party, time: d.time }))} />}
                <Card title="Recent deposits">
                    <ActivityList items={deposits.slice(0, 5)} empty="No deposits yet" />
                </Card>
            </div>
        </div>
    </>
}
