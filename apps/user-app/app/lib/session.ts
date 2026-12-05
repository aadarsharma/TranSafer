import prisma from "@repo/db/client";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { cache } from "react";
import { authOptions } from "./auth";

// The signed-in user, or null. Reads the database so deleted users and
// sessions from before a password change are rejected.
export const currentUser = cache(async () => {
    const session = await getServerSession(authOptions);
    const id = Number(session?.user?.id);
    if (!id) return null;
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, number: true, sessionVersion: true, isDemo: true } });
    return user && user.sessionVersion === (session?.user?.version ?? 0) ? user : null;
});

export async function requireUser() {
    const user = await currentUser();
    if (!user) {
        redirect("/signin");
    }
    return user;
}
