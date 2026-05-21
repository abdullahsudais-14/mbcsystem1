import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export interface ImportedRequestItem {
  material_name: string;
  quantity: number;
  unit?: string;
  notes?: string;
}

const HEADER_KEYWORDS: Array<[string[], keyof ImportedRequestItem]> = [
  [["material name", "material", "item name", "item", "product", "name", "description", "desc", "naam", "نام", "مواد", "اشیاء"], "material_name"],
  [["qty", "quantity", "required qty", "requested qty", "amount", "مقدار", "تعداد"], "quantity"],
  [["unit", "uom", "measure", "اکائی"], "unit"],
  [["notes", "remarks", "comments", "note", "detail", "purpose", "نوٹ", "تفصیل"], "notes"],
];

function matchHeader(raw: string): keyof ImportedRequestItem | null {
  const h = raw.toLowerCase().trim();
  for (const [keywords, field] of HEADER_KEYWORDS) {
    if (keywords.some((k) => h === k || h.includes(k) || k.includes(h))) {
      return field;
    }
  }
  if (h === "name" || h === "item" || h === "material") return "material_name";
  if (h === "qty" || h === "quantity" || h === "amount") return "quantity";
  if (h === "unit") return "unit";
  return null;
}

function inferFieldFromValues(values: string[]): keyof ImportedRequestItem | null {
  const nonEmpty = values.filter((v) => v.trim().length > 0);
  if (nonEmpty.length === 0) return null;
  const total = nonEmpty.length;
  const pct = (fn: (v: string) => boolean) => nonEmpty.filter(fn).length / total;

  if (pct((v) => !isNaN(Number(v.replace(/[,\s]/g, ""))) && Number(v.replace(/[,\s]/g, "")) > 0) > 0.7) {
    return "quantity";
  }
  return null;
}

function handleExcel(buffer: ArrayBuffer): ImportedRequestItem[] {
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "", raw: false });

  if (rows.length === 0) return [];

  const headers = Object.keys(rows[0]);
  const fieldMap: Record<string, keyof ImportedRequestItem | null> = {};
  for (const h of headers) fieldMap[h] = matchHeader(h);

  for (const h of headers.filter((h) => fieldMap[h] === null)) {
    const colValues = rows.map((r) => String(r[h] ?? "").trim());
    const inferred = inferFieldFromValues(colValues);
    if (inferred) fieldMap[h] = inferred;
  }

  // First unmatched letter column → material_name
  if (!Object.values(fieldMap).includes("material_name")) {
    for (const h of headers) {
      if (fieldMap[h] !== null) continue;
      const colValues = rows.map((r) => String(r[h] ?? "").trim()).filter(Boolean);
      const avgLen = colValues.reduce((s, v) => s + v.length, 0) / (colValues.length || 1);
      const hasLetters = colValues.some((v) => /[a-zA-Z؀-ۿ]/.test(v));
      if (avgLen >= 2 && avgLen <= 80 && hasLetters) {
        fieldMap[h] = "material_name";
        break;
      }
    }
  }

  if (!Object.values(fieldMap).includes("material_name") && headers.length > 0) {
    const first = headers.find((h) => fieldMap[h] === null) ?? headers[0];
    fieldMap[first] = "material_name";
  }

  console.log("[Request Import] Column mapping:", JSON.stringify(fieldMap, null, 2));

  const items: ImportedRequestItem[] = [];
  for (const row of rows) {
    const item: Partial<ImportedRequestItem> = {};

    for (const [header, field] of Object.entries(fieldMap)) {
      if (!field) continue;
      const raw = String(row[header] ?? "").trim();
      if (!raw) continue;

      if (field === "quantity") {
        const num = parseFloat(raw.replace(/[^0-9.]/g, ""));
        if (!isNaN(num) && num > 0) item.quantity = num;
      } else {
        if (!(item as Record<string, unknown>)[field]) {
          (item as Record<string, unknown>)[field] = raw;
        }
      }
    }

    if (item.material_name?.trim()) {
      items.push({ material_name: item.material_name.trim(), quantity: item.quantity ?? 1, unit: item.unit, notes: item.notes });
    }
  }

  return items;
}

async function handleWithAI(buffer: ArrayBuffer, mimeType: string, fileName: string): Promise<ImportedRequestItem[]> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("AI extraction requires ANTHROPIC_API_KEY. For Excel/CSV files no key is needed — please upload a spreadsheet instead.");
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const SYSTEM_PROMPT = `You are an expert at extracting material/purchase requisition lists from documents.
Extract ALL requested items and return a valid JSON array.
Each object should use these exact keys (omit any field you cannot find):
  material_name (required string), quantity (required number, default 1), unit (string), notes (string)

Rules:
- material_name is required; skip rows without a material name
- quantity must be a positive number
- Return ONLY the JSON array, no markdown fences, no explanation`;

  const isPdf = mimeType === "application/pdf" || fileName.endsWith(".pdf");
  type MsgContent = Parameters<typeof client.messages.create>[0]["messages"][0]["content"];

  const content: MsgContent = isPdf
    ? [
        { type: "document", source: { type: "base64", media_type: "application/pdf", data: Buffer.from(buffer).toString("base64") } } as unknown as { type: "text"; text: string },
        { type: "text", text: "Extract all material/item request records from this document." },
      ]
    : [
        { type: "image", source: { type: "base64", media_type: mimeType as "image/jpeg" | "image/png" | "image/gif" | "image/webp", data: Buffer.from(buffer).toString("base64") } },
        { type: "text", text: "Extract all material/item request records from this document image." },
      ];

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content }],
  });

  const text = message.content.find((b) => b.type === "text")?.text ?? "[]";
  return JSON.parse(text.replace(/```json|```/g, "").trim()) as ImportedRequestItem[];
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const buffer = await file.arrayBuffer();
    const type = file.type;
    const name = file.name.toLowerCase();

    let items: ImportedRequestItem[];

    if (
      type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      type === "application/vnd.ms-excel" ||
      name.endsWith(".xlsx") || name.endsWith(".xls") || name.endsWith(".csv")
    ) {
      items = handleExcel(buffer);
      if (items.length === 0) {
        return NextResponse.json({ error: "No material items found. Ensure the file has material names and quantities." }, { status: 422 });
      }
    } else if (type === "application/pdf" || name.endsWith(".pdf") || type.startsWith("image/")) {
      items = await handleWithAI(buffer, type, name);
    } else {
      return NextResponse.json({ error: "Unsupported file type. Please upload Excel, CSV, PDF, or an image." }, { status: 400 });
    }

    return NextResponse.json({ items });
  } catch (err) {
    console.error("Request import error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to process file" }, { status: 500 });
  }
}
