#!/usr/bin/env node
/**
 * Send - ارسال ساده یک متن به چند گیرنده، با GET.
 *
 * کلید در نشانی می‌نشیند و در لاگ وب‌سرور و هدر Referer می‌ماند. این نمونه
 * هست چون سرویس این واریانت را دارد، نه چون پیشنهاد می‌شود. برای ارسال
 * عملیاتی SendBulk را ببینید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... PAYAM_RESAN_SENDER=... node dist/v3/send.js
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

const recipients = [9121112222, 9121113333];

if (recipients.length < 1 || recipients.length > 99) {
  console.error('تعداد گیرندگان باید بین ۱ تا ۹۹ باشد.');
  process.exit(1);
}

const query = new URLSearchParams({
  ApiKey: apiKey,
  Sender: sender,
  Text: 'سفارش شما ثبت شد.',
  Recipients: recipients.join(','),
});

// URLSearchParams دقیقاً یک بار encode می‌کند. اگر متن را خودتان هم پیش از
// این encodeURIComponent کنید، پیامک با نویسه‌های %D8 به گوشی می‌رسد.
const url = `https://www.payam-resan.com/api/V3/Send?${query}`;

const answer = await fetch(url, {
  headers: { 'source-app': 'fsc-typescript' },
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
  console.log(`شناسه ${message.Id}`);
}
// docs:end
