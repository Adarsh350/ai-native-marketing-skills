# Web image delivery checklist

For brand and marketing images headed to a site or social. (adapted from coreyhaines31/marketingskills/skills/image)

## Pick the production approach
AI generation for original heroes and abstract visuals; design tool (Figma/Canva) for template-driven, exact-brand or many-size assets; real screenshots in a device frame for product UI (AI hallucinates UI); stock when speed beats uniqueness. Logos and favicons: design, do not generate.

## Sizes
Blog/OG hero 1200x630; X 1200x675; LinkedIn feed 1200x627; Instagram 1080x1080 (or 1080x1350), Stories 1080x1920; LinkedIn personal cover 1584x396; X header 1500x500; GitHub social preview 1280x640. Keep banner text minimal and centre critical content; test at display size.

## Optimise
- Serve WebP (AVIF where supported) with JPEG/PNG fallback; PNG for transparency/screenshots; SVG for logos and icons.
- Resize to display size; quality 75-85 for photos; hero under about 200KB.
- `loading="lazy"` below the fold; explicit `width` and `height` to prevent layout shift.
- Alt text descriptive, not stuffed.
- Commands: `cwebp -q 80 in.png -o out.webp`; `mogrify -format webp -quality 80 *.png`.

## OG tags
`og:image` (+ `og:image:width` 1200, `og:image:height` 630) and `twitter:card=summary_large_image`.
