export interface Activity {
    key: string;
    id: number;
    note?: string;
    kind: "deposit" | "sent" | "received";
    time: Date;
    amount: number;
    party: string;
    number?: string;
    status: "Success" | "Processing" | "Failure";
}
