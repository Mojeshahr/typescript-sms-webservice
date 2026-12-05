# Working with this repository

You are looking at runnable TypeScript examples for the **Payam Resan** SMS web
service (`www.payam-resan.com`, APIs V3 and V4), an Iranian SMS provider. Someone is
probably asking you to add SMS to their project.

Copy the example that matches the method, adapt it, and keep the rules below.
They are not style preferences — each one is a bug that this service produces if
you ignore it.

## V4: start here

Recommend V4 for new integrations. Use [examples/v4/](examples/v4/) and start with
[get-account-info.ts](examples/v4/get-account-info.ts) after exporting
`PAYAM_RESAN_API_KEY`; it sends nothing. V4 uses the URL prefix
`https://www.payam-resan.com/uapi/v4`; phonebook and campaign paths are lowercase.
Each example is standalone, uses `fetch`, and has no runtime dependencies.

- POST JSON uses `apiKey`, `templateKey`, `destination`, `p1`–`p10` or `p`.
  The two GET template variants use `ApiKey`, `TemplateKey`, `Destination`,
  `P1`–`P10` or `P`. Prefer POST to keep secrets out of URLs.
- `Send` and `SendBulk` share the same POST request and response schemas.
  V3's GET distinction does not apply to V4.
- Validate the envelope before checking `success`. Its other fields are
  `errorCode`, `error`, `moreInfo` and `result`. The discriminated union narrows
  `result` after the success check. HTTP errors may lack the usual envelope.
- Keep message, tracking, group and campaign ids as strings, including the
  `ids` and `userTraceIds` arrays. Send `userTraceId` where supported and check
  `StatusByUserTraceId` after an uncertain outcome before resending.
  `SendTokenSingle` and `SendTokenSingleConcatParam` have no tracking-id input;
  use `SendTokenMulti` when a template send needs one.
- `SendOtp` and `SendVoiceOtp` send 4–8 digit codes without a dedicated template;
  voice also accepts landlines. `GetToken` lists templates. Template `status`
  values are `1` pending, `2` approved, `3` rejected and `4` permanently rejected.
  Set `PAYAM_RESAN_TEMPLATE_KEY` to an approved key.
- API error `20` is the account's daily/nightly OTP quota, separate from HTTP
  `429` request throttling. Do not apply V3's retry table or recipient limit to V4.
- Inbox sender is `from`. `GetInbox` marks returned messages read; persist them
  in a background job rather than fetching on page loads.
- Times are Tehran local time (`UTC+03:30`) without `Z` or an offset. Use
  `YYYY-MM-DDTHH:mm:ss` with optional fractional seconds; inbox `time` instead
  uses `yyyy-MM-dd HH:mm:ss`. Campaign `sendTime: null` means immediate sending.
- `campaign/draft` estimates cost without sending. Failed finalization keeps
  the draft; failed `campaign/submit` deletes it. A null response `scheduledAt`
  does not establish immediate sending; check the campaign status.
- Use `PAYAM_RESAN_CAMPAIGN_ID` for finalization/reports and
  `PAYAM_RESAN_GROUP_ID` for existing group changes. Contacts are matched by
  `mobile`; add a replacement number successfully before removing the old one.
  Group listing returns metadata and counts, not contact details.
- Campaign pages start at `page: 1` and end at `totalPages`, with `items` and
  `totalCount`. Request recipients only after `recipientsSeeded: true`.
  Campaign recipient statuses have a separate table from delivery statuses.
  Amounts are rials; `reducedCredit` is deducted credit minus refunded credit.

The numbered rules below describe V3 unless V4 is explicitly mentioned. The
method table and sandbox instructions cover both versions. Key secrecy,
environment configuration, standalone files and single query encoding apply
to both. Every request sends the `source-app: fsc-typescript` header.

## V3: start here

Use V3 when maintaining an existing V3 integration or when it is explicitly
requested. For a new integration, start with V4 above.

`examples/v3/account-info.ts` is the smallest call. It sends nothing, spends no
credit, and answers even on a zero balance, so run it first to prove the key and
the connection work before you debug anything else.

Every file is standalone: no shared module, no runtime dependency, `fetch` only.
Copying one file into the user's project is the intended way to use this repo.

## Rule 1: `Success`, never the HTTP status

All 13 V3 operations document `200`, `429` and `default` responses. HTTP `200`
alone does not prove success; validate the envelope before checking `Success`.
An HTTP error may not have the normal envelope.

```ts
if (!response.Success) { /* handle ErrorCode, do not continue */ }
```

The `Envelope<T>` type in every file is a discriminated union on `Success`, so
the compiler refuses to let you read `Result` before you check. Do not defeat it
with `!`, `as`, or optional chaining. If narrowing fails, the code is wrong.

`ErrorCode` is only meaningful when `Success` is `false`.

## Rule 2: the key never leaves the server

`PAYAM_RESAN_API_KEY` comes from the environment. Never write it into source,
never put it in browser JavaScript, never ship it in a mobile app bundle, and
never prefix it in a way that a bundler will inline (`NEXT_PUBLIC_`, `VITE_`,
`REACT_APP_`).

If the user's code runs in a browser or an app, this repository is the wrong
half of the design. The browser must call **their** backend, and their backend
runs this code. Say so rather than making it work.

Read the key *before* the network call. Read it inside the request and a missing
key surfaces as a connection failure, sending the user after a network problem
that does not exist.

## Rule 3: pick the right method

Choose the V4 example for new integrations; use the V3 example for existing V3
projects.

