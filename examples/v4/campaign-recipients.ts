#!/usr/bin/env node
/**
 * campaign/recipients - گیرندگان و وضعیت هر کدام.
 *
 * پس از recipientsSeeded برابر true در campaign/get این متد را اجرا کنید.
 * وضعیت گیرنده کمپین با StatusById فرق دارد؛ null یعنی هنوز ارسال نشده است.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/campaign-recipients.js
 */

// docs:start
type CampaignRecipient = {
  mobile: number;
  status: number | null;
  statusTitle: string;
  reducedCredit: number;
  sentAt: string | null;
};

type Page<T> = {
  page: number;
  totalPages: number;
  totalCount: number;
  items: T[];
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
  page: 1,
};

const answer = await fetch('https://www.payam-resan.com/uapi/v4/campaign/recipients', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<Page<CampaignRecipient>>;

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

console.log(`صفحه ${response.result.page} از ${response.result.totalPages}، کل: ${response.result.totalCount}`);
for (const recipient of response.result.items) {
  const status = recipient.status === null ? 'هنوز ارسال نشده' : String(recipient.status);
  console.log(`${recipient.mobile}: ${status} — ${recipient.statusTitle}، ${recipient.reducedCredit} ریال`);
  console.log(`زمان ارسال: ${recipient.sentAt ?? 'ثبت نشده'}`);
}
// برای صفحه بعد page را زیاد کنید؛ از totalPages جلوتر نروید.
// docs:end
