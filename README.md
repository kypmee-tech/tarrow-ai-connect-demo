# Ask Tarrow · AI Connect integration study

A product-design and engineering exploration by **Denny Satria** ([@kypmee-tech](https://github.com/kypmee-tech)). Ask Tarrow helps shoppers choose travel bags by practical constraints such as laptop fit, colour and budget. I integrated TensorPass AI Connect with a private Shopify study storefront instead of creating a standalone generic chatbot.

> This public repository is a deliberately reduced reproduction: original integration logic, a synthetic catalogue, tests and design/technical feedback. The study's theme source, catalogue dataset, standalone product assets, credentials and access settings are not included. The motion demo is a user-approved visual walkthrough using the actual storefront UI, with third-party product imagery credited in the video. The standalone fixture is not a store and sells nothing.



https://github.com/user-attachments/assets/af90154d-7334-402f-9586-05e150a99ca2



## What I built

- A lazily loaded AI Connect Web Component, using the official `@tensorpass/aiconnect-elements` package version 0.1.27.
- A Shopify alternate collection template that exposes a bounded read-only catalogue feed to the browser. Product names, variant prices, fit and availability come from the current catalogue, not the model's memory.
- Three tools: `search_products`, `get_product`, and `list_collections`. Explicit fit constraints are only matched when the catalogue has corresponding evidence. Detail lookup verifies reference prices and variants before recommendation.
- A fallback for unknown product or absent facts. No cart, checkout, payment, order or customer data tools.
- A separate synthetic demo using the same tool functions, so reviewers can reproduce the logic without accessing the private store.

## Architecture

```mermaid
flowchart LR
  A[Visitor question] --> B[AI Connect Web Component]
  B --> C[Read-only ToolSource]
  C --> D[Catalogue reader]
  D --> E[Shopify Liquid feed]
  D -. public demo .-> F[Synthetic fixtures]
  C --> B
  B --> G[Answer Guard]
  G --> H[Answer or safe fallback]
```

The visitor's supported AI account or TensorPass free-answer entitlement handles generation. The store does not need to expose an Admin API token. The SDK guards remain enabled. Tool input and output contain public product data only; never put secrets or sensitive data into client-side instructions.

## Run locally

Requires Node.js 20+ and Python 3. Test the deterministic catalogue logic with no AI account or paid calls.

```sh
npm test
```

To view the standalone synthetic demo:

```sh
npm install
npm start
```

Open http://localhost:8080. The catalogue preview works without an account. For live chat, use the documented [AI Connect site-key setup](https://tensorpass.app/docs/quickstart/site-key) for your own domain or localhost and/or a supported AI account. A public site key can be entered at runtime; no key is stored by the sample. The live generated-answer path depends on the reviewer’s connection or entitlement. No credential or standalone branded product assets are bundled with the runnable fixture.

## Evidence and limitations

**[Watch the 35-second Ask Tarrow product motion demo (MP4)](docs/Ask-Tarrow-AI-Connect-Motion-Demo.mp4)** · **[Live AI Connect session transcript (28 December 2026)](docs/live-test-evidence.md)**

The film uses the actual storefront UI and a clearly labelled replay of the verified AI Connect session, including the question, four completed tool calls, three recommendations and matching catalogue prices. It is not a new live screen recording. The private storefront remains password-protected; a live walkthrough is available on request. Product imagery is credited to ITO; no product assets or theme source are distributed separately. The earlier text-only walkthrough is superseded.

| Check | Result |
|---|---|
| Original study catalogue integration | 37 active products, 166 variants; all non-selling |
| Read-only catalogue tool tests | Verified search, exact detail and collection counts |
| Laptop-fit evidence | 3 real matches for a 16-inch laptop in the private study |
| Manual user test, 28 Dec 2026 | Successful text answer with three matching products and reference prices |
| Rich recommendation | Initial answer blocked by Answer Guard; exact trigger unconfirmed; not claiming full rich-link/image path passed |
| Public fixture test suite | 8/8 assertions passed on Node.js 26 in the same code and fixtures; run `npm test` to reproduce |

The synthetic catalogue below does not reproduce the private store's data or its real pricing. Broad text search can return partial token matches; exact multi-feature matching and ranking are areas to improve. The fixture uncovered a hyphenated measurement parsing gap; the public reproduction accepts `16-inch` as well as `16 inch`. This small change is in the reproduction only, not deployed to the private store.

## Product and technical feedback for TensorPass

See [observed Answer Guard behavior and proposed improvements](docs/answer-guard-feedback.md). The main opportunities are safe plain-text recovery, privacy-preserving structured guard diagnostics, and validated tool-derived product cards. The feedback describes observed behavior, not an unverified assertion of a security vulnerability.

## Files

- `src/catalogue-tools.mjs` — Tarrow tool implementation, extracted from the study theme without its UI, settings or store data; the public reproduction also normalises hyphenated laptop-fit evidence.
- `fixtures/catalogue.json` — fictional products only.
- `tests/catalogue.test.mjs` — assertions covering fit, price, availability, detail, missing data and write-tool rejection.
- `index.html`, `demo/` — independent fixture interface and optional AI Connect chat.
- `docs/` — illustrative synthetic interface diagram and technical feedback.

This is a review example, not a replacement for a production commerce backend. TensorPass package licensed Apache-2.0; see its upstream [repository](https://github.com/tensorpass/aiconnect). No license is granted for the private study theme or third-party brand assets.
