#!/usr/bin/env node
/**
 * TokenList - فهرست قالب‌های حساب و وضعیت تأیید هر کدام.
 *
 * پیش از اولین ارسال قالبی همین را بگیرید تا کلید قالب و وضعیتش را ببینید.
 * این متد روی سرور آزمایشی پیاده نشده و فقط روی V3 جواب می‌دهد.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v3/token-list.js
 */

// docs:start
type Template = {
  Key: string;
  TextTemplate: string;
  VoiceTemplate: string | null;
  Status: number;
};

type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const answer = await fetch('https://api.sms-webservice.com/api/V3/TokenList', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ ApiKey: apiKey }),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<Template[]>;

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

for (const template of response.Result) {
  const sendable = template.Status === 2 ? 'قابل ارسال' : 'قابل ارسال نیست';
  console.log(`${template.Key} (${sendable}): ${template.TextTemplate}`);
}
// docs:end
