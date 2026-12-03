#!/usr/bin/env node
/**
 * StatusByUserTraceId - گزارش تحویل، با شناسه‌ای که خودتان موقع ارسال داده‌اید.
 *
 * وقتی به کار می‌آید که نخواهید Id سامانه را ذخیره کنید. بعد از یک timeout هم
 * همین راه امن پرسیدن است: اگر ارسال اصلاً ثبت نشده باشد کد ۸ می‌گیرید و
 * می‌توانید بدون ترس از ارسال دوباره، دوباره بفرستید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v3/status-by-user-trace-id.js
 */

// docs:start
type StatusItem = {
  Id: number;
  UserTraceId: number;
  StatusCode: number;
  Status: string;
};

type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const payload = {
  ApiKey: apiKey,
  UserTraceIds: [1001, 1002],
};

const answer = await fetch('https://www.payam-resan.com/api/V3/StatusByUserTraceId', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<StatusItem[]>;

if (!response || typeof response.Success !== 'boolean') {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

for (const message of response.Result) {
  // کد ۸ یعنی این شناسه در حساب شما نیست. بعد از یک timeout، همین یعنی
  // ارسال ثبت نشده و می‌توانید با خیال راحت دوباره بفرستید.
  if (message.StatusCode === 8) {
    console.log(`${message.UserTraceId}: ثبت نشده`);
    continue;
  }

  console.log(`${message.UserTraceId}: ${message.Status}`);
}
// docs:end
