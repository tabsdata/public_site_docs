# Stop a Server

> Explains how to stop a running Tabsdata server with `tdkserver stop` while keeping its registration, configuration, tables and functions, plus checking runs with `tdk fnrun list` and restarting after config changes.

Source: https://docs.tabsdata.com/server-admin/stop

`tdkserver stop` stops the services of a running instance. The instance keeps its configuration, tables and function code. [`tdkserver start`](https://docs.tabsdata.com/server-admin/start) brings it back up.

```bash
tdkserver stop --instance myinstance
```

The command shows the values it resolved and asks for confirmation. `--yes` skips the prompt.

caution

Stopping the instance stops its workers. A function run in progress does not finish. Its tables keep the version they had before the run. To check for runs in progress first:

```bash
tdk fnrun list --status running
```

## Restart

`tdkserver restart` stops and starts an instance in one command, such as after a configuration change:

```bash
tdkserver restart --instance myinstance
```

See [`tdkserver stop`](https://docs.tabsdata.com/cli/tdkserver/stop) and [`tdkserver restart`](https://docs.tabsdata.com/cli/tdkserver/restart) for every option.
