# claude-code-mods

Two [Claude Code](https://claude.com/claude-code) mods (plugins that change the interface itself): a deploy status bar and a RAM indicator. Both draw into one shared bar above the input field.

The UI texts of all mods are in German.

| Mod | What it shows | Works for you if |
| :-- | :-- | :-- |
| [`dokploy-statusbar`](#dokploy-statusbar) | Last Dokploy deploy per app | you deploy with Dokploy and have the private `dokploy` CLI |
| [`ram`](#ram) | Used memory in the bar | you use macOS |

## Installation

```sh
claude plugin marketplace add allorders1studio/claude-code-mods
claude plugin install dokploy-statusbar@claude-code-mods
```

Replace `dokploy-statusbar` with `ram` as needed, then run `/reload-plugins` inside Claude Code.

## dokploy-statusbar

A bar above the input field with the last [Dokploy](https://dokploy.com) deploy of every app belonging to the current repo.

```
 ● api-app  ● web-app  ● worker running 1:20  ● docs ausstehend          23:20
 > _
```

- Dot: green (done), red (error), yellow (running), grey (pending), magenta (unknown)
- App name links to its Dokploy page; on error it links to the deployments tab
- Button "Log" on error: writes the last 80 build-log lines into the input field
- "ausstehend" (pending): a commit since the deployed one touched the service's watch paths
- `running m:ss` while a build is in progress
- After `git push`, polls every 5 s for 2 minutes instead of every 30 s
- Toast when a deploy finishes; the last fetch time is shown faintly at the far right of the shared bar (see below)

Command: `/deploys` (refresh now).

Requirements, honestly:

- The official [`@dokploy/cli`](https://www.npmjs.com/package/@dokploy/cli) (`npm i -g @dokploy/cli`).
- The wrapper `dokploy-panel` (`/opt/homebrew/bin/dokploy-panel`, from `nams-claude-setup`). It fetches the API key of each panel from Infisical at run time, so the machine needs an Infisical login. `dokploy-panel --panels` lists the panels the mod queries.
- macOS with Homebrew paths: `/opt/homebrew/bin/dokploy-panel` and `/opt/homebrew/bin/node` are hard-coded in `hooks/register.tsx`.

### How it works

Per panel, the mod runs `dokploy-panel <panel> exec node hooks/discover.cjs`. The wrapper puts `DOKPLOY_URL` and `DOKPLOY_API_KEY` into the script's environment only; the script reads all projects over Dokploy's tRPC API and keeps the services whose Git source matches `git remote get-url origin`, with id, branch and `watchPaths`. No configuration per repo is needed, and keys never reach the mod. If one panel fails, the others still count and the failure is shown once as a toast.

Every 30 s `hooks/poll.cjs` runs per panel (one process for all services of that panel) and returns the newest deployment of each service (status, commit subject, creation time, deployment id). The "Log" button reads that deployment's build log with `dokploy-panel <panel> deployment read-logs`.

## ram

Used memory in the bar, polled every 10 seconds from `memory_pressure -Q` (macOS only): `RAM 66%` is 100 minus the "free percentage". Grey below 80 %, yellow from 80 %, red from 90 %. Where the command is missing or fails, the entry is left out without a message.

## The shared bar

`dokploy-statusbar` and `ram` draw into the same band above the input field, which only one hook can fill. Each mod reads the tree of the hooks inside it (`next(e)`), adds its entry under a sorted key and rebuilds the bar, so the layout does not depend on plugin order. Apps on the left, the rest on the right, separated by ` · `, the Dokploy fetch time last:

```
 ● api-app  ● web-app  ● worker running 1:20            RAM 66% · 23:20
 > _
```

Without Dokploy only `RAM` appears. `hooks/bar.tsx` is the same file in both mods.

## Structure

```
.claude-plugin/marketplace.json   marketplace "claude-code-mods"
<plugin>/
  .claude-plugin/plugin.json      manifest (name, version)
  hooks/register.tsx              the mod: panes, bands, commands, atoms
  hooks/*.ts                      pure logic (parsing, scanning) plus tests
  types/index.d.ts                state types per plugin
```

Mods use the `claude-code` mod API. Tests of the pure logic sit next to the code (`*.test.ts`); UI behavior can be tested with `claude-code/testing`.

## License

MIT, see [LICENSE](LICENSE).
