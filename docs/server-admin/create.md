# Create a Server

> Covers `tdkserver create --instance`, which builds a server instance from the init config folder, setting the LLM API key, port assignment with `--port`, and checking with `tdkserver list`.

Source: https://docs.tabsdata.com/server-admin/create

`tdkserver create` builds a Tabsdata instance from the configuration folder that [`tdkserver init`](https://docs.tabsdata.com/server-admin/initialize) wrote. `--instance` names that folder.

```bash
tdkserver create --instance myinstance
```

The instance is created stopped. `tdkserver list` shows it with its state and status.

```bash
tdkserver list
```

## Ports

Every service of the instance takes a port, numbered up from one base port. `--port` sets the base port. It defaults to `2457`.

```bash
tdkserver create --instance myinstance --port 3000
```

note

Two instances on one machine need base ports far enough apart that their ranges do not overlap.

## Next

[Start a Server](https://docs.tabsdata.com/server-admin/start). An instance keeps its configuration across stops and starts. It is created once.

See [`tdkserver create`](https://docs.tabsdata.com/cli/tdkserver/create) for every option.
