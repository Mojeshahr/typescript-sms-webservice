#!/usr/bin/env node
/**
 * SendBulk - یک متن به چند گیرنده، هر کدام با شناسه پی‌گیری خودتان.
 *
 * روش پیشنهادی برای ارسال عملیاتی. کلید در بدنه درخواست می‌رود نه در نشانی،
 * و برای هر گیرنده UserTraceId می‌پذیرد تا گزارش تحویل را بدون نگه‌داشتن Id
 * سامانه بگیرید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... PAYAM_RESAN_SENDER=... node dist/v3/send-bulk.js
 */

// docs:start
type SentMessage = {
  Id: number;
  UserTraceId: number | null;
};

type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;
const sender = process.env.PAYAM_RESAN_SENDER;

if (!apiKey || !sender) {
  console.error('متغیرهای PAYAM_RESAN_API_KEY و PAYAM_RESAN_SENDER لازم‌اند.');
  process.exit(1);
}

const payload = {
  ApiKey: apiKey,
  Sender: Number(sender),
  Text: 'سفارش شما ثبت شد.',
  Recipients: [
    { Destination: 9121112222, UserTraceId: 1001 },
    { Destination: 9121113333, UserTraceId: 1002 },
  ],
};

if (payload.Recipients.length < 1 || payload.Recipients.length > 99) {
  console.error('تعداد گیرندگان باید بین ۱ تا ۹۹ باشد.');
  process.exit(1);
}

const answer = await fetch('https://www.payam-resan.com/api/V3/SendBulk', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<SentMessage[]>;

if (!response || typeof response.Success !== 'boolean') {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

for (const message of response.Result) {
  console.log(`${message.UserTraceId} => شناسه ${message.Id}`);
}
// docs:end
