# Working with this repository

You are looking at runnable TypeScript examples for the **Payam Resan** SMS web
service (`api.sms-webservice.com`, API V3), an Iranian SMS provider. Someone is
probably asking you to add SMS to their project.

Copy the example that matches the method, adapt it, and keep the rules below.
They are not style preferences — each one is a bug that this service produces if
you ignore it.

## Start here

`examples/v3/account-info.ts` is the smallest call. It sends nothing, spends no
credit, and answers even on a zero balance, so run it first to prove the key and
the connection work before you debug anything else.

Every file is standalone: no shared module, no runtime dependency, `fetch` only.
Copying one file into the user's project is the intended way to use this repo.

## Rule 1: `Success`, never the HTTP status

The service answers `200` to everything, including a wrong key, an empty account
and a malformed body. `response.ok` is meaningless here.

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

| The user wants | Use | File |
|---|---|---|
| one text to many people | `SendBulk` | `send-bulk.ts` |
| a different text per person | `SendMultiple` | `send-multiple.ts` |
| a one-time password or code | `SendTokenSingle` | `send-token-single.ts` |
| a template to many people | `SendTokenMulti` | `send-token-multi.ts` |
| delivery status | `StatusByUserTraceId` | `status-by-user-trace-id.ts` |
| balance and sender lines | `AccountInfo` | `account-info.ts` |

Two things to push back on:

**A one-time password goes through a template**, not free text. The spec calls
the template methods the usual route for OTP, and the template also fixes the
sender line, so `SendTokenSingle` takes no `Sender`. `TokenList`
(`token-list.ts`) lists the account's templates; `Status === 2` means approved
and sendable, `1` is awaiting review and `3` was rejected.

**Prefer `SendBulk` over `Send`.** `Send` is a `GET`: the key ends up in the URL,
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

`SendTokenSingle` is the exception: it has no such input, so its `UserTraceId`
comes back `null`. If the user needs a trace id for an OTP, use
`SendTokenMulti` with a single recipient.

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

The service hands over each incoming message **once**. Never wire it to a page
or a request handler: every load consumes unread messages permanently. It
belongs in a scheduled job that writes straight to the user's own storage.

## Testing without spending credit

Replace `V3` with `V3SandBox` in the URL. No message is sent and no credit is
spent. `TokenList` is not implemented there.

The sandbox is a simulator, not a mirror of the account: credit is always
`1234567`, sender lines are invented, and **it accepts any key**. Success there
proves nothing about the user's real key.

## Where the authoritative answers are

- Method reference and error tables: <https://docs.payam-resan.com>
- Machine-readable OpenAPI: <https://github.com/Mojeshahr/sms-webservice-spec>

If the spec and these examples ever disagree, the spec wins — report it as a bug
rather than guessing.