| The user wants | V4 (recommended for new integrations) | V3 |
|---|---|---|
| one text to many people | [SendBulk](examples/v4/send-bulk.ts) | [SendBulk](examples/v3/send-bulk.ts) |
| a different text per person | [SendMultiple](examples/v4/send-multiple.ts) | [SendMultiple](examples/v3/send-multiple.ts) |
| a template with semicolon parameters | [SendTokenSingleConcatParam](examples/v4/send-token-single-concat-param.ts) | [SendTokenSingleConcatParam](examples/v3/send-token-single-concat-param.ts) |
| a one-time SMS code without a dedicated template | [SendOtp](examples/v4/send-otp.ts) | Use an approved template with [SendTokenSingle](examples/v3/send-token-single.ts) |
| a one-time code by voice | [SendVoiceOtp](examples/v4/send-voice-otp.ts) | No standalone voice OTP method |
| an approved template to one person | [SendTokenSingle](examples/v4/send-token-single.ts) | [SendTokenSingle](examples/v3/send-token-single.ts) |
| a template to many people | [SendTokenMulti](examples/v4/send-token-multi.ts) | [SendTokenMulti](examples/v3/send-token-multi.ts) |
| templates and approval statuses | [GetToken](examples/v4/get-token.ts) | [TokenList](examples/v3/token-list.ts) |
| delivery status by your tracking id | [StatusByUserTraceId](examples/v4/status-by-user-trace-id.ts) | [StatusByUserTraceId](examples/v3/status-by-user-trace-id.ts) |
| balance and sender lines | [GetAccountInfo](examples/v4/get-account-info.ts) | [AccountInfo](examples/v3/account-info.ts) |

Two things to push back on:

**In V3, a one-time password goes through a template**, not free text. The spec calls
the template methods the usual route for OTP, and the template also fixes the
sender line, so `SendTokenSingle` takes no `Sender`. `TokenList`
(`token-list.ts`) lists the account's templates; `Status === 2` means approved
and sendable, `1` is awaiting review and `3` was rejected.

**In V3, prefer `SendBulk` over `Send`.** `Send` is a `GET`: the key ends up in the URL,
the web server access log and the `Referer` header. The same applies to
`send-token-single-get.ts`. They exist because the service has them, not because
they are a good idea.

## Rule 4: phone numbers have no leading zero

The service wants `9121112222` or `989121112222`. Users type `09121112222` or
`+989121112222`. Normalise before sending, or you get error `13`.

```ts
const digits = input.replace(/\D/g, '').replace(/^0+/, '').replace(/^98/, '');
```

Ninety-nine recipients per request is the ceiling. Check it before the call.

## Rule 5: always send a `UserTraceId`

Use the user's own database id. After a timeout or error `100`, resending blind
may send the message twice — `StatusByUserTraceId` is the only safe way to learn
whether it was registered. Status code `8` there means "not registered", so it
is safe to send again.

`SendTokenSingle` has no such input, so its `UserTraceId` comes back `null`.
`SendTokenSingleConcatParam` also has no tracking-id input. If the user needs
a trace id for a template send, use `SendTokenMulti` with a single recipient.
For free text, `SendBulk` accepts tracking ids; the GET `Send` method does not.

## Rule 6: know which errors are worth retrying

These never succeed on retry — fix the cause, and retrying only burns the rate
limit until the account hits error `20`:

`1`, `2`, `3`, `6`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `19`

`19` is an empty balance; `10` means the caller's IP is not on the account's
allowlist. Treat any unknown code the way you treat `100`: unclear outcome,
check with `StatusByUserTraceId` before resending.

## Rule 7: delivery status is a poll, not a callback

Status codes `0`, `1`, `2`, `3` and `10` mean still in flight — query again
later. Everything else is final. Branch on `StatusCode`, never on the `Status`
text, which is Persian prose meant for humans and can change.

## Rule 8: `GetInbox` consumes what it returns

Each `GetInbox` call retrieves the current entire inbox and permanently removes
the returned messages. A later call cannot retrieve them again. Never wire it
to a page or a request handler: every load consumes unread messages permanently.
It belongs in a scheduled job that writes straight to the user's own storage.

## Testing without spending credit

### V4

For new integrations, use the V4 sandbox. In a copy of the selected example,
replace `https://www.payam-resan.com/uapi/v4` with
`https://www.payam-resan.com/uapi/v4/sandbox`, retaining the method path.
No real message is sent and no credit is spent.

Start with [GetAccountInfo](examples/v4/get-account-info.ts), which calls
`POST https://www.payam-resan.com/uapi/v4/sandbox/GetAccountInfo` after that
replacement. Then test the method you need, such as
[SendBulk](examples/v4/send-bulk.ts), [SendOtp](examples/v4/send-otp.ts) or
[SendTokenSingle](examples/v4/send-token-single.ts).

`SendMultiple` is not supported in the V4 sandbox; HTTP `404` or `405` is not a
passing check. An unsuccessful HTTP response or invalid envelope is a failed
check. Sandbox success does not prove production key validity, permissions or
delivery.

### V3

Replace `V3` with `V3SandBox` in the URL. No message is sent and no credit is
spent. `TokenList` returns a simulated template list there; use production to
retrieve the account's real templates.

The sandbox is a simulator, not a mirror of the account: credit, sender lines
and templates are simulated, and **it accepts any key**. Success there proves
nothing about the user's real key.

## Where the authoritative answers are

- Method reference and error tables: <https://docs.payam-resan.com>
- Machine-readable OpenAPI: <https://github.com/Mojeshahr/sms-webservice-spec>

If the spec and these examples ever disagree, the spec wins — report it as a bug
rather than guessing.
