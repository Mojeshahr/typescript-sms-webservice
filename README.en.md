<div align="center">

<a href="https://payam-resan.com">
  <img src=".github/assets/logo.svg" width="64" height="64" alt="Payam Resan">
</a>

<h1>TypeScript examples for the Payam Resan SMS web service</h1>

Talk to the <a href="https://payam-resan.com"><b>Payam Resan SMS panel</b></a> from TypeScript<br>
One runnable file per API method, with no runtime dependencies

[![API](https://img.shields.io/badge/API-V3-0a7cbd)](https://payam-resan.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.json)
[![Node](https://img.shields.io/badge/Node-22%2B-339933)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-6e7781)](LICENSE)

<a href="README.md">فارسی</a> · <b>English</b>

</div>

<sub>Looking for another language? The same examples exist for the others at
[github.com/Mojeshahr](https://github.com/Mojeshahr).</sub>

---

## Quick start

```bash
git clone https://github.com/Mojeshahr/typescript-sms-webservice.git
cd typescript-sms-webservice
npm install

export PAYAM_RESAN_API_KEY='123456-XXXXXXXXXXXXXXX'
export PAYAM_RESAN_SENDER='30004040'

npm run build
node dist/v3/account-info.js
```

Start with `account-info`. It sends nothing, costs nothing, and a reply means
both your key and your connection are fine.

There are no runtime dependencies. `fetch` has been part of Node since version
18 and the examples rely on that alone. `npm install` brings in the compiler and
the Node types, both `devDependencies`; the code that runs in production needs
neither.

## Running without compiling

If your Node build was compiled with TypeScript support, run the `.ts` file
directly:

```bash
node --experimental-strip-types examples/v3/account-info.ts
```

Not every build has it. Some distributions ship Node without it and you get
`ERR_NO_TYPESCRIPT`. One command tells you:

```bash
node -p "process.features.typescript"
```

If that prints `false`, use `npm run build` instead.

## What the types do here

The service answers `200` to everything, including a wrong key. The only real
signal is the `Success` field, and the most common mistake against this service
is not reading it. The response envelope is typed so the compiler will not let
that mistake through:

```ts
type Envelope<T> =
  | { Success: true;  ErrorCode: null;   Error: null;   Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };
```

`Success` is the discriminant of that union, so once you have checked it,
TypeScript knows `Result` is no longer `null`:

```ts
const response = (await answer.json()) as Envelope<AccountInfo>;

if (!response.Success) {
  console.error(`Failed. Code ${response.ErrorCode}: ${response.Error}`);
  process.exit(1);
}

console.log(`Credit: ${response.Result.Credit}`);
```

Drop that `if` and the code does not compile:

```
error TS18047: 'response.Result' is possibly 'null'.
```

A rule that is only a README paragraph in the other repositories is something
the compiler enforces here. Every example declares its own response type at the
top of the file, so those few lines tell you exactly what the method returns.

The key is read and checked **before** the network call. Read it inside the
request block and a missing key surfaces as a connection failure, which sends
you hunting for a network problem that is not there.

## Before you send for real

A sandbox server answers like the production one but sends no message and spends
no credit. Replace `V3` in the URL with `V3SandBox`. The one exception is
`TokenList`, which is not implemented there.

Treat the sandbox as a simulator, not a mirror of your account. Its credit is
always `1234567`, its sender lines are made up, and it accepts any key. Success
there says nothing about whether your key is valid.

## Methods

| Example | Method | What it does |
|---|---|---|
| [account-info.ts](examples/v3/account-info.ts) | `AccountInfo` | credit and active sender lines |
| [send.ts](examples/v3/send.ts) | `Send` | simple send over `GET` |
| [send-bulk.ts](examples/v3/send-bulk.ts) | `SendBulk` | one text to many recipients, with your own trace id |
| [send-multiple.ts](examples/v3/send-multiple.ts) | `SendMultiple` | a different text per recipient |
| [token-list.ts](examples/v3/token-list.ts) | `TokenList` | template list and approval status |
| [send-token-single.ts](examples/v3/send-token-single.ts) | `SendTokenSingle` | template to one number |
| [send-token-single-get.ts](examples/v3/send-token-single-get.ts) | `SendTokenSingle` | the same, over `GET` |
| [send-token-single-concat-param.ts](examples/v3/send-token-single-concat-param.ts) | `SendTokenSingleConcatParam` | Template values in one semicolon-separated `p` string |
| [send-token-single-concat-param-get.ts](examples/v3/send-token-single-concat-param-get.ts) | `SendTokenSingleConcatParam` | The same, over `GET` |
| [send-token-multi.ts](examples/v3/send-token-multi.ts) | `SendTokenMulti` | one template, many recipients |
| [status-by-id.ts](examples/v3/status-by-id.ts) | `StatusById` | delivery status by system id |
| [status-by-user-trace-id.ts](examples/v3/status-by-user-trace-id.ts) | `StatusByUserTraceId` | delivery status by your own id |
| [get-inbox.ts](examples/v3/get-inbox.ts) | `GetInbox` | incoming messages |

## Using them in your own project

The examples depend on nothing in this repository and share no module, so
copying a file into your project is enough. `Envelope` is declared in the file
itself and is not imported from anywhere.

If you use every method, declaring `Envelope` once in your own project is the
natural thing to do, and taking only the request body from each example. It is
repeated here because each file has to be readable on its own.

## Keeping the key secret

The key is a secret. It does not belong in a source repository, in browser
JavaScript, or inside a mobile app bundle. It belongs in an environment
variable, which is where every example reads it from.

If your application runs in a browser, this is not the right code for it. Have
the browser talk to your own server, and have your server run these examples.

## Things you will run into

**Recipient numbers carry no leading zero.** Use `9121112222`, or
`989121112222` with the country code. A number that does not start with `9` or
`989` comes back as error code `13`.

**Do not encode the text yourself.** `URLSearchParams` does it exactly once.
Encode it again beforehand and the message arrives full of `%D8` sequences.

**`UserTraceId` is always `null` in `SendTokenSingle`**, because that method
takes no such input, and the type in that file says `null` for the same reason.
If you need a trace id, `SendTokenMulti` works for a single recipient too.

**In `StatusById`, branch on `StatusCode`, not on the `Status` text.** The text
is there for a human to read and can change.

## Layout

| Path | What it holds |
|---|---|
| `examples/v3/` | One self-contained example per service operation |
| `tsconfig.json` | Strict type-check, no emit |
| `tsconfig.build.json` | The same, but emitting to `dist/` |
| `.env.example` | The environment variables the examples read |

The `v3` in the path is deliberate. A new service version means a new
`examples/v<n>/`, with the existing folder left alone.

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
