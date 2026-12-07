# ACCESS Read-only Node Agent

This Node.js 20+ agent reports inventory and resource metrics to ACCESS. It does not install, update, restart, configure, or remove VPN software. It never accepts commands from the API.

## Required environment
- `ACCESS_API_URL`: HTTPS API origin, e.g. your deployed ACCESS API hostname.
- `ACCESS_NODE_ID`: node UUID returned when an administrator creates a node.
- `ACCESS_AGENT_TOKEN`: one-time token returned by the node creation/rotation endpoint.
- `ACCESS_AGENT_INTERVAL_MS`: optional heartbeat interval; minimum 30 seconds, default 60 seconds.

Store the token in a root-readable environment file or your secret manager. Do not commit it, put it in shell history, or expose it in frontend configuration.

## Local smoke test
```bash
node --version
ACCESS_API_URL=https://YOUR_API_HOST ACCESS_NODE_ID=YOUR_NODE_UUID ACCESS_AGENT_TOKEN=YOUR_ONE_TIME_TOKEN node agent.mjs
```

## Automated Debian/Ubuntu installation

After the repository is public and the ACCESS API is deployed, create a node in the ACCESS admin UI and run this command on the target VPS (Termux users should SSH into the VPS first):

```bash
curl -fsSL https://raw.githubusercontent.com/a21staqi-creator/access-platform/main/scripts/install-readonly-agent.sh | sudo bash
```

The installer requires Node.js 20+, Git and systemd. It prompts for the API URL and node ID, then reads the one-time token without echoing it. It installs the Agent as the unprivileged `access-agent` user. Review the script before execution. The installer does not install or configure VPN software, firewall rules or tunnels.

## Manual systemd deployment

For manual deployment, copy the reviewed `agent/` files to `/opt/access-agent`, create `/etc/access-agent/access-agent.env`, and use `access-agent.service.example` as a starting point. The example unit runs with a dedicated unprivileged account when installed by the script. Keep the environment file readable only by root and the service group (mode `0640`); never commit credentials.

## Detection limits
- A binary can be detected while its service is stopped. State is reported as `detected` unless an allowlisted service check or WireGuard interface probe confirms it is running.
- Unit names vary between distributions and installations. Treat missing service matches as unknown, not proof of absence.
- CPU is sampled from Linux `/proc/stat`; memory from `/proc/meminfo`; disk from filesystem stats.
- The Agent reports only bounded names, versions, state and metrics. It does not collect VPN client credentials, private keys, traffic destinations, user activity or configuration files.
