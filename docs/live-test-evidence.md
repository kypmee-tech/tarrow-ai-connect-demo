# Live AI Connect integration evidence

**28 December 2026 — verified in the private Shopify development storefront.**

The following transcript is a textual record of a new live session, not a simulated conversation or a screenshot. Store access remains restricted. No storefront imagery, theme source, access credentials, or private customer data are included.

[Watch the 34-second text walkthrough](Ask-Tarrow-Verified-Run.mp4). It presents the observed input, tool calls, and response without recording or reproducing the private storefront visuals.

## Question

> Which backpacks fit a 16-inch laptop? Please give only the product names and prices, without links or images.

## Observed tool activity

| Step | AI Connect activity | Input | Status |
| --- | --- | --- | --- |
| 1 | Searching Tarrow products | `query: backpack, laptop_inches: 16, limit: 10` | Done |
| 2 | Checking product details | `handle: truffle-backpack-2-18l` | Done |
| 3 | Checking product details | `handle: truffle-pro-backpack-20l` | Done |
| 4 | Checking product details | `handle: porcini-backpack-20l` | Done |

## Actual final answer

> TRUFFLE 2 backpack 18 L: 195 USD  
> TRUFFLE PRO backpack 20 L: 265 USD  
> PORCINI backpack 20 L: 395 USD

The same three names and reference prices were observed in the earlier manual test. This confirms the live, text-only response path with catalogue search and detail retrieval. The result is not a claim about real-world stock, sales availability, or every rich-output scenario.

At completion the SDK also displayed its normal free-answer entitlement prompt ("Keep the conversation going"), confirming the end of the visitor's free-answer allocation. No sign-in or payment was required for this run.

## Why this matters

- A natural-language requirement was transformed into a typed catalogue query.
- The three results were independently looked up before the final answer.
- No cart or order mutation is exposed.
- Rich links/images have not been verified; an earlier response was stopped by the Answer Guard. No guard settings were disabled.

See [technical feedback](answer-guard-feedback.md) for the observed guard UX and proposed improvements. The public synthetic fixture and [tests](../tests/catalogue.test.mjs) let reviewers inspect and reproduce catalogue behavior without access to the private development storefront.
