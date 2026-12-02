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
  if (!/^09\d{9}$/.test(phone)) {
    return res.status(400).json({ ok: false, error: "شماره نامعتبر است" });
  }

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
  const exp = Date.now() + 120000;
  const sig = crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${phone}.${exp}.${code}`)
    .digest("hex");

  // If AmootSMS token is not configured, run in Test Mode without calling external SMS API
  if (!process.env.AMOOT_TOKEN) {
    console.log(`[SMS Test Mode] OTP for ${phone}: ${code}`);
    return res.json({
      ok: true,
      testMode: true,
      previewCode: code,
      exp,
      sig,
    });
  }

  const r = await fetch("https://portal.amootsms.com/rest/SendWithPattern", {
    method: "POST",
    headers: {
      Authorization: process.env.AMOOT_TOKEN,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      Mobile: phone,
      PatternCodeID: "1",
      PatternValues: code,
    }),
  });

  if (!r.ok) {
    return res.status(502).json({ ok: false, error: "خطا در ارسال پیامک" });
  }

  return res.json({ ok: true, testMode: false, exp, sig });
}
