import { google } from "googleapis";
import { SheetsResponse } from "@/types/data";
import { parseOrders, parseSettlements, parseUnitPrices } from "./parse";

const ORDERS_RANGE = "'아몬즈 주문내역'!A2:AJ";
const SETTLEMENTS_RANGE = "'아몬즈 정산내역'!A2:E";
const UNIT_PRICES_RANGE = "'단가표'!A2:M";

function getAuth() {
  const keyJson = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  if (!keyJson) {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_KEY 환경변수가 설정되지 않았습니다.");
  }
  let credentials: Record<string, unknown>;
  try {
    credentials = JSON.parse(keyJson);
  } catch {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_KEY 가 올바른 JSON 형식이 아닙니다.");
  }
  return new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
}

export async function fetchSheetsData(): Promise<SheetsResponse> {
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
  if (!spreadsheetId) {
    throw new Error("GOOGLE_SPREADSHEET_ID 환경변수가 설정되지 않았습니다.");
  }

  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const res = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: [ORDERS_RANGE, SETTLEMENTS_RANGE, UNIT_PRICES_RANGE],
  });

  const valueRanges = res.data.valueRanges ?? [];
  const ordersRows = (valueRanges[0]?.values ?? []) as unknown[][];
  const settlementsRows = (valueRanges[1]?.values ?? []) as unknown[][];
  const unitPricesRows = (valueRanges[2]?.values ?? []) as unknown[][];

  return {
    orders: parseOrders(ordersRows),
    settlements: parseSettlements(settlementsRows),
    unitPrices: parseUnitPrices(unitPricesRows),
    lastUpdated: new Date().toISOString(),
  };
}
