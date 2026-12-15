import { createHash } from "node:crypto";
import catalog from "../../retwist/products.js";

const ALLOWED_ORIGINS = new Set([
  "https://www.reing365.com",
  "https://reing365.com",
  "https://josephhan0818.github.io",
  "https://reing-checkout.netlify.app",
]);

// ECPay official public AIO stage credentials (sandbox only, never used in production)
const STAGE_DEFAULTS = {
  merchantId: "3002607",
  hashKey: "pwFHCqoQZGmho4w6",
  hashIV: "EkRm7iFT261dpevs",
  actionUrl: "https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5",
};

function getEnv(key: string): string | undefined {
  return (
    (globalThis as unknown as { Netlify?: { env?: { get(k: string): string | undefined } } })
      .Netlify?.env?.get(key) ?? process.env[key]
  );
}

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const isLocal =
    origin === "null" ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  const allowOrigin =
    ALLOWED_ORIGINS.has(origin) || isLocal ? origin || "*" : "https://www.reing365.com";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function json(data: unknown, status: number, req: Request): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(req),
    },
  });
}

function ecpayUrlEncode(str: string): string {
  return encodeURIComponent(str)
    .toLowerCase()
    .replace(/%20/g, "+")
    .replace(/%2d/g, "-")
    .replace(/%5f/g, "_")
    .replace(/%2e/g, ".")
    .replace(/%21/g, "!")
    .replace(/%2a/g, "*")
    .replace(/%28/g, "(")
    .replace(/%29/g, ")");
}

function generateCheckMacValue(
  params: Record<string, string>,
  hashKey: string,
  hashIV: string
): string {
  const keys = Object.keys(params)
    .filter((k) => k !== "CheckMacValue" && params[k] !== undefined && params[k] !== "")
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  const raw =
    `HashKey=${hashKey}&` +
    keys.map((k) => `${k}=${params[k]}`).join("&") +
    `&HashIV=${hashIV}`;
  return createHash("sha256").update(ecpayUrlEncode(raw), "utf8").digest("hex").toUpperCase();
}

function taiwanDateString(date = new Date()): string {
  const tw = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${tw.getUTCFullYear()}/${pad(tw.getUTCMonth() + 1)}/${pad(tw.getUTCDate())} ${pad(tw.getUTCHours())}:${pad(tw.getUTCMinutes())}:${pad(tw.getUTCSeconds())}`;
}

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405, req);
  }

  let payload: { items?: Array<{ id?: string; quantity?: number }>; lang?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400, req);
  }

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0 || rawItems.length > 20) {
    return json({ error: "Cart must contain between 1 and 20 items." }, 400, req);
  }

  const byId = new Map(catalog.products.map((p) => [p.id, p]));
  const merged = new Map<string, number>();
  for (const item of rawItems) {
    const id = typeof item?.id === "string" ? item.id : "";
    const qty = Number(item?.quantity);
    if (!byId.has(id) || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      return json({ error: `Invalid cart item: ${id || "unknown"}` }, 400, req);
    }
    merged.set(id, Math.min(20, (merged.get(id) || 0) + qty));
  }

  const isProd = (getEnv("ECPAY_ENV") || "stage").toLowerCase() === "production";
  const merchantId = isProd ? getEnv("ECPAY_MERCHANT_ID") : getEnv("ECPAY_MERCHANT_ID") || STAGE_DEFAULTS.merchantId;
  const hashKey = isProd ? getEnv("ECPAY_HASH_KEY") : getEnv("ECPAY_HASH_KEY") || STAGE_DEFAULTS.hashKey;
  const hashIV = isProd ? getEnv("ECPAY_HASH_IV") : getEnv("ECPAY_HASH_IV") || STAGE_DEFAULTS.hashIV;
  const actionUrl = isProd
    ? "https://payment.ecpay.com.tw/Cashier/AioCheckOut/V5"
    : STAGE_DEFAULTS.actionUrl;

  if (!merchantId || !hashKey || !hashIV) {
    return json({ error: "ECPay production credentials are not configured." }, 500, req);
  }

  let subtotalTwd = 0;
  const itemNames: string[] = [];
  for (const [id, qty] of merged.entries()) {
    const p = byId.get(id)!;
    subtotalTwd += p.twdAmount * qty;
    // Strip '#' so ECPay ItemName delimiter is never broken
    const cleanName = (p.name.zh || p.name.en).replace(/#/g, "");
    itemNames.push(`${cleanName} x ${qty}`);
  }

  const shippingFee =
    subtotalTwd >= catalog.freeShippingThresholdTwd ? 0 : catalog.twShippingFeeTwd;
  if (shippingFee > 0) {
    itemNames.push(`台灣運費 x 1`);
  }
  const totalAmount = subtotalTwd + shippingFee;

  const tradeNo = `REING${Date.now().toString().slice(-11)}${Math.floor(Math.random() * 900 + 100)}`;
  const notifyBase = "https://reing-checkout.netlify.app/.netlify/functions/ecpay-notify";

  const fields: Record<string, string> = {
    MerchantID: merchantId,
    MerchantTradeNo: tradeNo,
    MerchantTradeDate: taiwanDateString(),
    PaymentType: "aio",
    TotalAmount: String(totalAmount),
    TradeDesc: "RETWIST Online Store",
    ItemName: itemNames.join("#").slice(0, 400),
    ReturnURL: notifyBase,
    OrderResultURL: `${notifyBase}?mode=return`,
    ClientBackURL: `https://www.reing365.com/retwist/checkout-success/?provider=ecpay&tradeNo=${encodeURIComponent(tradeNo)}&amount=${totalAmount}`,
    ChoosePayment: "ALL",
    EncryptType: "1",
    NeedExtraPaidInfo: "Y",
  };
  fields.CheckMacValue = generateCheckMacValue(fields, hashKey, hashIV);

  return json(
    {
      actionUrl,
      fields,
      tradeNo,
      totalAmount,
      shippingFee,
      env: isProd ? "production" : "stage",
    },
    200,
    req
  );
};
