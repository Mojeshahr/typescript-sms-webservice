#!/usr/bin/env node
/**
 * StatusById - گزارش تحویل با شناسه پیام.
 *
 * شناسه‌ها رشته‌اند. دسته‌ای و با فاصله چند دقیقه بپرسید.
 * شرط را روی statusCode بگذارید، نه شرح فارسی status.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/status-by-id.js
 */

// docs:start
type StatusItem = {
  id: string;
  userTraceId: string | null;
  statusCode: number;
  rejectionReason: string | null;
  status: string;
};

type Envelope<T> =
  | { success: true; errorCode: null; error: null; moreInfo: string | null; result: T }
  | { success: false; errorCode: number; error: string; moreInfo: string | null; result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const payload = {
  apiKey: apiKey,
  ids: ['516000000000000001', '516000000000000002'],
};

const answer = await fetch('https://www.payam-resan.com/uapi/v4/StatusById', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<StatusItem[]>;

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

const pending = new Set([0, 1, 2, 3, 10]);

for (const message of response.result) {
  // وضعیت در راه را دوباره استعلام کنید، نه دوباره ارسال.
  const again = pending.has(message.statusCode) ? ' (بعداً دوباره بپرسید)' : '';
  console.log(`${message.id}: ${message.status}${again}`);
  if (message.rejectionReason !== null) {
    console.log(`دلیل رد: ${message.rejectionReason}`);
  }
}
// docs:end
