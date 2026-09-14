# Contributing

Maintainer notes for this repository: the rules that keep the examples
consistent with the other language repositories and with the documentation site.

If you came here to integrate the service into your own project, read
`AGENTS.md` instead. This file is about changing the examples, not using them.

## Rule one: no runtime dependencies

An example runs with a stock Node and nothing else. `fetch` has been global
since Node 18, so there is no `axios` and no `node-fetch`. The only entries in
`package.json` are `typescript` and `@types/node`, both `devDependencies`: they
type-check and compile, and nothing ships with them.

The same rule rules out helpers from this repository. There is no shared client
module and there should not be one. `Envelope<T>` is redeclared in every file on
purpose — a type imported from `types.ts` means nothing to somebody reading the
file on the documentation site.

## Rule two: the examples are the documentation

Each file carries `// docs:start` and `// docs:end`. The region between them is
lifted verbatim into the method's page on docs.payam-resan.com, so it is read by
people who have never seen this repository.

Two consequences:

- **Full-line comments are stripped** when the region is lifted. Anything the
  reader must see has to be code. The `Success` check is an `if`, not a note.
- The file name matches the reference page slug exactly: `send-bulk.ts`,
  `status-by-user-trace-id.ts`. A path with two variants gets two files, the
  plain name for `POST` and a `-get` suffix for `GET`.

The full contract lives in the `handbook` repository, section `docs-site`, file
`code-samples.md`.

## Rule three: the type system carries rule three

The service answers `200` to everything, including a wrong key and an empty
account. In the other sample repositories, "read `Success`, never the status
code" is advice. Here it is enforced:

```ts
type Envelope<T> =
  | { Success: true;  ErrorCode: null;   Error: null;   Result: T }
  | { Success: false; ErrorCode: number; Error: string; Result: null };
```

`Success` is the discriminant, so `Result` is only non-null after the check.
Removing the check produces `error TS18047: 'response.Result' is possibly
'null'`. Do not weaken this: no `!`, no `as`, no optional chaining to paper over
it. If a new example does not narrow through `Success`, the example is wrong,
not the type.

Result types are declared per file and describe **only that method's** response,
taken from `sms-webservice-spec`. Do not widen a field to `any` to make an error
go away, and do not invent a field the spec does not declare.

One divergence worth knowing: the spec declares `TokenSentMessage.UserTraceId`
as `integer`, but its own description says the value is `null` for
`SendTokenSingle`. The examples follow the description, because that is what the
service actually returns.

## Rule four: a version is a folder

A new service version means a new `examples/v<n>/`. No file inside an existing
version folder is moved or renamed; older versions still have users.

## Secrets

The key comes from `PAYAM_RESAN_API_KEY` in the environment, and it is read and
checked **before** the network call. Reading it inside the request block reports
a missing key as a connection failure, which sends the reader looking for a
network problem that is not there.

No key, no real phone number and no customer name goes into a file here, not
even a dead one. Example numbers are `9121112222` upward and the example key is
`123456-XXXXXXXXXXXXXXX`.

## Layout

| Path | What it holds |
|---|---|
| `examples/v3/` | one self-contained file per service operation |
| `tsconfig.json` | strict type-check, `noEmit` |
| `tsconfig.build.json` | same, but emits to `dist/` |
| `.env.example` | the environment variables the examples read |

## Before every commit

```bash
npm run check
npm run build
```

Both have to pass. `check` is the gate; `build` catches the emit path.

## Git

Semantic messages, `type(scope): subject`, with no explanatory body and no
attribution trailer. Commits here are authored as Payam Resan.
