import db from "@repo/db/client";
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
          async authorize(credentials) {
            // TODO: OTP validation
            const phone = credentials?.phone?.trim();
            const password = credentials?.password;
            if (!phone || !/^\d{10}$/.test(phone) || !password) {
                return null;
            }

            const existingUser = await db.user.findUnique({
                where: { number: phone }
            });

            if (existingUser) {
                const passwordValidation = await bcrypt.compare(password, existingUser.password);
                if (!passwordValidation) {
                    return null;
                }
                return {
                    id: existingUser.id.toString(),
                    name: existingUser.name,
                    email: existingUser.number
                }
            }

            try {
                const user = await db.user.create({
                    data: {
                        number: phone,
                        password: await bcrypt.hash(password, 10),
                        Balance: {
                            create: { amount: 0, locked: 0 }
                        }
                    }
                });

                return {
                    id: user.id.toString(),
                    name: user.name,
                    email: user.number
                }
            } catch(e) {
                console.error(e);
            }

            return null
          },
        })
    ],
    secret: process.env.JWT_SECRET,
    callbacks: {
        async session({ token, session }) {
            if (session.user) {
                session.user.id = token.sub
            }
            return session
        }
    }
}
