import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import db from "@repo/db/client";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || ""
        })
    ],
    callbacks: {
        async signIn({ user, account }) {
            if (!user.email || !account) {
                return false;
            }
            const auth_type = account.provider === "google" ? "Google" : "Github";

            await db.merchant.upsert({
                where: { email: user.email },
                create: { email: user.email, name: user.name, auth_type },
                update: { name: user.name, auth_type }
            });

            return true;
        }
    },
    secret: process.env.NEXTAUTH_SECRET
}
