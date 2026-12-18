---
name: wrangler-windows-arm64-workerd-fix
description: Fix for wrangler/workerd failing on Windows ARM64. Use when (1) npm install hangs or errors with "Unsupported platform: win32 arm64 LE" in a Cloudflare Workers project, (2) any `npx wrangler` command crashes at startup with that error, or (3) a patched workerd throws "TypeError: pkg.replace is not a function". Root cause is workerd shipping no win32-arm64 binary; fix is registering the x64 binary, which Windows ARM runs via emulation.
---

# wrangler on Windows ARM64: workerd platform fix

## Symptoms
- `npm install` in a project with `wrangler` hangs silently or fails with `Error: Unsupported platform: win32 arm64 LE` from `workerd/install.js`.
- Any `npx wrangler <cmd>` (even `--version`) crashes at module load with the same error from `workerd/lib/main.js`.

## Root cause
`workerd` (wrangler's runtime, required at import time) publishes binaries for darwin-arm64/x64, linux-arm64/x64, and windows-x64 only. Windows ARM64 has no package, so both the postinstall and the runtime platform lookup throw. Windows 11 ARM runs x64 binaries via emulation, so the x64 binary works fine once registered.

## Fix (workerd 1.20261019.1 and later: check `node_modules/workerd/lib/main.js` for `"win32 arm64 LE"`)
Current workerd maps win32 arm64 to `@cloudflare/workerd-windows-64` itself, so no patch is needed. The only gap is that npm skips the x64 package (cpu mismatch). Unpack it by hand:
```sh
npm install
npm pack @cloudflare/workerd-windows-64@<version of node_modules/workerd>
mkdir -p node_modules/@cloudflare/workerd-windows-64
tar -xzf cloudflare-workerd-windows-64-*.tgz -C node_modules/@cloudflare/workerd-windows-64 --strip-components=1
```
**Do NOT `npm install --os win32 --cpu x64 ...`**: it also swaps esbuild to its x64 binary and breaks bundling. Do not add the package as a top-level optionalDependency either, since its version drifts from workerd's. Repo reference: Adarsh350/mailchimp-bounce-monitor-worker README, "Setup On Windows ARM64".

## Legacy fix (older workerd without the arm64 map entry)
```sh
npm install --ignore-scripts
npm install --save-optional --os win32 --cpu x64 @cloudflare/workerd-windows-64 --ignore-scripts
```
(The `--os/--cpu` flags are required: the package declares `cpu: ["x64"]`, so npm would otherwise skip it on arm64. Prefer the `npm pack` unpack above, for the esbuild reason.)

Then patch `node_modules/workerd/lib/main.js`: in the `knownPackages` map, add:
```js
"win32 arm64 LE": "@cloudflare/workerd-windows-64",
```
**Map values are plain strings (package names), NOT `[pkg, subpath]` tuples.** Inserting a tuple causes `TypeError: pkg.replace is not a function` in `downloadedBinPath()`. The subpath (`bin/workerd.exe`) is computed separately.

## Make it survive reinstalls
Add a postinstall script that is a no-op off win32-arm64. Reference implementation: `C:\Users\JobSearch\Projects\whatsapp-lead-agent\scripts\patch-workerd-arm64.mjs` plus in package.json:
```json
"scripts": { "postinstall": "node scripts/patch-workerd-arm64.mjs" },
"optionalDependencies": { "@cloudflare/workerd-windows-64": "*" }
```
Note: the optionalDependency alone does NOT install on arm64 (cpu mismatch); the explicit `--os/--cpu` install or the patch script's error message covers that.

## Verify
```sh
npx wrangler --version            # prints version, no crash
npx wrangler deploy --dry-run     # bundles (esbuild has a real win32-arm64 build, no shim needed)
```
