import type { Metadata } from "next";
import { PageHeader } from "../../../components/PageHeader";
import { TransactionExplorer } from "../../../components/TransactionExplorer";
import { getActivity } from "../../lib/data";

export const metadata: Metadata = { title: "Transactions" };

export default async function TransactionsPage() {
    const activity = await getActivity();

    return <>
        <PageHeader title="Transactions" subtitle="Every deposit and transfer in one place." />
        <TransactionExplorer items={activity} />
    </>
}
