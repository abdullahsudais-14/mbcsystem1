import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export interface ImportedMaterial {
  name: string;
  code?: string;
  description?: string;
  unit?: string;
  quantity?: number;
  min_quantity?: number;
  unit_cost?: number;
}

const HEADER_KEYWORDS: Array<[string[], keyof ImportedMaterial]> = [
  [["material name", "material", "item name", "item", "product name", "product", "name", "naam", "نام", "مواد"], "name"],
  [["code", "item code", "material code", "sku", "part no", "part number", "barcode", "ref"], "code"],
  [["description", "desc", "details", "notes", "specification", "spec", "تفصیل"], "description"],
  [["unit", "uom", "unit of measure", "measure", "اکائی"], "unit"],
  [["qty", "quantity", "stock", "on hand", "current qty", "available", "مقدار"], "quantity"],
  [["min qty", "min quantity", "minimum qty", "minimum quantity", "reorder", "reorder point", "minimum stock"], "min_quantity"],
  [["unit cost", "unit price", "price", "cost", "rate", "unit rate", "per unit", "قیمت", "لاگت"], "unit_cost"],
];

function matchHeader(raw: string): keyof ImportedMaterial | null {
  const h = raw.toLowerCase().trim();
  for (const [keywords, field] of HEADER_KEYWORDS) {
    if (keywords.some((k) => h === k || h.includes(k) || k.includes(h))) {
      return field;
    }
  }
  if (h === "name" || h === "material") return "name";
  if (h === "qty" || h === "stock") return "quantity";
  if (h === "price" || h === "cost" || h === "rate") return "unit_cost";
  if (h === "unit") return "unit";
  return null;
}

function inferFieldFromValues(values: string[]): keyof ImportedMaterial | null {
  const nonEmpty = values.filter((v) => v.trim().length > 0);
  if (nonEmpty.length === 0) return null;
  const total = nonEmpty.length;

  const pct = (fn: (v: string) => boolean) => nonEmpty.filter(fn).length / total;

  // Mostly small integers → quantity
  if (pct((v) => !isNaN(Number(v.replace(/[,\s]/g, ""))) && Number(v.replace(/[,\s]/g, "")) >= 0 && Number(v.replace(/[,\s]/g, "")) < 10000 && !v.includes(".")) > 0.7) {
    return "quantity";
  }
  // Decimal numbers → unit_cost
  if (pct((v) => !isNaN(parseFloat(v.replace(/[^0-9.]/g, ""))) && parseFloat(v.replace(/[^0-9.]/g, "")) > 0) > 0.6) {
    return "unit_cost";
  }

  return null;
}

function handleExcel(buffer: ArrayBuffer): ImportedMaterial[] {
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });

  if (rows.length === 0) return [];

  const headers = Object.keys(rows[0]);

  const fieldMap: Record<string, keyof ImportedMaterial | null> = {};
  for (const h of headers) {
    fieldMap[h] = matchHeader(h);
  }

  // Infer from data patterns for unmatched headers
  const unmatchedHeaders = headers.filter((h) => fieldMap[h] === null);
  for (const h of unmatchedHeaders) {
    const colValues = rows.map((r) => String(r[h] ?? "").trim());
    const inferred = inferFieldFromValues(colValues);
    if (inferred) fieldMap[h] = inferred;
  }

  // First unmatched text column with letters → name
  const assignedFields = new Set(Object.values(fieldMap).filter(Boolean));
  if (!assignedFields.has("name")) {
    for (const h of headers) {
      if (fieldMap[h] !== null) continue;
      const colValues = rows.map((r) => String(r[h] ?? "").trim()).filter(Boolean);
      const avgLen = colValues.reduce((s, v) => s + v.length, 0) / (colValues.length || 1);
      const hasLetters = colValues.some((v) => /[a-zA-Z؀-ۿ]/.test(v));
      if (avgLen >= 2 && avgLen <= 80 && hasLetters) {
        fieldMap[h] = "name";
        break;
      }
    }
  }

  // Last resort: first column as name
  if (!Object.values(fieldMap).includes("name") && headers.length > 0) {
    const firstUnmapped = headers.find((h) => fieldMap[h] === null) ?? headers[0];
    fieldMap[firstUnmapped] = "name";
  }

  console.log("[Inventory Import] Column mapping:", JSON.stringify(fieldMap, null, 2));

  const materials: ImportedMaterial[] = [];

  for (const row of rows) {
    const mat: Partial<ImportedMaterial> = {};

    for (const [header, field] of Object.entries(fieldMap)) {
      if (!field) continue;
      const raw = String(row[header] ?? "").trim();
      if (!raw) continue;

      if (field === "quantity" || field === "min_quantity" || field === "unit_cost") {
        const num = parseFloat(raw.replace(/[^0-9.]/g, ""));
        if (!isNaN(num)) (mat as Record<string, unknown>)[field] = num;
      } else {
        if (!(mat as Record<string, unknown>)[field]) {
          (mat as Record<string, unknown>)[field] = raw;
        }
      }
    }

    if (mat.name?.trim()) {
      materials.push(mat as ImportedMaterial);
    }
  }

  return materials;
}

