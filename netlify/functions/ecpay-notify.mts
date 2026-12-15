import { createHash, timingSafeEqual } from "node:crypto";

const STAGE_DEFAULTS = {
  hashKey: "pwFHCqoQZGmho4w6",
  hashIV: "EkRm7iFT261dpevs",
};

function getEnv(key: string): string | undefined {
  return (
    (globalThis as unknown as { Netlify?: { env?: { get(k: string): string | undefined } } })
      .Netlify?.env?.get(key) ?? process.env[key]
  );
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

function verifyCheckMacValue(
  params: Record<string, string>,
  hashKey: string,
  hashIV: string
): boolean {
  const received = (params.CheckMacValue || "").toUpperCase();
  if (!/^[A-F0-9]{64}$/.test(received)) return false;
  const keys = Object.keys(params)
    .filter((k) => k !== "CheckMacValue" && params[k] !== undefined)
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  const raw =
    `HashKey=${hashKey}&` +
    keys.map((k) => `${k}=${params[k]}`).join("&") +
    `&HashIV=${hashIV}`;
  const expected = createHash("sha256")
    .update(ecpayUrlEncode(raw), "utf8")
    .digest("hex")
    .toUpperCase();
  return timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const isProd = (getEnv("ECPAY_ENV") || "stage").toLowerCase() === "production";
  const hashKey = isProd ? getEnv("ECPAY_HASH_KEY") : getEnv("ECPAY_HASH_KEY") || STAGE_DEFAULTS.hashKey;
  const hashIV = isProd ? getEnv("ECPAY_HASH_IV") : getEnv("ECPAY_HASH_IV") || STAGE_DEFAULTS.hashIV;
  if (!hashKey || !hashIV) {
    return new Response("0|Missing ECPay credentials", { status: 500 });
  }

  const formText = await req.text();
  const parsed = new URLSearchParams(formText);
  const params: Record<string, string> = {};
  parsed.forEach((v, k) => {
    params[k] = v;
  });

  const valid = verifyCheckMacValue(params, hashKey, hashIV);
  const url = new URL(req.url);
  const isBrowserReturn = url.searchParams.get("mode") === "return";

  if (isBrowserReturn) {
    const target = new URL("https://www.reing365.com/retwist/checkout-success/");
    target.searchParams.set("provider", "ecpay");
    if (params.MerchantTradeNo) target.searchParams.set("tradeNo", params.MerchantTradeNo);
    if (params.TradeAmt) target.searchParams.set("amount", params.TradeAmt);
    if (params.RtnCode) target.searchParams.set("rtnCode", params.RtnCode);
    if (!valid) target.searchParams.set("verified", "0");
    return Response.redirect(target.href, 303);
  }

  if (!valid) {
    return new Response("0|CheckMacValue Error", { status: 400 });
  }

  console.log("[ECPay ReturnURL verified]", {
    tradeNo: params.MerchantTradeNo,
    rtnCode: params.RtnCode,
    amount: params.TradeAmt,
    paymentType: params.PaymentType,
  });
  return new Response("1|OK", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
