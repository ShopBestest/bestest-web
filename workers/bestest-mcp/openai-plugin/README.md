# Bestest plugin package for OpenAI's plugin directory

Agent Plugins format, per developers.openai.com/plugins/deploy/submission (read 2026-11-30).

- `plugin-1.1.0.json`: DRAFT for the 1.1 tools (compare_cars, find_alternatives, get_bestest_criteria, new search filters). Not uploaded. Submit only after OpenAI's decision on 1.0.3 and Jason's go: copy it over `plugin.json`, record a new walkthrough, zip, upload. New tools need review; the live Worker must not serve them before that.
- `plugin.json`: identity, listing text, links, starter prompts, icons, review test cases (5 positive, 3 negative), publication.
- `mcp.json`: the one remote MCP server (no auth).
- `assets/`: logo and composer icon (512x512 square Bestest social icon).
- `review/bestest-chatgpt-review-walkthrough.mp4`: reviewer walkthrough, recorded in ChatGPT developer mode 2026-11-30; served from jsDelivr (URL in plugin.json `review.demo_recording_url`).

Build the upload ZIP from inside this folder, leaving out `review/` and this README:

```bash
cd workers/bestest-mcp/openai-plugin && zip -r ../bestest-openai-plugin.zip plugin.json mcp.json assets
```

Domain check: the portal shows a token; put it in `wrangler.toml` `OPENAI_APPS_CHALLENGE` and deploy. It is served at `/.well-known/openai-apps-challenge`.
