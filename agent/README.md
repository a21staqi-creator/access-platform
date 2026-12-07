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

## systemd deployment
Copy `access-agent.service.example` to `/etc/systemd/system/access-agent.service`, create `/etc/access-agent/access-agent.env` with the variables above, restrict it to root (`chmod 600`), then enable the service using systemd. The service runs as root only to read host inventory; it has no command endpoint and does not mutate VPN services.

## Detection limits
- A binary can be detected while its service is stopped. State is reported as `detected` unless an allowlisted service check or WireGuard interface probe confirms it is running.
- Unit names vary between distributions and installations. Treat missing service matches as unknown, not proof of absence.
- CPU is sampled from Linux `/proc/stat`; memory from `/proc/meminfo`; disk from filesystem stats.
- The Agent reports only bounded names, versions, state and metrics. It does not collect VPN client credentials, private keys, traffic destinations, user activity or configuration files.
