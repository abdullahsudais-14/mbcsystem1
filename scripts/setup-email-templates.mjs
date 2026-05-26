#!/usr/bin/env node
/**
 * One-time setup: Updates Supabase email templates to show the 6-digit OTP
 * code instead of (or alongside) the magic link URL.
 *
 * Usage:
 *   node scripts/setup-email-templates.mjs
 *
 * Requires SUPABASE_ACCESS_TOKEN in your environment:
 *   1. Go to https://supabase.com/dashboard/account/tokens
 *   2. Click "Generate new token"
 *   3. Copy the token
 *   4. Set it: set SUPABASE_ACCESS_TOKEN=your_token_here  (Windows)
 *              export SUPABASE_ACCESS_TOKEN=your_token_here (Mac/Linux)
 *   5. Then run:  node scripts/setup-email-templates.mjs
 */

const PROJECT_REF = "kvcgqeklushrhcivqise";
const PAT = process.env.SUPABASE_ACCESS_TOKEN;

if (!PAT) {
  console.error("\n❌  SUPABASE_ACCESS_TOKEN is not set.\n");
  console.error("    1. Go to: https://supabase.com/dashboard/account/tokens");
  console.error("    2. Generate a new token");
  console.error("    3. Run:  set SUPABASE_ACCESS_TOKEN=<your_token>  (then re-run this script)");
  process.exit(1);
}

// ── The OTP email template ───────────────────────────────────────────────────
const SUBJECT = "Your MBC System Verification Code";

const BODY = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #ffffff;">

  <!-- Logo / Brand -->
  <div style="text-align: center; margin-bottom: 28px;">
    <div style="display: inline-block; background: #f97316; border-radius: 12px; padding: 10px 16px;">
      <span style="color: white; font-weight: 900; font-size: 18px; letter-spacing: -0.5px;">MBC System</span>
    </div>
  </div>

  <h2 style="color: #1e293b; font-size: 20px; font-weight: 700; margin: 0 0 8px;">
    Your Verification Code
  </h2>
  <p style="color: #64748b; font-size: 15px; margin: 0 0 24px;">
    Enter this 6-digit code in the registration form:
  </p>

  <!-- The 6-digit code -->
  <div style="
    font-size: 44px;
    font-weight: 900;
    letter-spacing: 14px;
    text-align: center;
    padding: 22px 16px;
    background: #fff7ed;
    border: 2px solid #f97316;
    border-radius: 14px;
    color: #ea580c;
    margin-bottom: 24px;
  ">{{ .Token }}</div>

  <p style="color: #94a3b8; font-size: 13px; text-align: center; margin: 0 0 24px;">
    ⏱ This code expires in <strong>10 minutes</strong>.
  </p>

  <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 0 0 20px;" />

  <p style="color: #94a3b8; font-size: 12px; margin: 0;">
    If you didn't request this code, you can safely ignore this email.
  </p>
</div>
`.trim();

// ── Apply the template to both "confirmation" and "magic_link" ────────────────
async function patchAuthConfig(body) {
  const res = await fetch(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${PAT}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

async function main() {
  console.log("\n🔧  Updating Supabase email templates...\n");

  try {
    await patchAuthConfig({
      // "Confirm signup" template — used when employee registers for the first time
      mailer_templates_confirmation_content: BODY,
      mailer_templates_confirmation_subject: SUBJECT,

      // "Magic Link" template — used if existing auth user signs in with OTP
      mailer_templates_magic_link_content: BODY,
      mailer_templates_magic_link_subject: SUBJECT,

      // Shorten OTP expiry to 10 minutes (600 seconds)
      mailer_otp_exp: 600,
    });

    console.log("✅  Confirmation (sign-up) template updated");
    console.log("✅  Magic Link template updated");
    console.log("✅  OTP expiry set to 10 minutes");
    console.log("\n🎉  Done! Employees will now receive a 6-digit code in their email.\n");
  } catch (err) {
    console.error("\n❌  Failed to update templates:");
    console.error("   ", err.message);
    console.error("\n    Make sure your SUPABASE_ACCESS_TOKEN is a valid Personal Access Token");
    console.error("    (not the service role key or anon key).\n");
    process.exit(1);
  }
}

main();
