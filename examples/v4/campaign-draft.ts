#!/usr/bin/env node
/**
 * campaign/draft - ساخت پیش‌نویس و برآورد هزینه.
 *
 * این متد چیزی ارسال نمی‌کند؛ برای ارسال باید پیش‌نویس را نهایی کنید.
 * canAfford و readyToSubmit و issues را پیش از نهایی‌سازی بررسی کنید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/campaign-draft.js
 */

// docs:start
type CampaignDraft = {
  campaignId: string;
  totalRecipients: number;
  excludedCount: number;
  requiredCredit: number;
  currentCredit: number;
  canAfford: boolean;
  readyToSubmit: boolean;
  issues: string[];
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
  title: 'کمپین نمونه',
  note: 'نمونه اتصال TypeScript',
  sender: Number(sender),
  text: 'سفارش شما ثبت شد.',
  // null یعنی فوری؛ برای زمان‌بندی، وقت تهران را بدون Z یا offset بفرستید.
  sendTime: null,
  recipients: [9121112222],
  // شناسه گروه‌های دفترچه تلفن را به‌صورت رشته وارد کنید.
  phoneBookGroupIds: [],
};

const answer = await fetch('https://www.payam-resan.com/uapi/v4/campaign/draft', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<CampaignDraft>;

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

if (!response.result || typeof response.result !== 'object' || Array.isArray(response.result)) {
  console.error('ساختار پاسخ وب‌سرویس معتبر نیست.');
  process.exit(1);
}

console.log(`کمپین: ${response.result.campaignId}`);
console.log(`گیرندگان: ${response.result.totalRecipients}، حذف‌شده: ${response.result.excludedCount}`);
console.log(`اعتبار لازم: ${response.result.requiredCredit}، اعتبار فعلی: ${response.result.currentCredit} ریال`);
console.log(`اعتبار کافی: ${response.result.canAfford ? 'بله' : 'خیر'}`);
console.log(`آماده ثبت: ${response.result.readyToSubmit ? 'بله' : 'خیر'}`);
for (const issue of response.result.issues) {
  console.log(`نیاز به بررسی: ${issue}`);
}
// docs:end
