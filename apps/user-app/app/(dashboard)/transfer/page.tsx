import type { Metadata } from "next";
import { Card } from "@repo/ui/card";
import { ActivityList } from "../../../components/ActivityList";
import { AddMoneyForm } from "../../../components/AddMoneyForm";
import { BalancePanel } from "../../../components/BalancePanel";
import { PendingDeposits } from "../../../components/PendingDeposits";
import { simulatorEnabled } from "../../lib/simulator";
import { PageHeader } from "../../../components/PageHeader";
import { getBalance, getDeposits, getPendingDeposits } from "../../lib/data";

export const metadata: Metadata = { title: "Add money" };

export default async function TransferPage() {
    const [balance, deposits, pending] = await Promise.all([getBalance(), getDeposits(5), getPendingDeposits()]);

    return <>
        <PageHeader title="Add money" subtitle="Top up your wallet from your bank." />
        <div className="grid items-start gap-6 lg:grid-cols-2">
            <AddMoneyForm simulated={simulatorEnabled()} />
            <div className="space-y-6">
                <BalancePanel amount={balance.amount} locked={balance.locked} />
                {simulatorEnabled() && <PendingDeposits deposits={pending} />}
                <Card title="Recent deposits">
                    <ActivityList items={deposits} empty="No deposits yet" />
                </Card>
            </div>
        </div>
    </>
}
