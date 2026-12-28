# Start a Server

> Describes starting a Tabsdata server instance with the `tdkserver start` command, including the `--instance` option, after an instance has been built by `tdkserver create`.

Source: https://docs.tabsdata.com/server-admin/start

`tdkserver start` starts the services of an instance that [`tdkserver create`](https://docs.tabsdata.com/server-admin/create) built, or that was stopped.

```bash
tdkserver start --instance myinstance
```

Check that its workloads are running, then log in:

```bash
tdkserver status --instance myinstance
tdk login --server localhost --user admin --password tabsdata
```

See [`tdkserver start`](https://docs.tabsdata.com/cli/tdkserver/start) for every option.
