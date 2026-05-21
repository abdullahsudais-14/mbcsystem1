import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export interface ImportedPO {
  vendor_name: string;
  po_number?: string;
  order_date?: string;
  total_amount?: number;
  notes?: string;
  site_name?: string;
}

const HEADER_KEYWORDS: Array<[string[], keyof ImportedPO]> = [
  [["vendor", "supplier", "vendor name", "supplier name", "company", "سپلائر", "وینڈر"], "vendor_name"],
  [["po number", "po no", "po#", "purchase order", "order no", "order number", "ref", "reference", "p.o"], "po_number"],
  [["date", "order date", "po date", "purchase date", "تاریخ"], "order_date"],
  [["total", "total amount", "amount", "grand total", "value", "price", "رقم", "کل"], "total_amount"],
  [["site", "location", "project site", "سائٹ"], "site_name"],
  [["notes", "remarks", "comments", "description", "details", "نوٹ", "تفصیل"], "notes"],
];

function matchHeader(raw: string): keyof ImportedPO | null {
  const h = raw.toLowerCase().trim();
  for (const [keywords, field] of HEADER_KEYWORDS) {
    if (keywords.some((k) => h === k || h.includes(k) || k.includes(h))) {
      return field;
    }
  }
  return null;
}

function parseDate(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return new Date().toISOString().split("T")[0];
  const d = new Date(cleaned);
  if (!isNaN(d.getTime())) return d.toISOString().split("T")[0];
  return new Date().toISOString().split("T")[0];
}

function handleExcel(buffer: ArrayBuffer): ImportedPO[] {
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "", raw: false });

  if (rows.length === 0) return [];

  const headers = Object.keys(rows[0]);
  const fieldMap: Record<string, keyof ImportedPO | null> = {};
  for (const h of headers) fieldMap[h] = matchHeader(h);

  // First unmatched text column → vendor_name
  if (!Object.values(fieldMap).includes("vendor_name")) {
    for (const h of headers) {
      if (fieldMap[h] !== null) continue;
      const colValues = rows.map((r) => String(r[h] ?? "").trim()).filter(Boolean);
      const hasLetters = colValues.some((v) => /[a-zA-Z؀-ۿ]/.test(v));
      const avgLen = colValues.reduce((s, v) => s + v.length, 0) / (colValues.length || 1);
      if (hasLetters && avgLen >= 2 && avgLen <= 100) {
        fieldMap[h] = "vendor_name";
        break;
      }
    }
  }

  console.log("[PO Import] Column mapping:", JSON.stringify(fieldMap, null, 2));

  const pos: ImportedPO[] = [];
  for (const row of rows) {
    const po: Partial<ImportedPO> = {};

    for (const [header, field] of Object.entries(fieldMap)) {
      if (!field) continue;
      const raw = String(row[header] ?? "").trim();
      if (!raw) continue;

      if (field === "total_amount") {
        const num = parseFloat(raw.replace(/[^0-9.]/g, ""));
        if (!isNaN(num) && num >= 0) po.total_amount = num;
      } else if (field === "order_date") {
        po.order_date = parseDate(raw);
      } else {
        if (!(po as Record<string, unknown>)[field]) {
          (po as Record<string, unknown>)[field] = raw;
        }
      }
    }

    if (po.vendor_name?.trim()) {
      pos.push({
        vendor_name: po.vendor_name.trim(),
        po_number: po.po_number?.trim(),
        order_date: po.order_date ?? new Date().toISOString().split("T")[0],
        total_amount: po.total_amount ?? 0,
        notes: po.notes?.trim(),
        site_name: po.site_name?.trim(),
      });
    }
  }

  return pos;
}

async function handleWithAI(buffer: ArrayBuffer, mimeType: string, fileName: string): Promise<ImportedPO[]> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("AI extraction requires ANTHROPIC_API_KEY. For Excel/CSV files no key is needed — please upload a spreadsheet instead.");
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const SYSTEM_PROMPT = `You are an expert at extracting purchase order data from documents.
Extract ALL purchase order records and return a valid JSON array.
Each object should use these exact keys (omit any field you cannot find):
  vendor_name (required string), po_number (string), order_date (ISO date string YYYY-MM-DD), total_amount (number), site_name (string), notes (string)

Rules:
- vendor_name is required; skip rows without a vendor
- total_amount must be a positive number (no currency symbols)
- order_date must be in YYYY-MM-DD format
- Return ONLY the JSON array, no markdown fences, no explanation`;

  const isPdf = mimeType === "application/pdf" || fileName.endsWith(".pdf");
  type MsgContent = Parameters<typeof client.messages.create>[0]["messages"][0]["content"];

  const content: MsgContent = isPdf
    ? [
        { type: "document", source: { type: "base64", media_type: "application/pdf", data: Buffer.from(buffer).toString("base64") } } as unknown as { type: "text"; text: string },
        { type: "text", text: "Extract all purchase order records from this document." },
      ]
    : [
        { type: "image", source: { type: "base64", media_type: mimeType as "image/jpeg" | "image/png" | "image/gif" | "image/webp", data: Buffer.from(buffer).toString("base64") } },
        { type: "text", text: "Extract all purchase order records from this document image." },
      ];

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content }],
  });

  const text = message.content.find((b) => b.type === "text")?.text ?? "[]";
  return JSON.parse(text.replace(/```json|```/g, "").trim()) as ImportedPO[];
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const buffer = await file.arrayBuffer();
    const type = file.type;
    const name = file.name.toLowerCase();

    let pos: ImportedPO[];

    if (
      type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      type === "application/vnd.ms-excel" ||
      name.endsWith(".xlsx") || name.endsWith(".xls") || name.endsWith(".csv")
    ) {
      pos = handleExcel(buffer);
      if (pos.length === 0) {
        return NextResponse.json({ error: "No purchase order records found. Ensure the file has vendor names and amounts." }, { status: 422 });
      }
    } else if (type === "application/pdf" || name.endsWith(".pdf") || type.startsWith("image/")) {
      pos = await handleWithAI(buffer, type, name);
    } else {
      return NextResponse.json({ error: "Unsupported file type. Please upload Excel, CSV, PDF, or an image." }, { status: 400 });
    }

    return NextResponse.json({ pos });
  } catch (err) {
    console.error("PO import error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to process file" }, { status: 500 });
  }
}
