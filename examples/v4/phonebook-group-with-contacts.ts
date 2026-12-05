#!/usr/bin/env node
/**
 * phonebook/group-with-contacts - ساخت گروه همراه مخاطبان.
 *
 * شماره نامعتبر کل درخواست را رد می‌کند و شماره تکراری یک بار ذخیره می‌شود.
 * تعداد ردیف‌ها، تعداد درج‌شده و خطاهای ردیف‌ها را هم بررسی کنید.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/phonebook-group-with-contacts.js
 */

// docs:start
type ContactError = {
  index: string;
  title: string;
  problems: string[];
};

type CreatedGroup = {
  groupId: string;
  totalRows: number;
  inserted: number;
  errors: ContactError[];
  message: string | null;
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
  name: 'مشتریان نمونه',
  contacts: [
    { mobile: 9121112222, firstName: 'علی', lastName: 'احمدی' },
  ],
};

const answer = await fetch('https://www.payam-resan.com/uapi/v4/phonebook/group-with-contacts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<CreatedGroup>;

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

console.log(`شناسه گروه: ${response.result.groupId}`);
console.log(`ردیف‌ها: ${response.result.totalRows}، درج‌شده: ${response.result.inserted}`);
for (const row of response.result.errors) {
  console.error(`ردیف ${row.index}: ${row.title} — ${row.problems.join('، ')}`);
}
if (response.result.errors.length > 0) {
  process.exit(1);
}
// docs:end
