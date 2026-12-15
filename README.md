# SwipeHarbor MCP Connector (VS Code & Cursor)

Published by **Media Atlas** (`contact@mediaatl.as`).

1-click hosted MCP installer connecting VS Code and Cursor to **SwipeHarbor MCP `v1.4.0`** (`https://swipeharbor.com/mcp`) — **13 Hosted MCP tools** across **11+ ad networks**: **NewsBreak**, **Taboola**, **Outbrain**, **MGID**, **RevContent**, **SmartNews**, **Dianomi**, **MSN Native**, **Yahoo Native**, **YouTube**, and **Rumble** (with timed **Spoken Video Ad Transcripts**), plus **Meta** Social + Native brand tracking, **Domain Pulse**, **Funnel Audit**, and **Brand Dossiers**.

## Features

- **Zero runtime dependencies** — lightweight thin installer only.
- **Command:** `SwipeHarbor: Connect Hosted MCP Server` (`swipeharbor.connectMcp`).
- Supports **OAuth 2.0** (leave token blank) or **SwipeHarbor Pro Bearer token** (`shmcp_...`, entered via masked password prompt).
- **Safe JSON merge with confirmation:** Updates only the `swipeharbor` entry in `.vscode/mcp.json` and/or `~/.cursor/mcp.json`, strictly preserving all unrelated servers and failing closed if an existing config file contains invalid JSON.
- Quick links to [SwipeHarbor Hosted MCP Docs (`v1.4.0`)](https://swipeharbor.com/mcp), [Live 11+-Network Benchmarks](https://swipeharbor.com/benchmarks), [Free Funnel Audit](https://swipeharbor.com/tools/funnel-audit), and [Brand Ad Lookup](https://swipeharbor.com/brand-ad-lookup).

## Quick Start

1. Open Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`).
2. Run **SwipeHarbor: Connect Hosted MCP Server**.
3. Pick `.vscode/mcp.json`, `~/.cursor/mcp.json`, or both.
4. Optionally paste your `shmcp_...` token (or press Enter for OAuth 2.0).
5. Confirm the write prompt.

## Publisher

Media Atlas — `contact@mediaatl.as`
