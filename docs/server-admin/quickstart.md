# Quickstart a Server

> Quickstart a Tabsdata server with `tdkserver quickstart`, covering the default kminus, eks, aks and gke providers, the `--config`, `--fill` and `--yes` options, and login.

Source: https://docs.tabsdata.com/server-admin/quickstart

`tdkserver quickstart` initializes, creates and starts a Tabsdata instance in one command, with the default configuration. It takes about 30 seconds.

```bash
tdkserver quickstart
```

Pass the LLM key of the instance's AI agent with `--config`:

-   Anthropic
-   OpenAI

```bash
export ANTHROPIC_KEY=<key>
tdkserver quickstart --config anthropic-key=env:ANTHROPIC_KEY
```

```bash
export OPENAI_KEY=<key>
tdkserver quickstart --config openai-key=env:OPENAI_KEY
```

Then log in. The UI is at [http://localhost:2457/login](http://localhost:2457/login).

```bash
tdk login --server localhost --user admin --password tabsdata
```

## Check the instance

```bash
# every instance on this machine, with its state, status and URL
tdkserver list

# the running workloads of an instance
tdkserver status --instance tabsdata
```

tip

Every `tdkserver` command that acts on an instance takes `--instance`. Without it, the instance is `tabsdata`.

## Options

| Option | Use |
| --- | --- |
| `--instance` | Name of the instance. Defaults to `tabsdata`. |
| `--provider` | Where the instance runs: `kminus` for this machine, or `eks`, `aks` or `gke` for a cloud cluster. A cloud provider also needs `--kubeconfig`, `--context` or `--current`. |
| `--port` | First port of the instance's services. The others follow it. Defaults to `2457`. |
| `--config` | Sets a value of the instance configuration, as `ADDRESS=VALUE` or `@FILE`. Repeat it for several values. A value that starts with `env:` is read from an environment variable. |
| `--requirements` | A pip requirements file with packages to add to every virtual environment of the instance, such as a database driver. See [Installing Third-Party Database Drivers](https://docs.tabsdata.com/server-admin/third-party-database-drivers). |
| `--fill` | Opens the provider's configuration stub in an editor before anything is created. Needs an interactive terminal. |
| `--yes` | Skips the confirmation prompt. |

```bash
# more memory for the service pod
tdkserver quickstart --config tabsdata:pods.service.resources.memory=8Gi

# a custom Python package index
tdkserver quickstart --config tabsdata:pods.global.envs.UV_INDEX=http://localhost:8000/+simple

# a GKE cluster, with the configuration filled in an editor first
tdkserver quickstart --provider gke --current --fill

# a GKE cluster, unattended, from a filled stub
tdkserver stubs
tdkserver quickstart --provider gke --context my-gke-context --config @settings.yaml --yes
```

`tdkserver stubs` copies the configuration stubs of every provider into the Tabsdata home folder. Fill one in and pass it with `--config @FILE`.

note

If `quickstart` fails, the partial instance is moved to the trash.

To set the configuration yourself before the instance is created, run the three steps one at a time: [Initialize a Server](https://docs.tabsdata.com/server-admin/initialize), [Create a Server](https://docs.tabsdata.com/server-admin/create) and [Start a Server](https://docs.tabsdata.com/server-admin/start).

See [`tdkserver quickstart`](https://docs.tabsdata.com/cli/tdkserver/quickstart) for every option.
