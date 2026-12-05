#!/usr/bin/env node
/**
 * campaign/search - جست‌وجوی کمپین‌های API.
 *
 * از جدید به قدیم، با فیلتر عنوان، یادداشت، وضعیت یا زمان ایجاد جست‌وجو کنید.
 * صفحه‌بندی از ۱ شروع می‌شود؛ اندازه صفحه را سرور تعیین می‌کند.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/campaign-search.js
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

if (!apiKey) {
  console.error('متغیر PAYAM_RESAN_API_KEY تعریف نشده است.');
  process.exit(1);
}

const payload = {
  apiKey: apiKey,
  titleContains: null,
  noteContains: null,
  // null یعنی همه؛ ۱ در جریان، ۲ نیازمند بررسی، ۳ پایان‌یافته.
  state: null,
  // وقت تهران با قالب YYYY-MM-DDTHH:mm:ss، بدون Z یا offset.
  createdFrom: null,
  createdTo: null,
  page: 1,
};

const answer = await fetch('https://www.payam-resan.com/uapi/v4/campaign/search', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<Page<CampaignInfo>>;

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
for (const campaign of response.result.items) {
  console.log(`${campaign.campaignId}: ${campaign.title} — ${campaign.statusTitle}`);
}
// برای صفحه بعد page را زیاد کنید؛ از totalPages جلوتر نروید.
// docs:end
