# Carousel Slide Architecture

Slide spines and on-image text rules used by `ig-carousel`. Runner limits: 2 to 10 slides, all images, 1080x1350 (4:5). Design for the portrait frame, which fills the most screen.

## The universal spine

| Slide | Role | On-image text |
|---|---|---|
| 1 (hook) | promise plus open loop | one big idea, 6 to 12 words, a number only if real |
| 2 | strongest value | the best single point, front-loaded |
| 3 to N-1 | one point each | short, stands alone, readable in 2 seconds |
| N (payoff) | saveable summary plus one ask | the recap on one slide, then save or send with a reason |

Swipe-through decays with depth, so the order of value matters more than the count. Put the best point on slide 2 or 3, never last.

## On-image text rules

- One idea per slide. If a slide needs two thoughts, split it.
- Readable in 2 seconds. Big text, few words. Detail goes in the caption.
- Number the slides when the format is a list (slide 2 reads "1.") so the open loop on slide 1 pays off.
- Same font, margins and accent across all slides so it reads as one set.
- Zero dashes on any slide. If a title and a subtitle need gluing, use a colon or a line break.
- Plain words. No hype vocabulary, no exclamation marks.
- Keep every letter and the wordmark inside the central area: at least 12% empty margin top and bottom, 6% at the sides.

## Listicle (goal: saves)

```
Slide 1: {N} {things} that {payoff}. (most people miss #{k})
Slide 2: 1. {item} plus one concrete example
Slide 3: 2. {item} plus example
...
Slide N-1: {N}. {item} plus example
Slide N: the list recapped on one slide, then "save this for {specific moment}"
```

Put the most surprising item at position 1 or 2, not last.

## Steps (goal: saves, follows)

```
Slide 1: the outcome the steps lead to
Slide 2: what you need before starting
Slide 3 to N-1: one step per slide, concrete enough to do tomorrow
Slide N: the steps on one slide plus one ask
```

Use this for process explainers drawn from the services and how they work. Never use a real client as the outcome and never show a before and after.

## Myth and truth (goal: sends)

```
Slide 1: {N} {topic} myths that cost you {specific loss}
Slide 2 to N-1: "Myth: {belief}" then "Truth: {what works}"
Slide N: the reframe in one line, then "send this to whoever still believes #1"
```

The send prompt on the last slide is the point; myth posts get sent.

## Framework (goal: saves)

```
Slide 1: the {named} framework for {result}
Slide 2 to N-1: one part per slide with the why
Slide N: the whole framework on one slide (the save artifact), then a save prompt
```

The single-slide summary is what people save. Make it self-contained.

## Slide count

| Content | Slides |
|---|---|
| A tight list or framework | 6 to 8 |
| A richer teaching set | 8 to 10 |
| Fewer than 4 real points | single image instead |

## Caption pairing

The caption can be short because the slides carry the payload. It restates the hook for the "more" fold, adds one line of context, carries the one ask, and holds at most 5 hashtags. See `../../../references/hashtag-strategy.md`.
