import { NextRequest, NextResponse } from "next/server";
import { toCsv } from "../../lib/csv";
import { getActivity } from "../../lib/data";
import { parseFilters } from "../../lib/filters";
import { currentUser } from "../../lib/session";

const MAX_ROWS = 10000;

// The export covers every matching transaction, not only the page on screen
export async function GET(request: NextRequest) {
    if (!(await currentUser())) {
        return NextResponse.json({ message: "You are not logged in" }, { status: 403 });
    }
    const { kind, search } = parseFilters(Object.fromEntries(request.nextUrl.searchParams));
    const items = await getActivity({ kind, search }, MAX_ROWS);
    // The byte order mark helps spreadsheets read the file as UTF-8
    return new NextResponse("\uFEFF" + toCsv(items), {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="TranSafer-statement.csv"',
            "Cache-Control": "private, no-store"
        }
    });
}
