<div align="center">

<a href="https://payam-resan.com">
  <img src=".github/assets/logo.svg" width="64" height="64" alt="پیام رسان">
</a>

<h1>نمونه‌کدهای TypeScript وب‌سرویس پیام رسان</h1>

اتصال به وب‌سرویس <a href="https://payam-resan.com"><b>پنل پیامکی پیام رسان</b></a> با TypeScript<br>
یک فایل قابل اجرا به‌ازای هر متد سرویس، بدون هیچ وابستگی زمان اجرا

[![API](https://img.shields.io/badge/API-V3-0a7cbd)](https://payam-resan.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.json)
[![Node](https://img.shields.io/badge/Node-22%2B-339933)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-6e7781)](LICENSE)

<b>فارسی</b> · <a href="README.en.md">English</a>

</div>

<sub>دنبال زبان دیگری هستید؟ همین نمونه‌ها برای زبان‌های دیگر هم در
[github.com/Mojeshahr](https://github.com/Mojeshahr) هست.</sub>

---

## شروع سریع

```bash
git clone https://github.com/Mojeshahr/typescript-sms-webservice.git
cd typescript-sms-webservice
npm install

export PAYAM_RESAN_API_KEY='123456-XXXXXXXXXXXXXXX'
export PAYAM_RESAN_SENDER='30004040'

npm run build
node dist/v3/account-info.js
```

با `account-info` شروع کنید: چیزی ارسال نمی‌کند، اعتباری مصرف نمی‌کند، و اگر
جواب داد یعنی کلید و اتصال هر دو سالم‌اند.

وابستگی زمان اجرا صفر است. تابع `fetch` از Node 18 در خود Node هست و
نمونه‌ها به همان تکیه می‌کنند. `npm install` فقط کامپایلر و تایپ‌های Node را
می‌آورد، و هر دو `devDependencies`اند؛ کدی که در محیط عملیاتی اجرا می‌شود به
هیچ‌کدام نیاز ندارد.

## اجرا بدون کامپایل

اگر Node شما با پشتیبانی TypeScript ساخته شده باشد، می‌توانید فایل `.ts` را
مستقیم اجرا کنید:

```bash
node --experimental-strip-types examples/v3/account-info.ts
```

این روی همه بیلدها نیست. بعضی توزیع‌ها Node را بدون این قابلیت می‌سازند و
خطای `ERR_NO_TYPESCRIPT` می‌گیرید. با یک دستور معلوم می‌شود:

```bash
node -p "process.features.typescript"
```

اگر `false` بود، همان مسیر `npm run build` را بردارید.

## چیزی که تایپ‌ها اینجا انجام می‌دهند

سرویس به همه‌چیز `200` می‌دهد، حتی به کلید غلط. تنها نشانه معتبر فیلد `Success`
است، و بزرگ‌ترین اشتباه در کار با این سرویس نخواندن آن است. پاکت پاسخ اینجا طوری
تایپ شده که کامپایلر این اشتباه را نگیرد و رد نکند:

```ts
type Envelope<T> =
  | { Success: true;  ErrorCode: null;   Error: null;   Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };
```

چون `Success` تمایزدهنده این union است، پس از بررسی‌اش تایپ‌اسکریپت خودش
می‌داند `Result` دیگر `null` نیست:

```ts
const response = (await answer.json()) as Envelope<AccountInfo>;

if (!response.Success) {
  console.error(`ناموفق. کد ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

console.log(`اعتبار: ${response.Result.Credit}`);
```

اگر آن `if` را بردارید، کد کامپایل نمی‌شود:

```
error TS18047: 'response.Result' is possibly 'null'.
```

یعنی قاعده‌ای که در زبان‌های دیگر فقط یک توصیه در README است، اینجا از دست
کامپایلر رد نمی‌شود. هر نمونه تایپ پاسخ خودش را بالای فایل دارد، پس با خواندن
همان چند خط می‌دانید آن متد دقیقاً چه برمی‌گرداند.

کلید هم پیش از رفتن روی شبکه خوانده و بررسی می‌شود. اگر داخل بلوک درخواست
بخوانیدش، نبودن کلید به‌شکل خطای اتصال گزارش می‌شود و دنبال مشکل شبکه
می‌گردید.

## پیش از ارسال واقعی

یک سرور آزمایشی هست که مثل سرور عملیاتی جواب می‌دهد ولی پیامکی نمی‌فرستد و
اعتباری مصرف نمی‌کند. کافی است `V3` در نشانی را با `V3SandBox` عوض کنید. تنها
استثنا `TokenList` است که روی آن سرور پیاده نشده.

توجه کنید که سرور آزمایشی یک شبیه‌ساز است، نه آینه حساب شما: اعتبارش همیشه
`1234567` است، خطوطش ساختگی‌اند، و هر کلیدی را می‌پذیرد. پس موفق شدن روی آن
چیزی درباره معتبر بودن کلیدتان نمی‌گوید.

## متدها

<div dir="rtl">

| نمونه | متد | کار |
|---|---|---|
| [account-info.ts](examples/v3/account-info.ts) | `AccountInfo` | اعتبار و خطوط فعال |
| [send.ts](examples/v3/send.ts) | `Send` | ارسال ساده با `GET` |
| [send-bulk.ts](examples/v3/send-bulk.ts) | `SendBulk` | یک متن به چند گیرنده، با شناسه پی‌گیری |
| [send-multiple.ts](examples/v3/send-multiple.ts) | `SendMultiple` | متن جدا برای هر گیرنده |
| [token-list.ts](examples/v3/token-list.ts) | `TokenList` | فهرست قالب‌ها |
| [send-token-single.ts](examples/v3/send-token-single.ts) | `SendTokenSingle` | ارسال قالب به یک شماره |
| [send-token-single-get.ts](examples/v3/send-token-single-get.ts) | `SendTokenSingle` | همان، با `GET` |
| [send-token-single-concat-param.ts](examples/v3/send-token-single-concat-param.ts) | `SendTokenSingleConcatParam` | مقادیر قالب در رشته `p` با جداکننده نقطه‌ویرگول |
| [send-token-single-concat-param-get.ts](examples/v3/send-token-single-concat-param-get.ts) | `SendTokenSingleConcatParam` | همان، با `GET` |
| [send-token-multi.ts](examples/v3/send-token-multi.ts) | `SendTokenMulti` | یک قالب، چند گیرنده |
| [status-by-id.ts](examples/v3/status-by-id.ts) | `StatusById` | وضعیت با شناسه سامانه |
| [status-by-user-trace-id.ts](examples/v3/status-by-user-trace-id.ts) | `StatusByUserTraceId` | وضعیت با شناسه خودتان |
| [get-inbox.ts](examples/v3/get-inbox.ts) | `GetInbox` | پیامک‌های رسیده |

</div>

## استفاده در پروژه خودتان

نمونه‌ها عمداً به هیچ چیز این مخزن وابسته نیستند و ماژول مشترکی ندارند، پس
کپی‌کردن فایل داخل پروژه شما کافی است. تایپ `Envelope` هم همان‌جا تعریف شده و
از جایی import نمی‌شود.

اگر همه متدها را به کار می‌برید، طبیعی است که `Envelope` را یک بار در پروژه
خودتان تعریف کنید و از نمونه‌ها فقط بدنه درخواست را بردارید. اینجا در هر فایل
تکرار شده چون هر فایل باید تنها خوانده شود.

## امنیت کلید

کلید یک راز است. در مخزن کد، در جاوااسکریپت مرورگر و در بسته اپلیکیشن موبایل
نباید قرار بگیرد. جای آن متغیر محیطی است، همان‌طور که همه نمونه‌ها می‌خوانندش.

اگر برنامه شما در مرورگر اجرا می‌شود، این کد جای درستی نیست. مرورگر با سرور
خودتان حرف بزند و سرور شما این نمونه‌ها را اجرا کند.

## چند چیز که موقع کار به آن می‌خورید

**شماره گیرنده صفر ابتدایی ندارد.** یعنی `9121112222` یا با کد کشور
`989121112222`. شماره‌ای که با `9` یا `989` شروع نشود کد خطای `13` می‌گیرد.

**متن را خودتان encode نکنید.** `URLSearchParams` دقیقاً یک بار این کار را
می‌کند. اگر پیش از آن `encodeURIComponent` بزنید، پیامک با نویسه‌های `%D8` به
گوشی می‌رسد.

**در `SendTokenSingle` فیلد `UserTraceId` همیشه `null` است**، چون آن متد چنین
ورودی‌ای ندارد. تایپش هم در همان فایل `null` نوشته شده. اگر شناسه پی‌گیری
لازم دارید، `SendTokenMulti` را حتی برای یک گیرنده هم می‌شود به کار برد.

**در `StatusById` شرط را روی `StatusCode` بگذارید، نه روی متن `Status`.** متن
برای خواندن آدم است و ممکن است عوض شود.

## ساختار

<div dir="rtl">

| مسیر | چه چیزی دارد |
|---|---|
| `examples/v3/` | یک نمونه مستقل به‌ازای هر عملیات سرویس |
| `tsconfig.json` | تایپ‌چک سخت‌گیرانه، بدون خروجی |
| `tsconfig.build.json` | همان، ولی با خروجی در `dist/` |
| `.env.example` | نمونه متغیرهای محیطی |

</div>

عدد `v3` در مسیر عمدی است. نسخه تازه سرویس یعنی پوشه `examples/v<n>/` تازه، و
پوشه موجود دست‌نخورده می‌ماند.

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
