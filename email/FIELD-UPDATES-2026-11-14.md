# Field updates 2026-11-14

Dated additions to the vendored guides. Grouped by mode. Does not replace `FIELD-UPDATES.md`.

## email-template-builder
- **react-email 6.11.12 `<Tailwind>`**: the generated style block now uses `} }` instead of `}}`, because Outlook.com dropped everything after a `}}` so only the first responsive or `dark:` class applied. Upgrade to 6.11.13+ (which includes this fix) before relying on `sm:`/`md:`/`dark:` classes in Outlook. (source: https://github.com/resend/react-email/releases/tag/react-email@6.11.12, 2026-11-12)
- **react-email 6.11.13 `<Tailwind>`**: fixes Gmail dropping styles when variants such as `hover:` or `sm:dark:` are used. Use 6.11.13+ for those variants and re-verify in Gmail. (source: https://github.com/resend/react-email/releases/tag/react-email@6.11.13, 2026-11-13)
- **react-email 6.11.13 `pixelBasedPreset`**: now also converts the border-radius and max-width scales to px, so `rounded-*` and `max-w-*` no longer emit rem (some clients ignore rem). Re-check rounded corners and widths after upgrading. (source: same release, 2026-11-13)
- **@react-email/render 2.3.1**: the unstable plain-text conversion now matches HTML attribute names case-insensitively, skips HTML comments, and dedupes matching link URLs. Verify plain-text output after upgrading if you use that API. (source: https://github.com/resend/react-email/releases/tag/@react-email/render@2.3.1, 2026-11-10)

Newer (2026-12-12, react-email 6.11.20 Tailwind/Hr fixes, render 2.3.2 plain text, Shopify store email): `FIELD-UPDATES-2026-12-12.md`.
