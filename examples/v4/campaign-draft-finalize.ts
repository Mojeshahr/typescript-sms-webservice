#!/usr/bin/env node
/**
 * campaign/draft/finalize - نهایی‌سازی پیش‌نویس.
 *
 * این متد ارسال را نهایی می‌کند؛ برخلاف submit، خطا پیش‌نویس را حذف نمی‌کند.
 * campaignId را از پاسخ ساخت پیش‌نویس بگیرید و ابتدا هزینه و issues را بررسی کنید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/campaign-draft-finalize.js
 */

// docs:start
type CampaignSubmitted = {
  campaignId: string;
  status: number;
  statusTitle: string;
  scheduledAt: string | null;
};

type Envelope<T> =
  | { success: true; errorCode: null; error: null; moreInfo: string | null; result: T }
  | { success: false; errorCode: number; error: string; moreInfo: string | null; result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;
const campaignId = process.env.PAYAM_RESAN_CAMPAIGN_ID;

if (!apiKey || !campaignId) {
  console.error('متغیرهای PAYAM_RESAN_API_KEY و PAYAM_RESAN_CAMPAIGN_ID لازم‌اند.');
  process.exit(1);
}

const payload = {
  apiKey: apiKey,
  campaignId: campaignId,
};

const answer = await fetch('https://www.payam-resan.com/uapi/v4/campaign/draft/finalize', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<CampaignSubmitted>;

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
console.log(`وضعیت: ${response.result.status} — ${response.result.statusTitle}`);
// null در پاسخ لزوماً زمان ارسال را مشخص نمی‌کند؛ وضعیت را هم بررسی کنید.
console.log(`زمان ارسال: ${response.result.scheduledAt ?? 'در پاسخ مشخص نشده'}`);
// docs:end
