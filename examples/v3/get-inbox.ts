#!/usr/bin/env node
/**
 * GetInbox - پیامک‌هایی که به خطوط حساب رسیده‌اند.
 *
 * سرویس هر پیامک را یک بار تحویل می‌دهد، پس خروجی این متد را همان‌جا ذخیره
 * کنید. فراخوانی بعدی همان‌ها را دوباره نمی‌آورد.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v3/get-inbox.js
 */

// docs:start
type InboxMessage = {
  Id: number;
  Text: string;
  // نام فیلد فرستنده در خود سرویس Form است، نه From. دنبال From نگردید.
  Form: number;
  To: number;
  Time: string;
};

type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const answer = await fetch('https://api.sms-webservice.com/api/V3/GetInbox', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ ApiKey: apiKey }),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<InboxMessage[]>;

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

for (const sms of response.Result) {
  console.log(`${sms.Time}  ${sms.Form} -> ${sms.To}: ${sms.Text}`);
}
// docs:end
