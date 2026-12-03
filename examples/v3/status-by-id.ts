#!/usr/bin/env node
/**
 * StatusById - گزارش تحویل، با شناسه‌ای که خود سامانه داده.
 *
 * شناسه‌ها را از پاسخ متدهای ارسال بردارید. سرویس برای شناسه‌ای که در حساب
 * شما نباشد هم سطر برمی‌گرداند، با کد ۸.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v3/status-by-id.js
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
  Ids: [9903211, 9903212],
};

const answer = await fetch('https://www.payam-resan.com/api/V3/StatusById', {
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

// شرط را روی StatusCode بگذارید، نه روی متن Status. این پنج کد یعنی هنوز در
// راه است و باید بعداً دوباره استعلام کنید، نه اینکه دوباره بفرستید.
const pending = new Set([0, 1, 2, 3, 10]);

for (const message of response.Result) {
  const again = pending.has(message.StatusCode) ? ' (بعداً دوباره بپرسید)' : '';
  console.log(`${message.Id}: ${message.Status}${again}`);
}
// docs:end
