#!/usr/bin/env node
/**
 * SendTokenSingleConcatParam با GET - مقدارهای قالب در رشته p داخل نشانی.
 *
 * فقط وقتی به کار می‌آید که ابزارتان جز GET چیزی ندارد. کلید در نشانی می‌رود
 * و در لاگ وب‌سرور و هدر Referer می‌ماند. اگر انتخاب دارید، واریانت POST را
 * بردارید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v3/send-token-single-concat-param-get.js
 */

// docs:start
type TokenSentMessage = {
  Id: number;
  Sender: number;
  FinalText: string | null;
  UserTraceId: number | null;
};

type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const query = new URLSearchParams({
  ApiKey: apiKey,
  TemplateKey: 'postcode',
  Destination: '9121112222',
  // مقدار اول برای {1} و مقدار دوم برای {2} است.
  p: 'BARCODE-AAA;شیراز',
});

const url = `https://www.payam-resan.com/api/V3/SendTokenSingleConcatParam?${query}`;

const answer = await fetch(url, {
  headers: { 'source-app': 'fsc-typescript' },
  signal: AbortSignal.timeout(30_000),
});
const response = (await answer.json()) as Envelope<TokenSentMessage[]>;

if (!response || typeof response.Success !== 'boolean') {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

for (const message of response.Result) {
  console.log(`شناسه ${message.Id}، متن نهایی: ${message.FinalText ?? ''}`);
}
// docs:end
