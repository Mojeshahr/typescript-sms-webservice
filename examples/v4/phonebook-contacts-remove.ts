#!/usr/bin/env node
/**
 * phonebook/contacts/remove - حذف مخاطبان یک گروه.
 *
 * شماره‌های mobiles از گروه مشخص‌شده حذف می‌شوند، نه خود گروه.
 * نتیجه removed تعداد مخاطبان حذف‌شده را نشان می‌دهد.
 *
 * جز خود Node به چیزی وابسته نیست. کپی کنید و در پروژه خودتان اجرا کنید.
 *
 *   PAYAM_RESAN_API_KEY=... node dist/v4/phonebook-contacts-remove.js
 */

// docs:start
type RemovedContacts = {
  groupId: string;
  removed: number;
};

type Envelope<T> =
  | { success: true; errorCode: null; error: null; moreInfo: string | null; result: T }
  | { success: false; errorCode: number; error: string; moreInfo: string | null; result: null };

const apiKey = process.env.PAYAM_RESAN_API_KEY;
const groupId = process.env.PAYAM_RESAN_GROUP_ID;

if (!apiKey || !groupId) {
  console.error('متغیرهای PAYAM_RESAN_API_KEY و PAYAM_RESAN_GROUP_ID لازم‌اند.');
  process.exit(1);
}

const payload = {
  apiKey: apiKey,
  groupId: groupId,
  mobiles: [9121112222],
};

const answer = await fetch('https://www.payam-resan.com/uapi/v4/phonebook/contacts/remove', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'source-app': 'fsc-typescript',
  },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(30_000),
});

const response = (await answer.json()) as Envelope<RemovedContacts>;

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

console.log(`گروه ${response.result.groupId}، حذف‌شده: ${response.result.removed}`);
// docs:end
