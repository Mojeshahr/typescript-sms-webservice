#!/usr/bin/env node
/**
 * SendTokenSingle - ارسال قالبی به یک گیرنده، با POST.
 *
 * قالب باید از قبل در پنل ثبت و تأیید شده باشد. جای‌گاه‌های متن با p1 تا p10
 * پر می‌شوند و شماره جای‌گاه تعیین‌کننده است، نه ترتیب ظاهرش در متن قالب.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v3/send-token-single.js
 */

// docs:start
type TokenSentMessage = {
  Id: number;
  Sender: number;
  FinalText: string | null;
  // این متد UserTraceId در ورودی ندارد، پس همیشه null برمی‌گردد. اگر شناسه
  // پی‌گیری لازم دارید، SendTokenMulti را حتی برای یک گیرنده هم می‌شود به
  // کار برد.
  UserTraceId: null;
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
  TemplateKey: 'verifycode',
  Destination: 9121112222,
  p1: '123456',
};

const answer = await fetch('https://www.payam-resan.com/api/V3/SendTokenSingle', {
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
  console.log(`شناسه ${message.Id} از خط ${message.Sender}`);
  console.log(`متن نهایی: ${message.FinalText}`);
}
// docs:end
