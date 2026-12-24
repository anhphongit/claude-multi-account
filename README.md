# claude-multi-account

[Live page](https://anhphongit.github.io/claude-multi-account/) | [Buy for $39](https://anhphongit.gumroad.com/l/claude-multi-account)

claude-multi-account v1.2.0 is a VS Code control plane for working with multiple AI coding accounts across five engines.

## Supported engines

- Claude Code (`claude`)
- Grok (`grok`)
- Antigravity (`agy`)
- Codex (`codex`)
- GitHub Copilot (`copilot`)

## v1.2.0 features

- Multiple accounts per engine
- Switch accounts without leaving an active chat
- Automatic limit switching
- Cross-engine Handoff
- Relay Mode sub-session delegation and cross-session continuation
- Shared skills and workflow configuration, including `CLAUDE.md`, `AGENTS.md`, Workflow, and MCP setup
- Voice Input with `Cmd+Alt+M`
- Desktop/mobile app bridge
- Automatic updates from private Google Drive

## Install the VSIX

v1.2.0 is distributed directly as a VSIX rather than through the VS Code Marketplace.

1. Purchase the one-time license for $39 with 2 machine slots.
2. Download `claude-multi-account-seed-generic.vsix` from Gumroad.
3. Install it in VS Code:

```bash
code --install-extension claude-multi-account-seed-generic.vsix
```

4. Enter the activation key in the extension.

The generic seed caches an offline-verified RSA-SHA256 token in `cache.bin`, downloads the latest full VSIX, and receives future v1.x updates.

## Traffic & Conversion Analytics ($0)

1. UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `ref`) are automatically persisted in `sessionStorage` and forwarded to every Gumroad Buy/Affiliate link so Gumroad Analytics attributes checkout clicks and sales by channel.
2. To enable full top-of-funnel pageview & event tracking (`pageview`, `video_play`, `video_chapter`, `buy_click`, `affiliate_click`, `screenshot_zoom`), set any one of the keys in `apps/cma-web/config.js` and redeploy via `./scripts/deploy-cma-pages.sh`:
   - `CF_BEACON_TOKEN`: Cloudflare Web Analytics token (free, no cookies)
   - `GOATCOUNTER_ENDPOINT`: GoatCounter endpoint (free, no cookies)
   - `GA4_MEASUREMENT_ID`: Google Analytics 4 ID
   - `ANALYTICS_ENDPOINT`: Optional custom Cloudflare Worker / Apps Script JSON beacon URL
