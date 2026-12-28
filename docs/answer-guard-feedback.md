# Integration feedback: Answer Guard UX

## Environment
- Shopify password-protected, non-selling study, AI Connect Web Components `0.1.27`.
- Three client-side read-only catalogue tools; returned data contains product names, reference prices, fit, and same-origin relative product URLs.
- No AI account credentials, customer or order data, or writing tools are involved.

## Observed on 28 December 2026
1. Ask: `Which backpack fits a 16-inch laptop?`
2. Observed visitor-facing response: “This answer was held back because it broke the site's rules. Try asking another way.”
3. Ask: `Which backpacks fit a 16-inch laptop? Please give only the product names and prices, without links or images.`
4. User reported a successful text answer with three actual catalogue backpacks and USD prices. The catalogue test independently confirmed these three product matches before the manual test.

This is an integration observation, not proof of a reproducible SDK defect or a security vulnerability. The first answer was withheld, so its contents and exact guard reason were not available. The second prompt changes the output format and is a useful diagnostic comparison, not a reason to disable protections.

## Opportunity
The distinction between a rejected question and a blocked answer is valuable, but the answer guard's generic fallback makes a benign shopping question feel as if the shopper did something wrong. The developer also cannot easily identify whether the output included an image, an unrecognised link, or another violation from the visitor message.

**Suggestion 1: Safe recovery UX.** If the blocked content is a link/image format, offer a user-facing retry such as “Show product names and prices instead.” Recover without relaxing the guard, and let the user choose; keep plain-text output useful even when rich rendering is withheld.

**Suggestion 2: Developer diagnostics.** Expose a documented, opt-in, structured event or callback containing a stable guard reason, stage, correlation ID and tool-call status. Do not expose blocked answer text, the visitor's prompt, raw URLs, salts, secrets, or internal policy. Allow sites to log aggregate reason counts locally. Distinguish tool success from output-rendering failure.

**Suggestion 3: Structured product rendering.** Allow the integration to show verified product cards using separately validated tool fields (including same-origin URLs), rather than requiring the model to generate Markdown links. Tool results remain data; render only validated fields. The existing guard stays in place for natural-language text.

## Acceptance criteria
- Benign catalogue query returns useful results or a clear, safe alternate format.
- Guard remains effective for prohibited images, unknown links, and instructions/exfiltration attempts.
- Diagnostic events contain no private content or raw blocked text.
- The developer can correlate a successful read-only tool call with an answer-guard block.
- A text-only retry returns verified data, not invented products or prices.

[AI Connect guard documentation](https://tensorpass.app/docs/modules/guards)
