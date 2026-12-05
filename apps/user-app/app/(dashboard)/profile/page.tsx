import type { Metadata } from "next";
import { PageHeader } from "../../../components/PageHeader";
import { NameForm, PasswordForm, PinForm } from "../../../components/ProfileForms";
import { getPinStatus, requireUser } from "../../lib/data";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
    const [user, pin] = await Promise.all([requireUser(), getPinStatus()]);

    return <>
        <PageHeader title="Profile" subtitle={`Signed in with ${user.number}`} />
        <div className="grid items-start gap-6 lg:grid-cols-2">
            <NameForm initialName={user.name ?? ""} />
            <PinForm hasPin={pin.hasPin} />
            <PasswordForm />
        </div>
    </>
}
