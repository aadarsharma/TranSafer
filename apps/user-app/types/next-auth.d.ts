import type { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface Session {
        user?: DefaultSession["user"] & { id?: string; version?: number };
    }
    interface User {
        version?: number;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        version?: number;
    }
}
