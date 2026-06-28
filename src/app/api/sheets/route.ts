import { NextResponse } from "next/server";
import { fetchSheetsData } from "@/lib/sheets";

// Route Handlers are not cached by default, so this always fetches fresh data.
export async function GET() {
  try {
    const data = await fetchSheetsData();
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
