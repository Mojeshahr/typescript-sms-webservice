<div align="center">

<a href="https://payam-resan.com">
  <img src=".github/assets/logo.svg" width="64" height="64" alt="Payam Resan">
</a>

<h1>TypeScript examples for the Payam Resan SMS web service</h1>

Talk to the <a href="https://payam-resan.com"><b>Payam Resan SMS panel</b></a> from TypeScript<br>
One runnable file per API method, with no runtime dependencies

[![API](https://img.shields.io/badge/API-V3%20%26%20V4-0a7cbd)](https://payam-resan.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.json)
[![Node](https://img.shields.io/badge/Node-22%2B-339933)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-6e7781)](LICENSE)

<a href="README.md">فارسی</a> · <b>English</b>

</div>

<sub>Looking for another language? The same examples exist for the others at
[github.com/Mojeshahr](https://github.com/Mojeshahr).</sub>

---

## Quick start (V4)

Use V4 for new integrations. V3 examples remain available for existing projects.

```bash
git clone https://github.com/Mojeshahr/typescript-sms-webservice.git
cd typescript-sms-webservice
npm install

export PAYAM_RESAN_API_KEY='123456-XXXXXXXXXXXXXXX'
export PAYAM_RESAN_SENDER='30004040'

npm run build
node dist/v4/get-account-info.js
```

Start with `get-account-info`. It sends nothing, costs nothing, and a reply means
both your key and your connection are fine.

There are no runtime dependencies. `fetch` has been part of Node since version
18 and the examples rely on that alone. `npm install` brings in the compiler and
the Node types, both `devDependencies`; the code that runs in production needs
neither.

The examples read environment variables; they do not load `.env` automatically.
If you copy [.env.example](.env.example) to `.env`, load it with Node's
`--env-file` option, for example:

```bash
node --env-file=.env dist/v4/get-account-info.js
```

Every V3 and V4 example sends the optional `source-app: fsc-typescript` header
to identify the calling application in API request logs. Authentication still
uses the API key in the request body or query.

### Running without compiling

If your Node build was compiled with TypeScript support, run the `.ts` file
directly:

```bash
node --experimental-strip-types examples/v4/get-account-info.ts
```

Not every build has it. Some distributions ship Node without it and you get
`ERR_NO_TYPESCRIPT`. One command tells you:

```bash
node -p "process.features.typescript"
```

If that prints `false` or `undefined`, use `npm run build` instead.

### V4 checks without production sends

Copy the selected V4 example and replace the URL prefix
`https://www.payam-resan.com/uapi/v4` with
`https://www.payam-resan.com/uapi/v4/sandbox`, keeping the method path after it.
Export the variables required by that example, then compile and run the copy
with Node, or run its TypeScript source as described above.

The sandbox sends no real messages and spends no credit. `SendMultiple` is not
supported there; HTTP `404` or `405` is not a passing test. Other unsuccessful
HTTP responses or missing/invalid response envelopes are failures. Sandbox
checks do not verify the production key, permissions or delivery.

---

## Which V4 method do I want

| If you want to… | Use |
|---|---|
| check your balance and allowed sender lines | [GetAccountInfo](examples/v4/get-account-info.ts) |
| send the same text to several people and track each one | [SendBulk](examples/v4/send-bulk.ts) |
| send a different text to each recipient | [SendMultiple](examples/v4/send-multiple.ts) |
| send a 4–8 digit SMS code without a dedicated template | [SendOtp](examples/v4/send-otp.ts) |
| send a code by voice, including to a landline | [SendVoiceOtp](examples/v4/send-voice-otp.ts) |
| send an approved template to one person | [SendTokenSingle](examples/v4/send-token-single.ts) |
| send a template with semicolon-separated values | [SendTokenSingleConcatParam](examples/v4/send-token-single-concat-param.ts) |
| send one template to several people with different values | [SendTokenMulti](examples/v4/send-token-multi.ts) |
| list templates and their approval statuses | [GetToken](examples/v4/get-token.ts) |
| check delivery by your own tracking id | [StatusByUserTraceId](examples/v4/status-by-user-trace-id.ts) |

V4 also includes phonebook management and campaign operations, listed below.

---

## The V4 methods

The 26 standalone examples in [examples/v4/](examples/v4/) follow the
[V4 specification](https://github.com/Mojeshahr/sms-webservice-spec/tree/main/specs/v4).
Each example uses the production URL prefix `https://www.payam-resan.com/uapi/v4`.
For template operations, set `PAYAM_RESAN_TEMPLATE_KEY` to an approved template key
from `GetToken`. Set `PAYAM_RESAN_GROUP_ID` to an existing phonebook group id for
contact changes, and `PAYAM_RESAN_CAMPAIGN_ID` to a campaign id for finalization or
reports. These optional settings are listed in [.env.example](.env.example).
Adapt each example's sample recipients and values before running it in production;
phonebook operations change account data, and send/finalize/submit operations can
send messages and spend credit.

| Example | HTTP and path | What it does |
|---|---|---|
| [get-account-info.ts](examples/v4/get-account-info.ts) | `POST /GetAccountInfo` | Balance and allowed sender lines |
| [send.ts](examples/v4/send.ts) | `POST /Send` | One text to recipients with tracking ids |
| [send-bulk.ts](examples/v4/send-bulk.ts) | `POST /SendBulk` | One text to many recipients |
| [send-multiple.ts](examples/v4/send-multiple.ts) | `POST /SendMultiple` | A different text per recipient |
| [send-otp.ts](examples/v4/send-otp.ts) | `POST /SendOtp` | A 4–8 digit SMS code without a dedicated template |
| [send-voice-otp.ts](examples/v4/send-voice-otp.ts) | `POST /SendVoiceOtp` | A 4–8 digit code by voice; also accepts landlines |
| [send-token-multi.ts](examples/v4/send-token-multi.ts) | `POST /SendTokenMulti` | One approved template to several recipients |
| [send-token-single.ts](examples/v4/send-token-single.ts) | `POST /SendTokenSingle` | A template with individual parameters |
| [send-token-single-get.ts](examples/v4/send-token-single-get.ts) | `GET /SendTokenSingle` | The same, with query parameters |
| [send-token-single-concat-param.ts](examples/v4/send-token-single-concat-param.ts) | `POST /SendTokenSingleConcatParam` | A template with semicolon-separated parameters |
| [send-token-single-concat-param-get.ts](examples/v4/send-token-single-concat-param-get.ts) | `GET /SendTokenSingleConcatParam` | The same, with query parameters |
| [get-token.ts](examples/v4/get-token.ts) | `POST /GetToken` | Templates and approval statuses; does not generate a login token |
| [status-by-id.ts](examples/v4/status-by-id.ts) | `POST /StatusById` | Delivery status by message ids |
| [status-by-user-trace-id.ts](examples/v4/status-by-user-trace-id.ts) | `POST /StatusByUserTraceId` | Delivery status by your tracking ids |
| [get-inbox.ts](examples/v4/get-inbox.ts) | `POST /GetInbox` | Unread messages; returned messages are marked read |
| [phonebook-groups.ts](examples/v4/phonebook-groups.ts) | `POST /phonebook/groups` | List phonebook groups |
| [phonebook-group.ts](examples/v4/phonebook-group.ts) | `POST /phonebook/group` | Create a group |
| [phonebook-group-with-contacts.ts](examples/v4/phonebook-group-with-contacts.ts) | `POST /phonebook/group-with-contacts` | Create a group with contacts |
| [phonebook-contacts.ts](examples/v4/phonebook-contacts.ts) | `POST /phonebook/contacts` | Add or update group contacts |
| [phonebook-contacts-remove.ts](examples/v4/phonebook-contacts-remove.ts) | `POST /phonebook/contacts/remove` | Remove group contacts |
| [campaign-draft.ts](examples/v4/campaign-draft.ts) | `POST /campaign/draft` | Create a draft and cost estimate without sending |
| [campaign-draft-finalize.ts](examples/v4/campaign-draft-finalize.ts) | `POST /campaign/draft/finalize` | Finalize a draft for sending |
| [campaign-submit.ts](examples/v4/campaign-submit.ts) | `POST /campaign/submit` | Create and finalize a campaign in one request |
| [campaign-get.ts](examples/v4/campaign-get.ts) | `POST /campaign/get` | Campaign progress and costs |
| [campaign-search.ts](examples/v4/campaign-search.ts) | `POST /campaign/search` | Search campaigns, one page at a time |
| [campaign-recipients.ts](examples/v4/campaign-recipients.ts) | `POST /campaign/recipients` | Campaign recipients and their statuses, one page at a time |

In V4, `Send` and `SendBulk` both use POST and the same `SendBulkRequest` and
response schemas. Both accept multiple recipients with individual tracking ids;
the spec documents no behavioral difference beyond their endpoint paths.
Do not apply V3's GET-versus-POST distinction to V4.

Phonebook contacts are matched by `mobile`. `phonebook/contacts` updates an
existing number's details or adds a new number; replacing the number itself
requires adding the new contact and removing the old one. Check that the addition
succeeded before removing the old contact. `phonebook/groups` returns group
metadata and counts, not contact details; the spec has no contact-list endpoint.

**V4 field names and types matter.** POST JSON uses `apiKey`, `templateKey`,
`destination`, `p1`–`p10` or `p`; the two GET variants use `ApiKey`, `TemplateKey`,
`Destination`, `P1`–`P10` or `P`. Prefer POST to keep secrets out of URLs.
Parse JSON and validate its envelope before reading `success`, `errorCode`,
`error`, `moreInfo` and `result`. HTTP `200` alone does not mean success;
HTTP `429` and other HTTP errors may lack that envelope. API error `20`
(`OtpApiLimitReached`) means the account's separate daily/nightly OTP quota is
exhausted; it is different from HTTP `429` request throttling.

Keep message, tracking, group and campaign ids as strings throughout, including
the `ids` and `userTraceIds` arrays in status requests. Use `userTraceId` where
supported and check `StatusByUserTraceId` after an uncertain outcome before
resending. The two single-template methods have no tracking-id input;
`SendTokenMulti` accepts one for each recipient. Template `status` values are
`1` pending, `2` approved, `3` rejected and `4` permanently rejected. The inbox
sender field is `from` (V3 uses `Form`); persist returned messages in a background
job because `GetInbox` marks them read.

V4 timestamps are Tehran local time (`UTC+03:30`) without `Z` or an offset.
Use `YYYY-MM-DDTHH:mm:ss` with optional fractional seconds for `date-time-local`
fields; inbox `time` uses `yyyy-MM-dd HH:mm:ss`. Campaign `sendTime: null` means
send immediately. A failed draft finalization retains the draft; a failed
`campaign/submit` deletes it. Campaign search and recipients use `page: 1`
through `totalPages`, returning `items` and `totalCount`; the server sets page
size. Wait for `recipientsSeeded: true` before requesting recipients. Campaign
recipient statuses have their own code table, separate from delivery statuses.
Amounts are in rials; `reducedCredit` is deducted credit minus refunded credit.
Campaign `createdAt` is the creation time, not the requested `sendTime`.
Do not infer immediate sending from a missing response `scheduledAt`; check the
campaign status. Completed processing does not mean every recipient received
the message; inspect recipient statuses. Campaign search lists API-created
campaigns, not necessarily all campaigns created in the account panel.

---

## Quick start (V3)

For an existing V3 integration, use [examples/v3/](examples/v3/).
After installing the development tools and exporting the environment variables
as shown above, check your key and connection:

```bash
npm run build
node dist/v3/account-info.js
```

`AccountInfo` sends no message and spends no credit. If your settings are in
`.env`, run `node --env-file=.env dist/v3/account-info.js` instead.

### V3 sandbox

A sandbox server answers like the production one but sends no message and spends
no credit. Replace `V3` in the URL with `V3SandBox`. `TokenList` returns a
simulated template list there; use production to retrieve your real templates.

Treat the sandbox as a simulator, not a mirror of your account. Its credit,
sender lines and templates are simulated, and it accepts any key. Success
there says nothing about whether your key is valid.

---

## Which V3 method do I want

| If you want to… | Use |
|---|---|
| just send one message, quickly | `Send` |
| send the same text to several people and track each one | `SendBulk` |
| send a different text to each recipient | `SendMultiple` |
| send a one-time password or any approved template | `SendTokenSingle` |
| send a template with semicolon-separated values | `SendTokenSingleConcatParam` |
| send one template to several people with different values | `SendTokenMulti` |

For production sending, `SendBulk` is the best choice: it keeps the API key out
of the URL and accepts your own tracking id for every recipient.

---

## The V3 methods

| Example | Service method | What it does |
|---|---|---|
| [account-info.ts](examples/v3/account-info.ts) | `AccountInfo` | Balance and active sender lines |
| [send.ts](examples/v3/send.ts) | `Send` | One text to one or more numbers, over GET |
| [send-bulk.ts](examples/v3/send-bulk.ts) | `SendBulk` | One text to many recipients, with tracking ids |
| [send-multiple.ts](examples/v3/send-multiple.ts) | `SendMultiple` | A different text per recipient |
| [send-token-single.ts](examples/v3/send-token-single.ts) | `SendTokenSingle` | Send a template to one number |
| [send-token-single-get.ts](examples/v3/send-token-single-get.ts) | `SendTokenSingle` | The same, over GET |
| [send-token-single-concat-param.ts](examples/v3/send-token-single-concat-param.ts) | `SendTokenSingleConcatParam` | Send a template with its parameters in one string |
| [send-token-single-concat-param-get.ts](examples/v3/send-token-single-concat-param-get.ts) | `SendTokenSingleConcatParam` | The same, over GET |
| [send-token-multi.ts](examples/v3/send-token-multi.ts) | `SendTokenMulti` | One template, many recipients |
| [token-list.ts](examples/v3/token-list.ts) | `TokenList` | Your templates and their approval status |
| [status-by-id.ts](examples/v3/status-by-id.ts) | `StatusById` | Delivery status by the service's id |
| [status-by-user-trace-id.ts](examples/v3/status-by-user-trace-id.ts) | `StatusByUserTraceId` | Delivery status by your own id |
| [get-inbox.ts](examples/v3/get-inbox.ts) | `GetInbox` | Messages people sent to your lines |

`SendTokenSingleConcatParam` sends the template values in one `p` string,
separated by `;` in placeholder order, instead of individual `p1` to `p10`
fields. The examples use `BARCODE-AAA;شیراز` for placeholders `{1}` and `{2}`
of the `postcode` template.

---

## Using the examples in your own project

Copy the file for your chosen API version into your server project. Every V3
and V4 example is standalone, uses Node's built-in `fetch`, and declares its
own response types. No shared module or runtime package is needed.

If you consolidate response types in your own project, keep a separate envelope
for each API version: their field names and id types differ.

### V4 response types

V4 uses lowercase `success`, `errorCode`, `error`, `moreInfo` and `result`.
The union makes `result` available after the success check:

```ts
type Envelope<T> =
  | { success: true; errorCode: null; error: null; moreInfo: string | null; result: T }
  | { success: false; errorCode: number; error: string; moreInfo: string | null; result: null };
```

The [GetAccountInfo example](examples/v4/get-account-info.ts) validates the
envelope, reports API errors and checks the result before reading the balance:

```ts
const response = (await answer.json()) as Envelope<AccountInfo>;

if (
  !response || typeof response !== 'object' || typeof response.success !== 'boolean'
  || !('errorCode' in response) || !('error' in response)
  || !('moreInfo' in response) || !('result' in response)
) {
  console.error('Invalid web service response.');
  process.exit(1);
}

// HTTP 200 alone does not prove success; HTTP errors may lack the envelope.
if (!response.success) {
  if (response.moreInfo) {
    console.error(`Details: ${response.moreInfo}`);
  }
  console.error(`Failed. Code ${response.errorCode}: ${response.error}`);
  process.exit(1);
}

if (!response.result || typeof response.result !== 'object' || Array.isArray(response.result)) {
  console.error('Invalid web service response.');
  process.exit(1);
}

console.log(`Credit: ${response.result.credit} rials`);
```

### V3 response types

V3 uses `Success`, `ErrorCode`, `Error` and `Result`, with the same requirement
to check success before reading the result:

```ts
type Envelope<T> =
  | { Success: true; ErrorCode: null; Error: null; Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };
```

[AccountInfo](examples/v3/account-info.ts) uses that envelope as follows:

```ts
const response = (await answer.json()) as Envelope<AccountInfo>;

if (!response || typeof response.Success !== 'boolean') {
  console.error('Invalid web service response.');
  process.exit(1);
}

if (!response.Success) {
  console.error(`Failed. Code ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

console.log(`Credit: ${response.Result.Credit}`);
```

Each envelope marks a failed result as `null`. TypeScript rejects direct field
access until the response is narrowed. Type assertions do not validate JSON at
runtime; keep the envelope, success and result checks shown in the examples.

Both versions read and check the API key before making the network request.
A missing key is a configuration error.

---

## Things that will save you time

**Recipient numbers carry no leading zero.** Use `9121112222`, or
`989121112222` with the country code. V4 `SendVoiceOtp` also accepts landlines.
V3 accepts up to 99 recipients per request; do not apply that limit to V4.

**Encode query values once.** `URLSearchParams` already encodes them.
Encoding the text beforehand makes the message arrive full of `%D8` sequences.

**Use your own tracking id where supported.** V4 uses a string `userTraceId`;
V3 uses a numeric `UserTraceId`. The two single-template methods accept no
tracking-id input; use `SendTokenMulti` even for one recipient when you need one.
After an uncertain send, query `StatusByUserTraceId` before resending.

**Poll delivery status by its code.** Use V4's `statusCode` or V3's
`StatusCode`, rather than the human-readable status text. Codes `0`, `1`,
`2`, `3` and `10` mean still in flight; query again after a few minutes.
In `StatusByUserTraceId`, code `8` means the tracking id was not registered.

**Persist inbox messages in a background job.** V4 `GetInbox` marks returned
messages read. V3 retrieves the entire current inbox and permanently removes
the messages it returns. Avoid calling either method on every page load.

---

## Keeping the key secret

The key is a secret. It does not belong in a source repository, in browser
JavaScript, or inside a mobile app bundle. It belongs in an environment
variable, which is where every example reads it from.

If your application runs in a browser, this is not the right code for it. Have
the browser talk to your own server, and have your server run these examples.

---

## Layout

| Path | What it holds |
|---|---|
| `examples/v4/` | 26 self-contained V4 operation examples |
| `examples/v3/` | One self-contained example per service operation |
| `tsconfig.json` | Strict type-check, no emit |
| `tsconfig.build.json` | The same, but emitting to `dist/` |
| `.env.example` | The environment variables the examples read |

Versioned directories keep V3 and V4 examples separate.

---

## Documentation and support

The full guide to the web service is at
[docs.payam-resan.com](https://docs.payam-resan.com), and the machine-readable
OpenAPI description is in
[sms-webservice-spec](https://github.com/Mojeshahr/sms-webservice-spec).

Question or bug? [Open an issue](https://github.com/Mojeshahr/typescript-sms-webservice/issues)
or contact [support](https://payam-resan.com).

## License

Released under the MIT license. Full text in [`LICENSE`](LICENSE).

<br>
<div align="center">
  <sub>
    <img src=".github/assets/logo.svg" width="16" height="16" alt="" align="top">
    &nbsp;<b>Payam Resan SMS Panel - Moje Shahr</b>&nbsp;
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