async function handleWithAI(
  buffer: ArrayBuffer,
  mimeType: string,
  fileName: string
): Promise<ImportedMaterial[]> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "AI extraction requires ANTHROPIC_API_KEY. For Excel/CSV files no key is needed — please upload a spreadsheet instead."
    );
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const SYSTEM_PROMPT = `You are an expert at extracting inventory/materials data from documents.
Extract ALL material/inventory records found and return a valid JSON array.
Each object should use these exact keys (omit any field you cannot find):
  name (required), code, description, unit, quantity (number), min_quantity (number), unit_cost (number)

Rules:
- name is required; skip rows without a material name
- quantity, min_quantity, unit_cost must be numbers (no currency symbols)
- unit is the unit of measure (e.g. "kg", "pcs", "litre", "m", "bag")
- Return ONLY the JSON array, no markdown fences, no explanation`;

  const isPdf = mimeType === "application/pdf" || fileName.endsWith(".pdf");

  type MsgContent = Parameters<typeof client.messages.create>[0]["messages"][0]["content"];
  const content: MsgContent = isPdf
    ? [
        {
          type: "document",
          source: {
            type: "base64",
            media_type: "application/pdf",
            data: Buffer.from(buffer).toString("base64"),
          },
        } as unknown as { type: "text"; text: string },
        { type: "text", text: "Extract all inventory/material records from this PDF document." },
      ]
    : [
        {
          type: "image",
          source: {
            type: "base64",
            media_type: mimeType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
            data: Buffer.from(buffer).toString("base64"),
          },
        },
        { type: "text", text: "Extract all inventory/material records from this document image." },
      ];

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content }],
  });

  const text = message.content.find((b) => b.type === "text")?.text ?? "[]";
  const cleaned = text.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned) as ImportedMaterial[];
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const type = file.type;
    const name = file.name.toLowerCase();

    let materials: ImportedMaterial[];

    if (
      type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      type === "application/vnd.ms-excel" ||
      name.endsWith(".xlsx") ||
      name.endsWith(".xls") ||
      name.endsWith(".csv")
    ) {
      materials = handleExcel(buffer);
      if (materials.length === 0) {
        return NextResponse.json(
          { error: "Could not find material records. Ensure the file has at least one row with a material name." },
          { status: 422 }
        );
      }
    } else if (type === "application/pdf" || name.endsWith(".pdf") || type.startsWith("image/")) {
      materials = await handleWithAI(buffer, type, name);
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload Excel (.xlsx/.xls), CSV, PDF, or an image." },
        { status: 400 }
      );
    }

    return NextResponse.json({ materials });
  } catch (err) {
    console.error("Inventory import error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to process file" },
      { status: 500 }
    );
  }
}
