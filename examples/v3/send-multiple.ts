#!/usr/bin/env node
/**
 * SendMultiple - متن متفاوت برای هر گیرنده، در یک درخواست.
 *
 * وقتی به کار می‌آید که پیام هر نفر با دیگری فرق دارد، مثل نام مشتری در متن.
 * خط فرستنده هم برای هر گیرنده جدا نوشته می‌شود.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... PAYAM_RESAN_SENDER=... node dist/v3/send-multiple.js
 */

// docs:start
type SentMessage = {
  Id: number;
  UserTraceId: number;
};

type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;
const line = process.env.PAYAM_RESAN_SENDER;

if (!apiKey || !line) {
  console.error('متغیرهای PAYAM_RESAN_API_KEY و PAYAM_RESAN_SENDER لازم‌اند.');
  process.exit(1);
}

const sender = Number(line);

const payload = {
  ApiKey: apiKey,
  Recipients: [
    {
      Sender: sender,
      Destination: 9121112222,
      Text: 'آقای محمدی، سفارش شما ارسال شد.',
      UserTraceId: 1001,
    },
    {
      Sender: sender,
      Destination: 9121113333,
      Text: 'خانم رضایی، سفارش شما ارسال شد.',
      UserTraceId: 1002,
    },
  ],
};

const answer = await fetch('https://api.sms-webservice.com/api/V3/SendMultiple', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<SentMessage[]>;

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

for (const message of response.Result) {
  console.log(`${message.UserTraceId} => شناسه ${message.Id}`);
}
// docs:end
