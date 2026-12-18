# Cancel Flow, Save Offers and Dunning

Retention levers that sit next to pricing: when churn traces to price or packaging, fix those first (see SKILL.md), then close the leaks below. (adapted from alirezarezvani/claude-skills/marketing-skill/skills/churn-prevention)

Rough scale: failed payments are 20-40% of churn at many SaaS companies, and most of it is recoverable. Treat benchmarks below as targets to measure against, not promises.

## Cancel flow (5 stages)

Cancel trigger -> exit survey -> one save offer -> confirmation -> post-cancel.

1. **Trigger.** Cancel is visible and works on mobile. No hiding it; dark patterns burn trust and some platforms penalize them.
2. **Exit survey.** One required multiple-choice question ("main reason you're cancelling"), 6-8 reasons, optional free text. The answer must be collected before any offer is shown.
3. **Save offer.** Exactly one offer, matched to the reason. If declined, let them cancel.
4. **Confirmation.** Plain summary of access, data and billing consequences; explicit "Yes, cancel my account"; no pre-checked boxes.
5. **Post-cancel.** Immediate email (cancel date, data retention, reactivation link); 7-day re-engagement email with one CTA; 30-day win-back only if there is a real product update or offer.

## Exit reason -> save offer (one reason, one offer)

| Reason | Offer | Signal |
|---|---|---|
| Too expensive | Discount (1-3 months) or downgrade | Price sensitivity |
| Not using it enough | Usage tips + pause | Adoption failure |
| Missing a feature | Roadmap share + workaround, or unlock if on a higher plan | Product gap |
| Switching to competitor | Competitive comparison | Market position |
| Project ended / seasonal | Pause (1-3 months) | Temporary need |
| Too complicated | Onboarding help + human support | UX friction |
| Just testing / never needed | No offer, let go | Wrong fit |

Rules: ambiguous mapping gives a generic offer and a low save rate. A discount shown to everyone trains customers to wait for deals and signals the list price was fake. Quantify ("Save $X"), no countdown timers unless the offer truly expires.

## Dunning (involuntary churn)

- **Retries:** day 3 after failure, then +5 days, +7 days, final +3 days, then cancel. Do not retry immediately.
- **Card updater:** enable it (Stripe Account Updater; Braintree needs enabling).
- **Emails:** day 0 "payment failed" (neutral), day 3 "action needed", day 7 "account at risk", day 12 "final notice", day 21 (after the final retry) "paused/cancelled" with reactivate. Specific subject lines, no guilt, every email links straight to the payment-update page, not the dashboard.

## Metrics

| Metric | Formula | Target |
|---|---|---|
| Save rate | saved / cancel attempts | 10-15% good, 20%+ excellent |
| Voluntary churn | voluntary cancels / customers | <2% monthly |
| Involuntary churn | failed-payment cancels / customers | <1% monthly |
| Recovery rate | recovered / failed payments | 25-35% good |
| Win-back rate | reactivations / cancels within 90 days | 5-10% |
| Exit survey completion | completed / cancel attempts | >80% |

Red flags: save rate <5% (offers not matching reasons), survey completion <70% (too long or optional), recovery <20% (retry logic or emails weak). Instant cancellation with no flow, and no dunning sequence at all, are the first fixes.
