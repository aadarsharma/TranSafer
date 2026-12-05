import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@repo/ui/card";
import { ActivityList } from "../../../components/ActivityList";
import { BalancePanel } from "../../../components/BalancePanel";
import { CashFlowChart } from "../../../components/CashFlowChart";
import { PendingDeposits } from "../../../components/PendingDeposits";
import { simulatorEnabled } from "../../lib/simulator";
import { PageHeader } from "../../../components/PageHeader";
import { getActivity, getBalance, getMoneyRequests, getMonthlyFlow, getRecentRecipients, getPendingDeposits, requireUser } from "../../lib/data";
import { formatINR } from "../../lib/format";
import type { Activity } from "../../lib/types";

export const metadata: Metadata = { title: "Home" };

const total = (items: Activity[]) => items.reduce((sum, item) => sum + item.amount, 0);

export default async function DashboardPage() {
    // The chart covers six calendar months, so seven months of history is always enough
    const halfYear = new Date(Date.now() - 215 * 24 * 60 * 60 * 1000);
    const [user, balance, activity, latest, pendingDeposits, recipients] = await Promise.all([
        requireUser(), getBalance(), getActivity({ since: halfYear }), getActivity({}, 5), getPendingDeposits(), getRecentRecipients()
    ]);
    const since = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recent = activity.filter(a => a.status === "Success" && a.time.getTime() >= since);
    const waiting = (await getMoneyRequests()).filter(r => r.incoming && r.status === "Pending");

    const stats = [
        { label: "In, last 30 days", value: formatINR(total(recent.filter(a => a.kind !== "sent"))), tone: "text-emerald-600 dark:text-emerald-400" },
        { label: "Out, last 30 days", value: formatINR(total(recent.filter(a => a.kind === "sent"))), tone: "text-slate-900 dark:text-slate-100" },
        { label: `Pending deposits (${pendingDeposits.length})`, value: formatINR(pendingDeposits.reduce((sum, d) => sum + d.amount, 0)), tone: pendingDeposits.length ? "text-amber-600 dark:text-amber-400" : "text-slate-900 dark:text-slate-100" },
    ];

    const pendingList = simulatorEnabled() && <PendingDeposits deposits={pendingDeposits} />;

    return <>
        <PageHeader title={user.name ? `Hi, ${user.name.charAt(0).toUpperCase()}${user.name.slice(1)}` : "Welcome"} subtitle="Here is what is happening in your wallet." />
        <div className="space-y-6">
            <BalancePanel amount={balance.amount} locked={balance.locked} actions />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {stats.map(stat => <Card key={stat.label} className="last:col-span-2 sm:last:col-span-1">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                    <p className={`mt-2 break-words text-xl font-bold tabular-nums sm:text-2xl ${stat.tone}`}>{stat.value}</p>
                </Card>)}
            </div>
            {waiting.length > 0 && <Link href="/requests" className="block rounded-2xl border border-brand-200 dark:border-brand-800 bg-brand-50 dark:bg-brand-900/40 px-5 py-4 text-sm font-medium text-brand-800 dark:text-brand-100 hover:bg-brand-100 dark:hover:bg-brand-900/70">
                {waiting.length === 1 ? "1 money request is" : `${waiting.length} money requests are`} waiting for you. Review →
            </Link>}
            {pendingList}
            <CashFlowChart data={getMonthlyFlow(activity)} />
            <div className="grid items-start gap-6 lg:grid-cols-3">
                <Card title="Recent activity" className="lg:col-span-2" action={<Link href="/transactions" className="text-sm font-medium text-brand-600 dark:text-brand-300 hover:underline">View all</Link>}>
                    <ActivityList items={latest} />
                </Card>
                <Card title="Pay again">
                    {recipients.length ? <ul className="space-y-1">
                        {recipients.map(r => <li key={r.number}>
                            <Link href={`/p2p?to=${encodeURIComponent(r.number)}`} className="-mx-2 flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800">
                                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 dark:bg-brand-900/70 font-semibold uppercase text-brand-700 dark:text-brand-200">{r.name.charAt(0)}</span>
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-medium capitalize">{r.name}</span>
                                    <span className="block text-xs text-slate-500 dark:text-slate-400">{r.number}</span>
                                </span>
                            </Link>
                        </li>)}
                    </ul> : <p className="text-sm text-slate-500 dark:text-slate-400">People you send money to will appear here.</p>}
                </Card>
            </div>
        </div>
    </>
}
