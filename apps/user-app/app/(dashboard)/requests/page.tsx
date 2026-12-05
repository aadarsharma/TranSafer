import type { Metadata } from "next";
import { PageHeader } from "../../../components/PageHeader";
import { PaymentCode } from "../../../components/PaymentCode";
import { RequestForm } from "../../../components/RequestForm";
import { RequestList } from "../../../components/RequestList";
import { getMoneyRequests, getPinStatus, requireUser } from "../../lib/data";

export const metadata: Metadata = { title: "Request money" };

export default async function RequestsPage() {
    const [user, requests, pin] = await Promise.all([requireUser(), getMoneyRequests(), getPinStatus()]);

    return <>
        <PageHeader title="Request money" subtitle="Ask friends to pay you, or share your payment code." />
        <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="space-y-6">
                <RequestForm />
                <PaymentCode number={user.number} />
            </div>
            <div className="space-y-6">
                <RequestList pinStatus={pin} title="Waiting for you" requests={requests.filter(r => r.incoming)} empty="Nobody has asked you for money." />
                <RequestList title="Your requests" requests={requests.filter(r => !r.incoming)} empty="You have not requested money yet." />
            </div>
        </div>
    </>
}
