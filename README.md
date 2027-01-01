<p align="center">
  <img src="./branding/icons/icon-192x192.png" width="80" height="80" alt="CodeFA logo" />
</p>

<h1 align="center">CodeFA</h1>

<p align="center">foobar Agency's control plane for coding agents.</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="./docs/README.md">Docs</a> ·
  <a href="./branding/README.md">Branding</a>
</p>

<p align="center">
  <img src="./.github/readme/codefa-sidebar.webp" width="100%" alt="CodeFA with each project's threads listed under its folder in the sidebar, next to a finished agent reply" />
</p>

> [!NOTE]
> CodeFA is an unofficial fork based on the [T3 Code](https://github.com/pingdotgg/t3code) source code. It is not affiliated with, endorsed by, or maintained by T3 Tools, Inc.

CodeFA runs the coding agents on your machine and gives them one fast interface.

It works with Claude Code, Codex, OpenCode, Grok Build, Antigravity, Kiro, Pi, Muse Code, fx, GitHub Copilot, and any [ACP](./docs/user/providers-acp.md) agent. If an agent is set up on your computer, CodeFA can control it.

## What you get

- **Your subscriptions.** CodeFA does not resell tokens. It drives the agents you are already signed in to.
- **Every agent in one place.** Change models in the middle of a thread. Let Claude hand a task to Codex.
- **History by project.** The sidebar keeps each project's threads under its folder.
- **Desktop, web, and phone.** One server, and every client shows the same threads.
- **Remote ready.** Run agents on any machine. Connect over your local network or [Tailscale](./docs/user/remote-access.md).
- **Git built in.** Each thread can work in its own worktree. Review the diff, then commit, push, and open a pull request with one button.

## Install

CodeFA has no published releases or store listings. Build it from source. The installers, package managers and app store apps for T3 Code install upstream's app, not CodeFA.

Install [Vite+](https://viteplus.dev/guide/), which provides the pinned Node version, then:

```bash
git clone https://github.com/kalagar/Maestro.git
cd Maestro
vp i
```

### Desktop app

The desktop app also needs [Rust](https://rustup.rs). Build the installer for your platform. It is written to `release/`.

| Platform              | Command                         |
| --------------------- | ------------------------------- |
| macOS (Apple silicon) | `vp run dist:desktop:dmg:arm64` |
| macOS (Intel)         | `vp run dist:desktop:dmg:x64`   |
| Windows               | `vp run dist:desktop:win`       |
| Linux                 | `vp run dist:desktop:linux`     |

### Web app

```bash
vp run dev
```

Open the pairing URL that it prints.

### Phone

Build the app from source with the [mobile guide](./apps/mobile/README.md).

### Sign in to an agent

CodeFA needs one agent that is installed and signed in. For example, install [Claude Code](https://claude.com/product/claude-code) and run `claude auth login`, or install [Codex CLI](https://developers.openai.com/codex/cli) and run `codex login`. [Provider setup](./docs/user/install.md#providers) has the steps for each agent.

## Documentation

The docs come from upstream and still use its name.

- [Install and first run](./docs/user/install.md)
- [Remote access from a phone or another machine](./docs/user/remote-access.md)
- [Permission modes](./docs/user/permission-modes.md)
- [Source control](./docs/user/source-control.md)
- [Connect outside agents over MCP](./docs/user/outside-agents.md)
- [FAQ](./docs/user/faq.md)

[All docs](./docs/README.md) has the full list.

## Development

The [development runbook](./docs/operations/00_development.md#first-checkout) covers dev servers, and the [architecture overview](./docs/internals/01_architecture.md) explains how it works. [Branding](./branding/README.md) explains how the CodeFA name and theme are applied, and what to check after rebasing on upstream.

## License

The source code in this repository is licensed under the [MIT License](./LICENSE). The license does not grant rights to T3 Tools, Inc.'s trademarks or branding. See [TRADEMARK.md](./TRADEMARK.md).
