#!/usr/bin/env node
/**
 * SendTokenMulti - ارسال قالبی به چند گیرنده، هر کدام با پارامترهای خودش.
 *
 * برخلاف SendTokenSingle اینجا جای‌گاه‌ها به‌صورت آرایه Parameters می‌آیند و
 * هر گیرنده UserTraceId خودش را می‌گیرد.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v3/send-token-multi.js
 */

// docs:start
type TokenSentMessage = {
  Id: number;
  Sender: number;
  FinalText: string | null;
  UserTraceId: number | null;
};

type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

// قالب نمونه: «مرسوله شما از {2} تحویل پست شد. بارکد مرسوله پستی: {1}»
const payload = {
  ApiKey: apiKey,
  TemplateKey: 'postcode',
  Recipients: [
    {
      Destination: 9121112222,
      UserTraceId: 1001,
      Parameters: ['BARCODE-AAA', 'شیراز'],
    },
    {
      Destination: 9121113333,
      UserTraceId: 1002,
      Parameters: ['BARCODE-BBB', 'تبریز'],
    },
  ],
};

if (payload.Recipients.length < 1 || payload.Recipients.length > 99) {
  console.error('تعداد گیرندگان باید بین ۱ تا ۹۹ باشد.');
  process.exit(1);
}

const answer = await fetch('https://www.payam-resan.com/api/V3/SendTokenMulti', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<TokenSentMessage[]>;

if (!response || typeof response.Success !== 'boolean') {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

for (const message of response.Result) {
  console.log(`${message.UserTraceId} => ${message.FinalText}`);
}
// docs:end
