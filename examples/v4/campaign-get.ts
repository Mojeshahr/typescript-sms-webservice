#!/usr/bin/env node
/**
 * campaign/get - پیشرفت و هزینه خالص کمپین.
 *
 * reducedCredit مبلغ کسرشده منهای مبلغ برگشتی و به ریال است.
 * فهرست گیرندگان فقط پس از recipientsSeeded برابر true آماده دریافت است.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/campaign-get.js
 */

// docs:start
type CampaignInfo = {
  campaignId: string;
  title: string;
  note: string | null;
  sender: number;
  text: string | null;
  createdAt: string;
  scheduledAt: string | null;
  status: number;
  statusTitle: string;
  recipientsSeeded: boolean;
  total: number;
  processed: number;
  percent: number;
  reducedCredit: number;
  statusCounts: { status: number; title: string; count: number }[];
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

const answer = await fetch('https://www.payam-resan.com/uapi/v4/campaign/get', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<CampaignInfo>;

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

console.log(`کمپین: ${response.result.campaignId}، ${response.result.title}`);
console.log(`وضعیت: ${response.result.status} — ${response.result.statusTitle}`);
console.log(`پیشرفت: ${response.result.processed} از ${response.result.total} (${response.result.percent}٪)`);
console.log(`هزینه خالص: ${response.result.reducedCredit} ریال`);
console.log(`گیرندگان آماده‌اند: ${response.result.recipientsSeeded ? 'بله' : 'خیر'}`);
for (const count of response.result.statusCounts) {
  // این status از جدول گیرندگان کمپین است، نه جدول StatusById.
  console.log(`${count.status}: ${count.title} — ${count.count}`);
}
// docs:end
