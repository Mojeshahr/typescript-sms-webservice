#!/usr/bin/env node
/**
 * SendTokenSingleConcatParam - پارامترهای قالب در نشانی.
 *
 * نام رشته در query برابر P است و مقدارها با ; جدا می‌شوند.
 * POST ترجیح دارد؛ کلید و پارامترها در GET داخل نشانی و لاگ ثبت می‌شوند.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/send-token-single-concat-param-get.js
 */

// docs:start
type TokenSentMessage = {
  id: string;
  userTraceId: string | null;
  parts: number;
  credit: number;
  sender: number;
  finalText: string;
};

type Envelope<T> =
  | { success: true; errorCode: null; error: null; moreInfo: string | null; result: T }
  | { success: false; errorCode: number; error: string; moreInfo: string | null; result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const query = new URLSearchParams({
  ApiKey: apiKey,
  TemplateKey: process.env.PAYAM_RESAN_TEMPLATE_KEY || 'verifycode',
  Destination: '9121112222',
  P: '123456',
});

// URLSearchParams متن و جداکننده ; را دقیقاً یک بار encode می‌کند.
const url = `https://www.payam-resan.com/uapi/v4/SendTokenSingleConcatParam?${query}`;

const answer = await fetch(url, {
  headers: { 'source-app': 'fsc-typescript' },
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<TokenSentMessage[]>;

if (
  !response || typeof response !== 'object' || typeof response.success !== 'boolean'
  || !('errorCode' in response) || !('error' in response)
  || !('moreInfo' in response) || !('result' in response)
) {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

// پاسخ HTTP 200 هم می‌تواند ناموفق باشد؛ خطای HTTP ممکن است پاکت معمول را نداشته باشد.
if (!response.success) {
  if (response.moreInfo) {
    console.error(`جزئیات: ${response.moreInfo}`);
  }
  console.error(`ناموفق. کد ${response.errorCode}: ${response.error}`);
  process.exit(1);
}

if (!Array.isArray(response.result)) {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

// شناسه‌های پیام و پی‌گیری رشته‌اند؛ آن‌ها را به عدد تبدیل نکنید.
for (const message of response.result) {
  console.log(`${message.userTraceId} => شناسه ${message.id}`);
  console.log(`پارت: ${message.parts}، هزینه: ${message.credit} ریال`);
  console.log(`خط: ${message.sender}، متن نهایی: ${message.finalText}`);
}
// docs:end
