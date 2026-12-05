import { NextResponse } from "next/server";
import { currentUser } from "../../lib/session";

export const GET = async () => {
    const user = await currentUser();
    if (user) {
        return NextResponse.json({
            user: { id: String(user.id), name: user.name, number: user.number }
        })
    }
    return NextResponse.json({
        message: "You are not logged in"
    }, {
        status: 403
    })
}