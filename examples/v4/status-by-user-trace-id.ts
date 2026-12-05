#!/usr/bin/env node
/**
 * StatusByUserTraceId - گزارش تحویل با شناسه خودتان.
 *
 * پس از timeout، پیش از ارسال دوباره، ثبت شدن پیام را اینجا بررسی کنید.
 * کد ۸ یعنی شناسه یافت نشد؛ ۰، ۱، ۲، ۳ و ۱۰ را بعداً دوباره استعلام کنید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/status-by-user-trace-id.js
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
  userTraceIds: ['1001', '1002'],
};

const answer = await fetch('https://www.payam-resan.com/uapi/v4/StatusByUserTraceId', {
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
  // کد ۸ یعنی این شناسه ثبت نشده است؛ پس از timeout پیش از ارسال مجدد بررسی کنید.
  if (message.statusCode === 8) {
    console.log(`${message.userTraceId}: ثبت نشده`);
    continue;
  }

  // وضعیت در راه را دوباره استعلام کنید، نه دوباره ارسال.
  const again = pending.has(message.statusCode) ? ' (بعداً دوباره بپرسید)' : '';
  console.log(`${message.userTraceId}: ${message.status}${again}`);
  if (message.rejectionReason !== null) {
    console.log(`دلیل رد: ${message.rejectionReason}`);
  }
}
// docs:end
