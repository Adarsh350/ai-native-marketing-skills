# Forms (contact, lead, signup)

Default: a native `<form method="post">` that works with no JavaScript, handled by a Next.js Server Action. Enhance with `useActionState` for inline errors. No third-party form SaaS, no paid call.

## Recipe
```tsx
// app/contact/page.tsx  (server component, form posts without JS)
import { submit } from "./actions";
export default function Page() {
  return (
    <form action={submit} method="post">
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="msg">Message</label>
      <textarea id="msg" name="msg" required minLength={10} />
      {/* honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="t" value={String(Date.now())} />
      <button type="submit">Send message</button>
    </form>
  );
}
```
```ts
// app/contact/actions.ts
"use server";
export async function submit(fd: FormData) {
  if (fd.get("website")) return;                       // honeypot tripped: pretend success
  if (Date.now() - Number(fd.get("t")) < 3000) return; // time-trap: under 3s is a bot
  const email = String(fd.get("email") ?? "").trim();
  const msg = String(fd.get("msg") ?? "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || msg.length < 10) throw new Error("invalid");
  // deliver: see below
}
```
- Validate on the server always; client `required` / `type` attributes are only convenience.
- Store the render timestamp server-side or sign it if bots become a problem; the plain hidden field is the free baseline.

## Delivery ladder (free first)
1. **Resend free tier, opt-in**: `RESEND_API_KEY` in env (never in git). Needs the operator's yes before any key is created; free tier limits apply (verify at use: https://resend.com/pricing). Send to the client inbox, `reply-to` the visitor.
2. **`mailto:` fallback**: if no key or no yes, the form's `action` becomes `mailto:` and the page shows the address as plain text beside it. Note that this leaves the user's mail client to complete it.
3. Rate-limit by IP in a Vercel Firewall rule or a simple in-memory counter; no extra service.

## Select styling
Keep the native `<select>` for accessibility. Enhance only where supported: `select, ::picker(select) { appearance: base-select }`, then style `::picker-icon`, `::checkmark` and `<selectedcontent>`. Safari 27.2 adds `::field-content` for the selected option text, and `::picker-icon` stays visible without `<selectedcontent>` (source: https://webkit.org/blog/18515/webkit-features-for-safari-27-0/, 2026-10-26). Wrap in `@supports (appearance: base-select)`; the fallback is the plain native control. `light-dark()` colours work inside.

## States and accessibility
- Every field has a visible `<label>`; errors name the field and the fix and sit next to it (`aria-describedby`, `role="alert"` for the summary). Never placeholder-as-label.
- Show loading (disabled button, text change), success and error states (taste-floor section 6). Success is a real page or an `aria-live` message, not a toast that vanishes.
- Touch target >=44px; `inputmode` and `autocomplete` set; `font-size` >=16px on mobile inputs to stop iOS zoom.
- Consent line plus a privacy link when personal data is collected; the legal text comes from COPY.

## Reduced motion (prefers-reduced-motion)
Form feedback uses colour and text, not movement. Shake or slide-in error animations are dropped under `prefers-reduced-motion: reduce`; a fade may stay.

## No JS (works without JavaScript)
The form posts as a standard HTML POST (`method="post"`) to the Server Action and returns a full page (redirect to `/thanks`, which is `noindex`). With no JavaScript the honeypot, server validation and delivery all still run; only the inline-error enhancement is lost.
