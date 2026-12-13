# Runtime and validation

This branch keeps React 16, Webpack 5 and the existing preview and checkout flows. Use Node.js 24.22.1 or a newer security patch below 25 with npm; keep package/lock engines, `.nvmrc` and Travis aligned for CVE-2026-111497. The existing OpenSSL legacy provider flag remains required by this build pipeline.

Run `npm ci`, `npm test -- --runInBand`, `npm run lint` and `npm run build`. There is no lint:fix script; report existing lint failures without rewriting application code for a runtime-only change. Build produces both `dist/` and `dist-rendering/`. Do not publish these artifacts or request paid rendering jobs while validating source.

Repository branch pins do not establish Vercel’s actual deployed branch or managed patch; verify provider metadata separately.

## Custom image delivery

Keep the legacy preview iframe available. Use the admin image signer for the
adjusted PNG, including its exact size. Pass only the public URL to the preview
and checkout. Keep the modal open for retries and exclude request bodies and
payment details from error reporting.

## Local build and test tools

Both development servers bind to loopback. Use Webpack 5, Jest 30 with
jsdom, and npm's committed lockfile. Retain the scoped overrides for the build
tools until their dependencies include patched versions of glob, minimatch,
rimraf and css-what. Run the coverage suite, both production builds, and the
local development servers after changing the overrides.

## Checkout messages

Send price and opening updates only to the configured payment origin. Check
both the origin and the current checkout window before accepting a result.
Keep the iframe ID stripeDonateIframe stable for the listener. Resend the
latest opening code when the embedded checkout reloads. Use synthetic
payment and upload data in tests.

## Production branch checks

Vercel runs Jest with coverage and both Webpack builds on every preview
and production deployment. It checks the editor and renderer outputs before
publishing only `dist/`. Keep these checks in `vercel.json` when changing
the build. The legacy Travis configuration is no longer a merge requirement.
