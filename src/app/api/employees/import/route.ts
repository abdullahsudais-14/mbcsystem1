import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export interface ImportedEmployee {
  full_name: string;
  employee_code?: string;
  phone?: string;
  email?: string;
  cnic?: string;
  designation?: string;
  department?: string;
  employment_type?: string;
  basic_salary?: number;
  daily_wage?: number;
  joining_date?: string;
  bank_name?: string;
  bank_account?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  address?: string;
}

// --- Header keyword matching (substring, case-insensitive) ---
const HEADER_KEYWORDS: Array<[string[], keyof ImportedEmployee]> = [
  [["full name", "fullname", "employee name", "emp name", "worker name", "staff name", "naam", "نام", "ملازم"], "full_name"],
  [["emp code", "employee code", "emp id", "employee id", "staff id", "worker id", "code", "empcode"], "employee_code"],
  [["mobile", "phone", "contact", "cell", "telephone", "موبائل", "فون", "رابطہ"], "phone"],
  [["email", "e-mail", "mail", "ای میل"], "email"],
  [["cnic", "nic", "id card", "national id", "passport", "شناختی", "cnic no"], "cnic"],
  [["designation", "title", "position", "job title", "role", "rank", "عہدہ", "پوسٹ"], "designation"],
  [["department", "dept", "division", "section", "شعبہ", "ڈیپارٹمنٹ"], "department"],
  [["employment type", "emp type", "pay type", "wage type", "salary type"], "employment_type"],
  [["basic salary", "basic_salary", "gross salary", "monthly salary", "base salary", "تنخواہ", "salary"], "basic_salary"],
  [["daily wage", "daily_wage", "per day", "day rate", "daily rate"], "daily_wage"],
  [["joining date", "join date", "date of joining", "doj", "start date", "hire date", "شمولیت"], "joining_date"],
  [["bank name", "bank title", "bank"], "bank_name"],
  [["bank account", "account number", "account no", "iban", "account"], "bank_account"],
  [["emergency contact", "next of kin", "emergency name"], "emergency_contact"],
  [["emergency phone", "emergency mobile", "emergency number", "kin number"], "emergency_phone"],
  [["address", "home address", "residence", "location", "پتہ"], "address"],
];

function matchHeader(raw: string): keyof ImportedEmployee | null {
  const h = raw.toLowerCase().trim();
  for (const [keywords, field] of HEADER_KEYWORDS) {
    if (keywords.some((k) => h === k || h.includes(k) || k.includes(h))) {
      return field;
    }
  }
  // single-word fallback
  if (h === "name") return "full_name";
  if (h === "salary") return "basic_salary";
  if (h === "wage") return "daily_wage";
  if (h === "type") return "employment_type";
  if (h === "code" || h === "id") return "employee_code";
  return null;
}

