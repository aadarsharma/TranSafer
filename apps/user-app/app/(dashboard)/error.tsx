"use client"
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";

export default function ErrorPage({ reset }: { reset: () => void }) {
    return <Card title="Something went wrong">
        <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">We could not load this page.</p>
        <Button onClick={reset}>Try again</Button>
    </Card>
}
