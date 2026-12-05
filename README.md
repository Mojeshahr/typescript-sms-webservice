<div align="center">

<a href="https://payam-resan.com">
  <img src=".github/assets/logo.svg" width="64" height="64" alt="پیام رسان">
</a>

<h1>نمونه‌کدهای TypeScript وب‌سرویس پیام رسان</h1>

اتصال به وب‌سرویس <a href="https://payam-resan.com"><b>پنل پیامکی پیام رسان</b></a> با TypeScript<br>
یک فایل قابل اجرا به‌ازای هر متد سرویس، بدون هیچ وابستگی زمان اجرا

[![API](https://img.shields.io/badge/API-V3%20%26%20V4-0a7cbd)](https://payam-resan.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.json)
[![Node](https://img.shields.io/badge/Node-22%2B-339933)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-6e7781)](LICENSE)

<b>فارسی</b> · <a href="README.en.md">English</a>

</div>

<sub>دنبال زبان دیگری هستید؟ همین نمونه‌ها برای زبان‌های دیگر هم در
[github.com/Mojeshahr](https://github.com/Mojeshahr) هست.</sub>

---

## شروع سریع نسخه ۴

برای پروژه‌های جدید از نسخه ۴ استفاده کنید. نمونه‌های نسخه ۳ برای پروژه‌های
موجود در دسترس‌اند.

```bash
git clone https://github.com/Mojeshahr/typescript-sms-webservice.git
cd typescript-sms-webservice
npm install

export PAYAM_RESAN_API_KEY='123456-XXXXXXXXXXXXXXX'
export PAYAM_RESAN_SENDER='30004040'

npm run build
node dist/v4/get-account-info.js
```

با `get-account-info` شروع کنید: چیزی ارسال نمی‌کند، اعتباری مصرف نمی‌کند، و اگر
جواب داد یعنی کلید و اتصال هر دو سالم‌اند.

وابستگی زمان اجرا صفر است. تابع `fetch` از Node 18 در خود Node هست و
نمونه‌ها به همان تکیه می‌کنند. `npm install` فقط کامپایلر و تایپ‌های Node را
می‌آورد، و هر دو `devDependencies`اند؛ کدی که در محیط عملیاتی اجرا می‌شود به
هیچ‌کدام نیاز ندارد.

نمونه‌ها متغیرهای محیطی را می‌خوانند و فایل `.env` را خودکار بارگذاری نمی‌کنند.
اگر [.env.example](.env.example) را به `.env` کپی کردید، آن را با گزینه
`--env-file` در Node بارگذاری کنید؛ برای نمونه:

```bash
node --env-file=.env dist/v4/get-account-info.js
```

همه نمونه‌های نسخه ۳ و ۴ هدر اختیاری `source-app: fsc-typescript` را برای
شناسایی برنامه فراخوان در گزارش درخواست‌های API می‌فرستند. احراز هویت همچنان
با کلید API در بدنه یا پارامترهای نشانی انجام می‌شود.

### اجرا بدون کامپایل

اگر Node شما با پشتیبانی TypeScript ساخته شده باشد، می‌توانید فایل `.ts` را
مستقیم اجرا کنید:

```bash
node --experimental-strip-types examples/v4/get-account-info.ts
```

این روی همه بیلدها نیست. بعضی توزیع‌ها Node را بدون این قابلیت می‌سازند و
خطای `ERR_NO_TYPESCRIPT` می‌گیرید. با یک دستور معلوم می‌شود:

```bash
node -p "process.features.typescript"
```

اگر `false` یا `undefined` بود، همان مسیر `npm run build` را بردارید.

### آزمون نسخه ۴ بدون ارسال عملیاتی

از نمونه دلخواه نسخه ۴ یک کپی بگیرید و پیشوند نشانی
`https://www.payam-resan.com/uapi/v4` را با
`https://www.payam-resan.com/uapi/v4/sandbox` جایگزین کنید؛ مسیر متد پس از آن
باقی بماند. متغیرهای محیطی لازم را وارد کنید، سپس کپی را کامپایل و با Node
اجرا کنید یا طبق روش بالا، فایل TypeScript را مستقیم اجرا کنید.

محیط sandbox پیام واقعی نمی‌فرستد و اعتباری کم نمی‌کند. متد `SendMultiple`
در این محیط پشتیبانی نمی‌شود؛ دریافت HTTP `404` یا `405` موفقیت آزمون نیست.
دیگر پاسخ‌های ناموفق HTTP یا پاکت پاسخ نامعتبر یا خالی، شکست آزمون محسوب
می‌شوند. آزمون sandbox کلید، مجوز یا تحویل پیام در محیط عملیاتی را ثابت نمی‌کند.

---

## کدام متد نسخه ۴ را انتخاب کنم

<div dir="rtl">

| اگر… | این متد |
|---|---|
| اعتبار و خطوط مجاز را می‌خواهید | [GetAccountInfo](examples/v4/get-account-info.ts) |
| متن یکسان به چند نفر، با پی‌گیری وضعیت می‌فرستید | [SendBulk](examples/v4/send-bulk.ts) |
| متن متفاوت برای هر گیرنده دارید | [SendMultiple](examples/v4/send-multiple.ts) |
| کد پیامکی ۴ تا ۸ رقمی بدون قالب اختصاصی می‌فرستید | [SendOtp](examples/v4/send-otp.ts) |
| کد را با تماس صوتی، از جمله به شماره ثابت، می‌فرستید | [SendVoiceOtp](examples/v4/send-voice-otp.ts) |
| قالب تأییدشده را برای یک نفر می‌فرستید | [SendTokenSingle](examples/v4/send-token-single.ts) |
| مقدارهای قالب با نقطه‌ویرگول جدا شده‌اند | [SendTokenSingleConcatParam](examples/v4/send-token-single-concat-param.ts) |
| یک قالب برای چند نفر با مقدارهای متفاوت می‌فرستید | [SendTokenMulti](examples/v4/send-token-multi.ts) |
| فهرست قالب‌ها و وضعیت تأییدشان را می‌خواهید | [GetToken](examples/v4/get-token.ts) |
| وضعیت تحویل را با شناسه پی‌گیری خودتان می‌خواهید | [StatusByUserTraceId](examples/v4/status-by-user-trace-id.ts) |

</div>

نسخه ۴ متدهای مدیریت دفترچه تلفن و کمپین هم دارد که در جدول زیر آمده‌اند.

---

## متدهای نسخه ۴

این ۲۶ نمونه مستقل در [examples/v4/](examples/v4/) بر اساس
[مشخصات نسخه ۴](https://github.com/Mojeshahr/sms-webservice-spec/tree/main/specs/v4)
نوشته شده‌اند. پیشوند نشانی عملیاتی در هر نمونه
`https://www.payam-resan.com/uapi/v4` است.
برای متدهای قالب، متغیر `PAYAM_RESAN_TEMPLATE_KEY` را با کلید قالب تأییدشده از
متد `GetToken` پر کنید. برای تغییر مخاطبان، مقدار `PAYAM_RESAN_GROUP_ID` شناسه
گروه موجود دفترچه تلفن و برای نهایی‌سازی یا گزارش کمپین، مقدار
متغیر `PAYAM_RESAN_CAMPAIGN_ID` شناسه کمپین است. این تنظیمات اختیاری در
فایل [.env.example](.env.example) آمده‌اند. پیش از اجرای عملیاتی، گیرندگان و
مقدارهای نمونه را متناسب با پروژه تغییر دهید؛ عملیات دفترچه تلفن اطلاعات حساب را
تغییر می‌دهند و عملیات ارسال، نهایی‌سازی و ثبت کمپین می‌توانند پیام بفرستند و اعتبار مصرف کنند.

<div dir="rtl">

| نمونه | روش HTTP و مسیر | کار |
|---|---|---|
| [get-account-info.ts](examples/v4/get-account-info.ts) | `POST /GetAccountInfo` | اعتبار و خطوط مجاز |
| [send.ts](examples/v4/send.ts) | `POST /Send` | یک متن به گیرندگان با شناسه پی‌گیری |
| [send-bulk.ts](examples/v4/send-bulk.ts) | `POST /SendBulk` | یک متن به چند گیرنده |
| [send-multiple.ts](examples/v4/send-multiple.ts) | `POST /SendMultiple` | متن متفاوت برای هر گیرنده |
| [send-otp.ts](examples/v4/send-otp.ts) | `POST /SendOtp` | کد پیامکی ۴ تا ۸ رقمی بدون قالب اختصاصی |
| [send-voice-otp.ts](examples/v4/send-voice-otp.ts) | `POST /SendVoiceOtp` | کد ۴ تا ۸ رقمی با تماس صوتی؛ شماره ثابت هم پذیرفته می‌شود |
| [send-token-multi.ts](examples/v4/send-token-multi.ts) | `POST /SendTokenMulti` | یک قالب تأییدشده برای چند گیرنده |
| [send-token-single.ts](examples/v4/send-token-single.ts) | `POST /SendTokenSingle` | قالب با پارامترهای جداگانه |
| [send-token-single-get.ts](examples/v4/send-token-single-get.ts) | `GET /SendTokenSingle` | همان، با پارامترهای نشانی |
| [send-token-single-concat-param.ts](examples/v4/send-token-single-concat-param.ts) | `POST /SendTokenSingleConcatParam` | قالب با پارامترهای جداشده با نقطه‌ویرگول |
| [send-token-single-concat-param-get.ts](examples/v4/send-token-single-concat-param-get.ts) | `GET /SendTokenSingleConcatParam` | همان، با پارامترهای نشانی |
| [get-token.ts](examples/v4/get-token.ts) | `POST /GetToken` | فهرست قالب‌ها و وضعیت تأیید؛ توکن ورود تولید نمی‌کند |
| [status-by-id.ts](examples/v4/status-by-id.ts) | `POST /StatusById` | وضعیت تحویل با شناسه پیام‌ها |
| [status-by-user-trace-id.ts](examples/v4/status-by-user-trace-id.ts) | `POST /StatusByUserTraceId` | وضعیت تحویل با شناسه‌های پی‌گیری شما |
| [get-inbox.ts](examples/v4/get-inbox.ts) | `POST /GetInbox` | پیام‌های خوانده‌نشده؛ پیام‌های برگشتی خوانده‌شده می‌شوند |
| [phonebook-groups.ts](examples/v4/phonebook-groups.ts) | `POST /phonebook/groups` | فهرست گروه‌های دفترچه تلفن |
| [phonebook-group.ts](examples/v4/phonebook-group.ts) | `POST /phonebook/group` | ساخت گروه |
| [phonebook-group-with-contacts.ts](examples/v4/phonebook-group-with-contacts.ts) | `POST /phonebook/group-with-contacts` | ساخت گروه همراه مخاطبان |
| [phonebook-contacts.ts](examples/v4/phonebook-contacts.ts) | `POST /phonebook/contacts` | افزودن یا ویرایش مخاطبان گروه |
| [phonebook-contacts-remove.ts](examples/v4/phonebook-contacts-remove.ts) | `POST /phonebook/contacts/remove` | حذف مخاطبان گروه |
| [campaign-draft.ts](examples/v4/campaign-draft.ts) | `POST /campaign/draft` | پیش‌نویس و برآورد هزینه بدون ارسال |
| [campaign-draft-finalize.ts](examples/v4/campaign-draft-finalize.ts) | `POST /campaign/draft/finalize` | نهایی‌سازی پیش‌نویس برای ارسال |
| [campaign-submit.ts](examples/v4/campaign-submit.ts) | `POST /campaign/submit` | ساخت و نهایی‌سازی کمپین در یک درخواست |
| [campaign-get.ts](examples/v4/campaign-get.ts) | `POST /campaign/get` | پیشرفت و هزینه کمپین |
| [campaign-search.ts](examples/v4/campaign-search.ts) | `POST /campaign/search` | جست‌وجوی صفحه‌به‌صفحه کمپین‌ها |
| [campaign-recipients.ts](examples/v4/campaign-recipients.ts) | `POST /campaign/recipients` | گیرندگان و وضعیت آن‌ها، صفحه‌به‌صفحه |

</div>

در نسخه ۴، هر دو متد `Send` و `SendBulk` از POST و اسکیمای درخواست
`SendBulkRequest` و پاسخ یکسان استفاده می‌کنند. هر دو چند گیرنده با شناسه
پی‌گیری جداگانه می‌پذیرند؛ مشخصات، جز مسیر متدها تفاوت رفتاری دیگری بیان نمی‌کند.
تفاوت GET و POST این دو متد در نسخه ۳ را به نسخه ۴ تعمیم ندهید.

مخاطبان دفترچه تلفن با `mobile` شناسایی می‌شوند. متد `phonebook/contacts`
اطلاعات شماره موجود را ویرایش یا شماره تازه را اضافه می‌کند؛ برای تغییر خود شماره،
مخاطب تازه را اضافه و شماره قدیمی را حذف کنید. پیش از حذف، موفقیت افزودن را
بررسی کنید. متد `phonebook/groups` فقط اطلاعات گروه و تعداد مخاطبان را برمی‌گرداند،
نه جزئیات مخاطبان؛ مشخصات، متدی برای دریافت فهرست مخاطبان ندارد.

**نام و نوع فیلدهای نسخه ۴ مهم است.** بدنه JSON در POST از `apiKey`،
`templateKey`، `destination`، فیلدهای `p1` تا `p10` یا `p` استفاده می‌کند؛ دو روش
ارسال با GET از `ApiKey`، `TemplateKey`، `Destination`، فیلدهای `P1` تا `P10` یا
`P` استفاده می‌کنند. برای نرفتن اطلاعات محرمانه در نشانی، POST را ترجیح بدهید.
پاسخ JSON را بخوانید و معتبر بودن پاکت را پیش از خواندن `success`، `errorCode`،
`error`، `moreInfo` و `result` بررسی کنید. دریافت HTTP `200` به‌تنهایی موفقیت
نیست؛ پاسخ HTTP `429` و دیگر خطاهای HTTP ممکن است این پاکت را نداشته باشند.
کد خطای API برابر `20` با نام `OtpApiLimitReached` یعنی سهمیه مجزای روزانه یا
شبانه OTP حساب تمام شده است؛ این خطا با محدودیت نرخ درخواست HTTP `429` تفاوت دارد.

شناسه پیام، پی‌گیری، گروه و کمپین را در تمام مسیر رشته نگه دارید؛ آرایه‌های
`ids` و `userTraceIds` در درخواست وضعیت هم رشته می‌گیرند. هرجا ورودی
`userTraceId` وجود دارد آن را بفرستید و پس از نتیجه نامعلوم، پیش از ارسال مجدد
با `StatusByUserTraceId` استعلام کنید. دو متد قالب تکی ورودی شناسه پی‌گیری ندارند؛
متد `SendTokenMulti` برای هر گیرنده آن را می‌پذیرد. مقدار `status` قالب:
`1` در انتظار، `2` تأییدشده، `3` ردشده و `4` رد قطعی است. فیلد فرستنده پیام
ورودی `from` است؛ نسخه ۳ از `Form` استفاده می‌کند. پیام‌های برگشتی را در کار
پس‌زمینه ذخیره کنید، چون `GetInbox` آن‌ها را خوانده‌شده می‌کند.

زمان‌های نسخه ۴ به وقت محلی تهران (`UTC+03:30`) و بدون `Z` یا offset هستند.
برای فیلدهای `date-time-local` از `YYYY-MM-DDTHH:mm:ss` با بخش اعشاری اختیاری
ثانیه استفاده کنید؛ قالب فیلد `time` پیام ورودی `yyyy-MM-dd HH:mm:ss` است.
مقدار `sendTime: null` در کمپین یعنی ارسال فوری. شکست نهایی‌سازی، پیش‌نویس را
نگه می‌دارد؛ شکست `campaign/submit` آن را حذف می‌کند. جست‌وجو و گیرندگان کمپین
از `page: 1` تا `totalPages` با فیلدهای `items` و `totalCount` صفحه‌بندی می‌شوند؛
اندازه صفحه را سرور تعیین می‌کند. دریافت گیرندگان را پس از `recipientsSeeded: true`
انجام دهید. وضعیت گیرنده کمپین جدول کد جداگانه‌ای از وضعیت تحویل پیام دارد.
مبلغ‌ها به ریال هستند؛ مقدار `reducedCredit` مبلغ کسرشده منهای مبلغ برگشتی است.
زمان `createdAt` کمپین، زمان ساخت است، نه زمان درخواستی `sendTime`.
خالی بودن `scheduledAt` پاسخ را به معنی ارسال فوری نگیرید؛ وضعیت کمپین را
بررسی کنید. پایان پردازش به معنی تحویل به همه گیرندگان نیست؛ وضعیت هر گیرنده را
ببینید. جست‌وجوی کمپین، کمپین‌های ساخته‌شده با API را فهرست می‌کند، نه لزوماً
همه کمپین‌های ساخته‌شده در پنل حساب.

---

## شروع سریع نسخه ۳

برای پروژه‌ای که از نسخه ۳ استفاده می‌کند، نمونه‌های
[examples/v3/](examples/v3/) را بردارید. پس از نصب ابزارهای توسعه و واردکردن
متغیرهای محیطی به روش بالا، کلید و اتصال را بررسی کنید:

```bash
npm run build
node dist/v3/account-info.js
```

متد `AccountInfo` پیامکی نمی‌فرستد و اعتباری مصرف نمی‌کند. اگر تنظیمات در
`.env` هستند، دستور `node --env-file=.env dist/v3/account-info.js` را اجرا کنید.

### محیط آزمایشی نسخه ۳

یک سرور آزمایشی هست که مثل سرور عملیاتی جواب می‌دهد ولی پیامکی نمی‌فرستد و
اعتباری مصرف نمی‌کند. کافی است `V3` در نشانی را با `V3SandBox` عوض کنید.
متد `TokenList` در آن محیط فهرستی ساختگی برمی‌گرداند؛ قالب‌های واقعی حساب را
از سرور عملیاتی بگیرید.

توجه کنید که سرور آزمایشی یک شبیه‌ساز است، نه آینه حساب شما: اعتبار، خطوط و
قالب‌های آن ساختگی‌اند و هر کلیدی را می‌پذیرد. پس موفق شدن روی آن
چیزی درباره معتبر بودن کلیدتان نمی‌گوید.

---

## کدام متد نسخه ۳ را انتخاب کنم

<div dir="rtl">

| اگر… | این متد |
|---|---|
| فقط می‌خواهید سریع یک پیامک بفرستید | `Send` |
| متن یکسان به چند نفر، با پی‌گیری وضعیت | `SendBulk` |
| متن متفاوت برای هر گیرنده | `SendMultiple` |
| رمز یک‌بارمصرف یا هر قالب تأییدشده | `SendTokenSingle` |
| ارسال قالب با مقادیر جداشده با نقطه‌ویرگول | `SendTokenSingleConcatParam` |
| یک قالب برای چند نفر با مقادیر متفاوت | `SendTokenMulti` |

</div>

برای ارسال عملیاتی `SendBulk` بهترین انتخاب است: کلید را از نشانی بیرون
می‌برد و برای هر گیرنده شناسه پی‌گیری اختصاصی می‌پذیرد.

---

## متدهای نسخه ۳

<div dir="rtl">

| نمونه | متد سرویس | کار |
|---|---|---|
| [account-info.ts](examples/v3/account-info.ts) | `AccountInfo` | اعتبار و خطوط فعال |
| [send.ts](examples/v3/send.ts) | `Send` | یک متن به یک یا چند شماره، با GET |
| [send-bulk.ts](examples/v3/send-bulk.ts) | `SendBulk` | یک متن به چند گیرنده، با شناسه پی‌گیری |
| [send-multiple.ts](examples/v3/send-multiple.ts) | `SendMultiple` | متن متفاوت برای هر گیرنده |
| [send-token-single.ts](examples/v3/send-token-single.ts) | `SendTokenSingle` | ارسال قالب به یک شماره |
| [send-token-single-get.ts](examples/v3/send-token-single-get.ts) | `SendTokenSingle` | همان، با GET |
| [send-token-single-concat-param.ts](examples/v3/send-token-single-concat-param.ts) | `SendTokenSingleConcatParam` | ارسال قالب با پارامترها در یک رشته |
| [send-token-single-concat-param-get.ts](examples/v3/send-token-single-concat-param-get.ts) | `SendTokenSingleConcatParam` | همان، با GET |
| [send-token-multi.ts](examples/v3/send-token-multi.ts) | `SendTokenMulti` | یک قالب، چند گیرنده |
| [token-list.ts](examples/v3/token-list.ts) | `TokenList` | فهرست قالب‌ها و وضعیت تأییدشان |
| [status-by-id.ts](examples/v3/status-by-id.ts) | `StatusById` | وضعیت با شناسه سامانه |
| [status-by-user-trace-id.ts](examples/v3/status-by-user-trace-id.ts) | `StatusByUserTraceId` | وضعیت با شناسه خودتان |
| [get-inbox.ts](examples/v3/get-inbox.ts) | `GetInbox` | پیامک‌های رسیده به خطوط شما |

</div>

هر نمونه کامل و مستقل است و جز خود Node وابستگی زمان اجرا ندارد. همین
فایل‌ها در [مستندات](https://docs.payam-resan.com) هم دیده می‌شوند.

در متد `SendTokenSingleConcatParam` به‌جای فیلدهای `p1` تا `p10`، مقدارهای قالب
به ترتیب جای‌گاه در یک رشته `p` با جداکننده `;` فرستاده می‌شوند. نمونه‌های این متد
برای قالب `postcode`، مقدار `BARCODE-AAA;شیراز` را برای جای‌گاه‌های `{1}` و `{2}` می‌فرستند.

---

## استفاده از نمونه‌ها در پروژه خودتان

فایل نسخه API موردنظر را در پروژه سمت سرور خودتان کپی کنید. همه نمونه‌های
نسخه ۳ و ۴ مستقل‌اند، از `fetch` خود Node استفاده می‌کنند و تایپ پاسخ را در
همان فایل تعریف می‌کنند. به ماژول مشترک یا بسته زمان اجرا نیازی ندارند.

اگر تایپ‌های پاسخ را در پروژه خودتان یک‌جا تعریف می‌کنید، برای هر نسخه پاکت
جدا داشته باشید؛ نام فیلدها و نوع شناسه‌ها در دو نسخه متفاوت است.

### تایپ پاسخ نسخه ۴

نسخه ۴ از فیلدهای `success`، `errorCode`، `error`، `moreInfo` و `result`
با حروف کوچک استفاده می‌کند. پس از بررسی موفقیت، union اجازه خواندن `result`
را می‌دهد:

```ts
type Envelope<T> =
  | { success: true; errorCode: null; error: null; moreInfo: string | null; result: T }
  | { success: false; errorCode: number; error: string; moreInfo: string | null; result: null };
```

[نمونه GetAccountInfo](examples/v4/get-account-info.ts) ابتدا پاکت را بررسی
می‌کند، خطاهای API را گزارش می‌دهد و پیش از خواندن اعتبار، نتیجه را بررسی می‌کند:

```ts
const response = (await answer.json()) as Envelope<AccountInfo>;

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

console.log(`اعتبار: ${response.result.credit} ریال`);
```

### تایپ پاسخ نسخه ۳

نسخه ۳ از `Success`، `ErrorCode`، `Error` و `Result` استفاده می‌کند. در این نسخه
هم باید پیش از خواندن نتیجه، موفق بودن پاسخ را بررسی کنید:

```ts
type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };
```

[نمونه AccountInfo](examples/v3/account-info.ts) این پاکت را به این شکل به کار می‌برد:

```ts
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
```

در هر پاکت، نتیجه پاسخ ناموفق `null` است. TypeScript تا پیش از محدود شدن نوع
پاسخ، خواندن مستقیم فیلدهای نتیجه را رد می‌کند. تبدیل نوع با `as` پاسخ JSON را
در زمان اجرا معتبر نمی‌کند؛ بررسی پاکت، موفقیت و نتیجه را مطابق نمونه‌ها نگه دارید.

هر دو نسخه، کلید API را پیش از درخواست شبکه می‌خوانند و بررسی می‌کنند.
نبودن کلید یک خطای تنظیمات است.

---

## چند نکته که موقع کار به آن می‌خورید

**شماره گیرنده صفر ابتدایی ندارد.** از `9121112222` یا با کد کشور از
`989121112222` استفاده کنید. متد `SendVoiceOtp` نسخه ۴ شماره ثابت هم می‌پذیرد.
نسخه ۳ در هر درخواست حداکثر ۹۹ گیرنده می‌پذیرد؛ این سقف را به نسخه ۴ تعمیم ندهید.

**پارامترهای نشانی را یک بار encode کنید.** خود `URLSearchParams` این کار را
انجام می‌دهد. اگر متن را از قبل encode کنید، پیامک با نویسه‌های `%D8` می‌رسد.

**هرجا ممکن است شناسه پی‌گیری خودتان را بفرستید.** نسخه ۴ از `userTraceId`
رشته‌ای و نسخه ۳ از `UserTraceId` عددی استفاده می‌کند. دو متد قالب تکی ورودی
شناسه پی‌گیری ندارند؛ در صورت نیاز از `SendTokenMulti` حتی برای یک گیرنده
استفاده کنید. پس از ارسال با نتیجه نامعلوم، پیش از ارسال مجدد با
`StatusByUserTraceId` استعلام کنید.

**گزارش تحویل را با کد وضعیت بررسی کنید.** شرط را روی `statusCode` نسخه ۴ یا
`StatusCode` نسخه ۳ بگذارید، نه روی متن وضعیت. کدهای `0`، `1`، `2`، `3`
و `10` یعنی پیام هنوز در راه است؛ چند دقیقه بعد دوباره استعلام کنید. در
`StatusByUserTraceId` کد `8` یعنی شناسه پی‌گیری ثبت نشده است.

**پیام‌های ورودی را در کار پس‌زمینه ذخیره کنید.** متد `GetInbox` نسخه ۴
پیام‌های برگشتی را خوانده‌شده می‌کند. نسخه ۳ کل صندوق فعلی را می‌خواند و
پیام‌های برگشتی را برای همیشه حذف می‌کند. این متدها را با هر بار نمایش صفحه
فراخوانی نکنید.

---

## امنیت کلید

کلید یک راز است. در مخزن کد، در جاوااسکریپت مرورگر و در بسته اپلیکیشن موبایل
نباید قرار بگیرد. جای آن متغیر محیطی است، همان‌طور که همه نمونه‌ها می‌خوانندش.

اگر برنامه شما در مرورگر اجرا می‌شود، این کد جای درستی نیست. مرورگر با سرور
خودتان حرف بزند و سرور شما این نمونه‌ها را اجرا کند.

---

## ساختار

<div dir="rtl">

| مسیر | چه چیزی دارد |
|---|---|
| `examples/v4/` | ۲۶ نمونه مستقل عملیات نسخه ۴ |
| `examples/v3/` | یک نمونه مستقل به‌ازای هر عملیات سرویس |
| `tsconfig.json` | تایپ‌چک سخت‌گیرانه، بدون خروجی |
| `tsconfig.build.json` | همان، ولی با خروجی در `dist/` |
| `.env.example` | نمونه متغیرهای محیطی |

</div>

پوشه‌های نسخه‌بندی‌شده نمونه‌های نسخه ۳ و ۴ را جدا نگه می‌دارند.

---

## مستندات و پشتیبانی

راهنمای کامل وب‌سرویس در [docs.payam-resan.com](https://docs.payam-resan.com)
است. توصیف ماشین‌خوان OpenAPI هم در
[sms-webservice-spec](https://github.com/Mojeshahr/sms-webservice-spec).

سؤال یا خطایی هست؟ [issue باز کنید](https://github.com/Mojeshahr/typescript-sms-webservice/issues)
یا با [پشتیبانی](https://payam-resan.com) تماس بگیرید.

## مجوز

منتشرشده با مجوز MIT. متن کامل در [`LICENSE`](LICENSE).

<br>
<div align="center">
  <sub>
    <img src=".github/assets/logo.svg" width="16" height="16" alt="" align="top">
    &nbsp;<b>پنل پیامکی پیام رسان - موج شهر</b>&nbsp;
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/mojeshahr-dark.svg">
      <img src=".github/assets/mojeshahr-light.svg" width="16" height="16" alt="" align="top">
    </picture>
  </sub>
  <br>
  <sub>
    <a href="https://payam-resan.com">payam-resan.com</a>
    &nbsp;·&nbsp;
    <a href="https://mojeshahr.ir">mojeshahr.ir</a>
  </sub>
</div>