// --- Data-pattern inference when headers don't match ---
function inferFieldFromValues(values: string[]): keyof ImportedEmployee | null {
  const nonEmpty = values.filter((v) => v.trim().length > 0);
  if (nonEmpty.length === 0) return null;
  const total = nonEmpty.length;

  const pct = (fn: (v: string) => boolean) =>
    nonEmpty.filter(fn).length / total;

  if (pct((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) > 0.4) return "email";
  if (pct((v) => /^\d{13}$|^\d{5}-\d{7}-\d$/.test(v.replace(/[\s-]/g, "").trim())) > 0.4) return "cnic";
  if (pct((v) => /^[+\d\s()-]{10,17}$/.test(v.trim()) && v.replace(/\D/g, "").length >= 10) > 0.4) return "phone";
  if (pct((v) => /\d{1,4}[-/]\d{1,2}[-/]\d{2,4}/.test(v) || (!isNaN(Number(v)) && Number(v) > 10000 && Number(v) < 50000)) > 0.4) return "joining_date";
  if (pct((v) => !isNaN(parseFloat(v.replace(/[,\s]/g, ""))) && parseFloat(v.replace(/[,\s]/g, "")) > 500) > 0.6) return "basic_salary";

  return null; // text column
}

function normalizeDate(val: string): string | undefined {
  if (!val) return undefined;
  const num = Number(val.replace(/[,\s]/g, ""));
  if (!isNaN(num) && num > 40000 && num < 60000) {
    try {
      const d = XLSX.SSF.parse_date_code(num);
      if (d) return `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
    } catch {}
  }
  const d = new Date(val);
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return val;
}

function normalizeEmploymentType(val: string): string {
  const v = val.toLowerCase();
  if (v.includes("daily") || v.includes("day") || v.includes("wage")) return "daily";
  if (v.includes("hour")) return "hourly";
  return "monthly";
}

function handleExcel(buffer: ArrayBuffer): ImportedEmployee[] {
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });

  if (rows.length === 0) return [];

  const headers = Object.keys(rows[0]);

  // Step 1: keyword-match as many headers as possible
  const fieldMap: Record<string, keyof ImportedEmployee | null> = {};
  for (const h of headers) {
    fieldMap[h] = matchHeader(h);
  }

  // Step 2: for unmatched headers, infer from column data patterns
  const unmatchedHeaders = headers.filter((h) => fieldMap[h] === null);
  for (const h of unmatchedHeaders) {
    const colValues = rows.map((r) => String(r[h] ?? "").trim());
    const inferred = inferFieldFromValues(colValues);
    if (inferred) fieldMap[h] = inferred;
  }

  // Step 3: find first still-unmatched TEXT column → use as full_name if not yet assigned
  // MUST contain letters (Latin or Arabic/Urdu) — never pick a phone/ID/numeric column
  const assignedFields = new Set(Object.values(fieldMap).filter(Boolean));
  if (!assignedFields.has("full_name")) {
    for (const h of headers) {
      if (fieldMap[h] !== null) continue;
      const colValues = rows.map((r) => String(r[h] ?? "").trim()).filter(Boolean);
      const avgLen = colValues.reduce((s, v) => s + v.length, 0) / (colValues.length || 1);
      const hasLetters = colValues.some((v) => /[a-zA-Z؀-ۿݐ-ݿ]/.test(v));
      if (avgLen >= 2 && avgLen <= 60 && hasLetters) {
        fieldMap[h] = "full_name";
        break;
      }
    }
  }

  // Step 3b: last resort — if still no full_name, use first column regardless
  if (!Object.values(fieldMap).includes("full_name") && headers.length > 0) {
    const firstUnmapped = headers.find((h) => fieldMap[h] === null) ?? headers[0];
    fieldMap[firstUnmapped] = "full_name";
  }

  // Step 4: build employee records
  const employees: ImportedEmployee[] = [];

  for (const row of rows) {
    const emp: Partial<ImportedEmployee> = {};

    for (const [header, field] of Object.entries(fieldMap)) {
      if (!field) continue;
      const raw = String(row[header] ?? "").trim();
      if (!raw) continue;

      if (field === "basic_salary" || field === "daily_wage") {
        const num = parseFloat(raw.replace(/[^0-9.]/g, ""));
        if (!isNaN(num)) (emp as Record<string, unknown>)[field] = num;
      } else if (field === "joining_date") {
        emp.joining_date = normalizeDate(raw);
      } else if (field === "employment_type") {
        emp.employment_type = normalizeEmploymentType(raw);
      } else {
        // avoid overwriting already-set field with a worse value
        if (!(emp as Record<string, unknown>)[field]) {
          (emp as Record<string, unknown>)[field] = raw;
        }
      }
    }

    if (emp.full_name && emp.full_name.trim()) {
      employees.push(emp as ImportedEmployee);
    }
  }

  // Log detected mapping to help diagnose issues
  console.log("[Import] Column mapping:", JSON.stringify(fieldMap, null, 2));

  return employees;
}

async function handleWithAI(
  buffer: ArrayBuffer,
  mimeType: string,
  fileName: string
): Promise<ImportedEmployee[]> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "AI extraction requires ANTHROPIC_API_KEY. For Excel/CSV files no key is needed — please upload a spreadsheet instead."
    );
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const SYSTEM_PROMPT = `You are an expert at extracting employee/HR data from documents.
Extract ALL employee records found and return a valid JSON array.
Each object should use these exact keys (omit any field you cannot find):
  full_name, employee_code, phone, email, cnic, designation, department,
  employment_type (must be "monthly"|"daily"|"hourly"), basic_salary (number),
  daily_wage (number), joining_date (YYYY-MM-DD), bank_name, bank_account,
  emergency_contact, emergency_phone, address

Rules:
- full_name is required; skip rows without a name
- Normalize phone numbers (keep digits and +)
- Infer employment_type from context (salary→monthly, wage→daily)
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
        { type: "text", text: "Extract all employee records from this PDF document." },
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
        { type: "text", text: "Extract all employee records from this document image." },
      ];

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content }],
  });

  const text = message.content.find((b) => b.type === "text")?.text ?? "[]";
  const cleaned = text.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned) as ImportedEmployee[];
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

    let employees: ImportedEmployee[];

    if (
      type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      type === "application/vnd.ms-excel" ||
      name.endsWith(".xlsx") ||
      name.endsWith(".xls") ||
      name.endsWith(".csv")
    ) {
      employees = handleExcel(buffer);
      if (employees.length === 0) {
        return NextResponse.json(
          { error: "Could not find employee records. Ensure the file has at least one row of data with employee names." },
          { status: 422 }
        );
      }
    } else if (type === "application/pdf" || name.endsWith(".pdf") || type.startsWith("image/")) {
      employees = await handleWithAI(buffer, type, name);
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload Excel (.xlsx/.xls), CSV, PDF, or an image." },
        { status: 400 }
      );
    }

    return NextResponse.json({ employees });
  } catch (err) {
    console.error("Import error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to process file" },
      { status: 500 }
    );
  }
}
