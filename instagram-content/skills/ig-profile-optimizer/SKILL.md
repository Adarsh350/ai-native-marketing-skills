---
name: ig-profile-optimizer
description: "Score the Iyara Labs Instagram profile against the 12 part rubric in rubric.json and rewrite the parts that lose points: name field, bio, link, highlights, pinned three, grid covers, category and contact. Facts come from iyara-labs and wording from iyara-voice. Use for 'fix our bio', 'score our profile', 'which three posts to pin', 'highlights plan'. Nothing is changed on Instagram; Adarsh edits each field."
---

# ig-profile-optimizer

The profile is a decision screen reached from one reel. It has about three seconds to answer: is there more of that here, and is it for me.

Paths: `$S` is `C:\Users\JobSearch\.claude\skills\instagram-content`.

Read `../../references/iyara-overrides.md` first.

## Input

Ask Adarsh to paste or screenshot: the name field, the handle, the bio, the link target, highlight names, what is pinned and the first nine grid covers. Do not log in to Instagram. Never score a part you have not been shown.

Facts for the rewrite (what Iyara does, for whom, the service names, the tiers, the booking link) come from `iyara-labs`. Take the booking link from there. Do not invent proof; if the bio needs a number or a client and none is supplied, leave it out (O3, O5).

## Score

Read `references/rubric.json`. It has 12 items worth 100 points, each with what full marks looks like. Score every item, show the table, give the total. Be honest: a generous score is useless.

## Rewrite, in descending order of points lost

1. **Name field (30 characters).** This is the field search indexes, not the handle. Format: `Iyara Labs | <what we do, in searched words>`. Give three options, each counted.
2. **Bio line one.** Who it is for and what changes, in plain Iyara voice (O1). Not a job title, not adjectives. The rest of the 150 characters carries one plain offer or the next step. Count characters.
3. **Pinned three.** Three jobs: the clearest explanation of the offer, the best introduction to the people, the best lesson post. Choose from posts that exist. No case-study pins (O5).
4. **Highlights.** Four to six named for a buyer's questions: Pricing, How it works, Services, About. Short names that do not truncate.
5. **Link.** One destination matching the bio's promise.
6. **Grid covers.** The first nine at thumbnail size, readable in one glance.
7. Photo, handle, category and contact, recent activity, story presence as the rubric directs.

Run each rewrite through `../ig-humanizer/SKILL.md` and `python -X utf8 ../../lib/textlint.py` style checks: no dashes (O2), no AI vocabulary.

## Output

Score table, then copy-ready rewrites in fix-first order with character counts, then a re-score. If the rewrite reaches 84 and not 98, say 84 and name what the rest needs (usually a grid, a story habit, or a pinned post that does not exist yet).

## Never

- Change anything on Instagram. Adarsh edits each field.
- Add a page-speed claim, a client name or a fabricated result to a bio (O4, O5, O3).
- Write in Adarsh's personal voice (O1). This is the business account.

## Sources

Merged from instagram-agent-skill `ig-profile` (12 part rubric, rewrite order), sergebulaev instagram-skills `ig-profile-optimizer` (nine part scorecard, highlights and grid) and the owner's linkedin-content `linkedin-profile-optimizer` (intake discipline). See THIRD_PARTY_NOTICES.md.

## Iyara overrides

Load `../../references/iyara-overrides.md`. Hardest-biting here: O1 (Iyara business voice, facts from iyara-labs), O3 (no invented proof), O5 (no case studies, client names or before and after).
