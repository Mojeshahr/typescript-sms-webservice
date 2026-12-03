#!/usr/bin/env node
/**
 * GetInbox - پیامک‌هایی که به خطوط حساب رسیده‌اند.
 *
 * هر فراخوانی GetInbox کل صندوق ورودی را می‌خواند و پیام‌های بازگردانده‌شده را
 * برای همیشه حذف می‌کند؛ فراخوانی بعدی آن‌ها را دوباره برنمی‌گرداند.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v3/get-inbox.js
 */

// docs:start
type InboxMessage = {
  Id: number;
  Text: string | null;
  // نام فیلد فرستنده در خود سرویس Form است، نه From. دنبال From نگردید.
  Form: number;
  To: number;
  Time: string | null;
};

type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const answer = await fetch('https://www.payam-resan.com/api/V3/GetInbox', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify({ ApiKey: apiKey }),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<InboxMessage[]>;

if (!response || typeof response.Success !== 'boolean') {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

for (const sms of response.Result) {
  console.log(`${sms.Time}  ${sms.Form} -> ${sms.To}: ${sms.Text}`);
}
// docs:end
