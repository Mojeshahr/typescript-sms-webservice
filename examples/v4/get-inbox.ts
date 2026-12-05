#!/usr/bin/env node
/**
 * GetInbox - پیام‌های ورودی خوانده‌نشده.
 *
 * پیام‌های بازگشتی خوانده‌شده محسوب می‌شوند؛ آن‌ها را بلافاصله ذخیره کنید.
 * در cron اجرا کنید، نه با هر بار نمایش صفحه. فیلد فرستنده در v4 برابر from است.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/get-inbox.js
 */

// docs:start
type InboxMessage = {
  id: string;
  text: string;
  from: number;
  to: number;
  time: string;
};

type Envelope<T> =
  | { success: true; errorCode: null; error: null; moreInfo: string | null; result: T }
  | { success: false; errorCode: number; error: string; moreInfo: string | null; result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const payload = { apiKey: apiKey };

const answer = await fetch('https://www.payam-resan.com/uapi/v4/GetInbox', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<InboxMessage[]>;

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

for (const sms of response.result) {
  // زمان به وقت تهران و با قالب yyyy-MM-dd HH:mm:ss است.
  console.log(`${sms.id}  ${sms.time}  ${sms.from} -> ${sms.to}: ${sms.text}`);
}
// docs:end
