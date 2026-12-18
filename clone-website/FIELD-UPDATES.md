# clone-website field updates

Dated additions from the weekly skill-currency runs. Additive only; the instructions in SKILL.md still apply.

## Browser automation (2026-11-28 run)

- **chrome-devtools-mcp v1.14.0 (2026-11-24).** Adds `--backgroundNewPages`, network mocks with abort and allow-origin responses, service-worker request capture, computed styles in `get_css_styles` and transparent screenshots. Use them when the Playwright MCP is not the observation tool: computed styles from `get_css_styles` complement `references/css-extractor.js`, and transparent screenshots help when extracting assets over a backdrop (source: https://github.com/ChromeDevTools/chrome-devtools-mcp/releases, 2026-11-24).
- **Playwright MCP 0.0.86 (2026-11-18), behavior changes.** Browser-wide writes through the extension (setting or clearing cookies, granting permissions) are refused; reads still work, so do not rely on seeding cookies or permissions to reach gated states. `browser_file_upload` called with no paths cancels the chooser and keeps prior files. Duplicate download names get `-1`, `-2` suffixes (source: https://github.com/microsoft/playwright-mcp/releases, 2026-11-18).
