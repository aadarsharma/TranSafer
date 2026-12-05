import db from "@repo/db/client";
import { allow } from "@repo/db/rateLimit";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcrypt";

export const authOptions: NextAuthOptions = {
    pages: { signIn: "/signin" },
    providers: [
      CredentialsProvider({
          name: 'Credentials',
          credentials: {
            phone: { label: "Phone number", type: "text", placeholder: "1231231231" },
            password: { label: "Password", type: "password" }
          },
          // Sign-up is a separate action; this only signs in existing accounts
          async authorize(credentials, req) {
            const phone = credentials?.phone?.trim();
            const password = credentials?.password;
            if (!phone || !/^\d{10}$/.test(phone) || !password) {
                return null;
            }

            const forwarded = req?.headers?.["x-forwarded-for"];
            const ip = String(forwarded ?? "local").split(",")[0]?.trim();
            // Per address and number, plus a looser cap per number against distributed guessing
            if (!(await allow(db, `login:${ip}:${phone}`, 8, 900)) || !(await allow(db, `login:${phone}`, 40, 900))) {
                throw new Error("RateLimited");
            }

            const user = await db.user.findUnique({ where: { number: phone } });
            if (!user || !(await bcrypt.compare(password, user.password))) {
                return null;
            }
            return {
                id: user.id.toString(),
                name: user.name,
                email: user.number,
                version: user.sessionVersion
            }
          },
        })
    ],
    secret: process.env.JWT_SECRET,
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.version = user.version ?? 0
            }
            return token
        },
        async session({ token, session }) {
            if (session.user) {
                session.user.id = token.sub
                session.user.version = token.version ?? 0
            }
            return session
        }
    }
}
