import type { Metadata } from "next";
import { PageHeader } from "../../../components/PageHeader";
import { TransactionExplorer } from "../../../components/TransactionExplorer";
import { getActivityPage } from "../../lib/data";
import { parseFilters } from "../../lib/filters";

export const metadata: Metadata = { title: "Transactions" };

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const { kind, search, page } = parseFilters(await searchParams);
    const result = await getActivityPage({ kind, search }, page);

    return <>
        <PageHeader title="Transactions" subtitle="Every deposit and transfer in one place." />
        <TransactionExplorer {...result} kind={kind} search={search} />
    </>
}
