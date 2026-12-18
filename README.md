# claude-code-mods

A [Claude Code](https://claude.com/claude-code) mod (a plugin that changes the interface itself): one bar above the input field with the Dokploy deploy status of the current repo and the used memory.

The UI texts are in German.

## Installation

```sh
claude plugin marketplace add allorders1studio/claude-code-mods
claude plugin install dokploy-statusbar@claude-code-mods
```

Then run `/reload-plugins` inside Claude Code.

## dokploy-statusbar

One line above the input field: the last [Dokploy](https://dokploy.com) deploy of every app belonging to the current repo on the left, the used memory on the right.

```
 ● api-app  ● web-app  ● worker running 1:20  ● docs ausstehend      RAM 66%
 > _
```

- Dot: green (done), red (error), yellow (running), grey (pending), magenta (unknown)
- App name links to its Dokploy page; on error it links to the deployments tab
- Button "Log" on error: writes the last 80 build-log lines into the input field
- "ausstehend" (pending): a commit since the deployed one touched the service's watch paths
- `running m:ss` while a build is in progress
- After `git push`, polls every 5 s for 2 minutes instead of every 30 s
- Toast when a deploy finishes

Command: `/deploys` (refresh now).

Requirements, honestly:

- The official [`@dokploy/cli`](https://www.npmjs.com/package/@dokploy/cli) (`npm i -g @dokploy/cli`).
- The wrapper `dokploy-panel` (`/opt/homebrew/bin/dokploy-panel`, from `nams-claude-setup`). It fetches the API key of each panel from Infisical at run time, so the machine needs an Infisical login. `dokploy-panel --panels` lists the panels the mod queries.
- macOS with Homebrew paths: `/opt/homebrew/bin/dokploy-panel` and `/opt/homebrew/bin/node` are hard-coded in `hooks/register.tsx`.

### How it works

Per panel, the mod runs `dokploy-panel <panel> exec node hooks/discover.cjs`. The wrapper puts `DOKPLOY_URL` and `DOKPLOY_API_KEY` into the script's environment only; the script reads all projects over Dokploy's tRPC API and keeps the services whose Git source matches `git remote get-url origin`, with id, branch and `watchPaths`. No configuration per repo is needed, and keys never reach the mod. If one panel fails, the others still count and the failure is shown once as a toast.

Every 30 s `hooks/poll.cjs` runs per panel (one process for all services of that panel) and returns the newest deployment of each service (status, commit subject, creation time, deployment id). The "Log" button reads that deployment's build log with `dokploy-panel <panel> deployment read-logs`.

### RAM

Used memory, polled every 10 seconds from `memory_pressure -Q` (macOS only): `RAM 66%` is 100 minus the "free percentage". Grey below 80 %, yellow from 80 %, red from 90 %. Where the command is missing or fails, the entry is left out without a message. Without Dokploy services only `RAM` appears.

Both live in one mod because Claude Code gives every plugin its own row in the band above the prompt.

## Structure

```
.claude-plugin/marketplace.json   marketplace "claude-code-mods"
dokploy-statusbar/
  .claude-plugin/plugin.json      manifest (name, version)
  hooks/register.tsx              the mod: panes, bands, commands, atoms
  hooks/*.ts                      pure logic (parsing, scanning) plus tests
  types/index.d.ts                state types per plugin
```

Mods use the `claude-code` mod API. Tests of the pure logic sit next to the code (`*.test.ts`); UI behavior can be tested with `claude-code/testing`.

## License

MIT, see [LICENSE](LICENSE).
