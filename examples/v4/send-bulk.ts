#!/usr/bin/env node
/**
 * SendBulk - یک متن مشترک به چند گیرنده.
 *
 * کلید در بدنه JSON می‌رود و هر گیرنده شناسه پی‌گیری خودش را دارد.
 * پس از timeout، پیش از ارسال دوباره StatusByUserTraceId را بپرسید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/send-bulk.js
 */

// docs:start
type SentMessage = {
  id: string;
  userTraceId: string | null;
  parts: number;
  credit: number;
};

type Envelope<T> =
  | { success: true; errorCode: null; error: null; moreInfo: string | null; result: T }
  | { success: false; errorCode: number; error: string; moreInfo: string | null; result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;
const sender = process.env.PAYAM_RESAN_SENDER;

if (!apiKey || !sender) {
  console.error('متغیرهای PAYAM_RESAN_API_KEY و PAYAM_RESAN_SENDER لازم‌اند.');
  process.exit(1);
}

const payload = {
  apiKey: apiKey,
  sender: Number(sender),
  text: 'سفارش شما ثبت شد.',
  recipients: [
    { destination: 9121112222, userTraceId: '1001' },
    { destination: 9121113333, userTraceId: '1002' },
  ],
  // وقت محلی تهران، بدون پسوند منطقه زمانی؛ null یعنی فوری.
  sendTime: null,
};

if (payload.recipients.length < 1) {
  console.error('دست‌کم یک گیرنده لازم است.');
  process.exit(1);
}

const answer = await fetch('https://www.payam-resan.com/uapi/v4/SendBulk', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<SentMessage[]>;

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
}
// docs:end
