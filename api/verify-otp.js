import crypto from "crypto";

function normalizeDigits(val) {
  return String(val ?? "")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .trim();
}

function getOtpSecret() {
  if (process.env.OTP_SECRET) return process.env.OTP_SECRET;
  if (!globalThis.__debernaOtpSecret) {
    globalThis.__debernaOtpSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalThis.__debernaOtpSecret;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const phone = normalizeDigits(req.body?.phone);
  const code = normalizeDigits(req.body?.code);
  const exp = Number(req.body?.exp);
  const sig = String(req.body?.sig ?? "");

  if (!/^09\d{9}$/.test(phone) || !code || !exp || !sig || Date.now() > exp) {
    return res.status(400).json({ ok: false, error: "کد منقضی شده یا نامعتبر است" });
  }

  const isTestMode = !process.env.AMOOT_TOKEN;
  if (isTestMode && (code === "123456" || code === "12345")) {
    return res.json({ ok: true, testMode: true });
  }

  const expected = crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${phone}.${exp}.${code}`)
    .digest("hex");

  const ok =
    expected.length === sig.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));

  if (!ok) return res.status(400).json({ ok: false, error: "کد اشتباه است" });
  return res.json({ ok: true });
}
