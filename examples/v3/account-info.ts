#!/usr/bin/env node
/**
 * AccountInfo - اعتبار باقی‌مانده و خطوط فعال حساب.
 *
 * سبک‌ترین متد سرویس و بهترین راه آزمودن کلید: چیزی ارسال نمی‌کند، اعتباری
 * مصرف نمی‌کند، و حتی با اعتبار صفر هم جواب می‌دهد.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node --experimental-strip-types examples/v3/account-info.ts
 */

// docs:start
type AccountInfo = {
  Credit: number;
  AvailableSenders: number[] | null;
};

// پاکت پاسخ، به‌شکل یک union با تمایزدهنده Success. کل فایده‌اش این است که
// پس از بررسی Success، تایپ‌اسکریپت خودش می‌داند Result دیگر null نیست.
// اگر بررسی را بردارید، خواندن Result خطای کامپایل می‌دهد.
type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };

// کلید پیش از رفتن روی شبکه خوانده می‌شود. اگر داخل بلوک درخواست بخوانیدش،
// نبودن کلید به‌شکل خطای اتصال گزارش می‌شود و دنبال مشکل شبکه می‌گردید.
const apiKey = process.env.PAYAM_RESAN_API_KEY;

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const answer = await fetch('https://www.payam-resan.com/api/V3/AccountInfo', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify({ ApiKey: apiKey }),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<AccountInfo>;

if (!response || typeof response.Success !== 'boolean') {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

console.log(`اعتبار: ${response.Result.Credit}`);

for (const line of response.Result.AvailableSenders ?? []) {
  console.log(`خط: ${line}`);
}
// docs:end
