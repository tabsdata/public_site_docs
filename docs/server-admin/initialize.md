# Initialize a Server

> Covers `tdkserver init`, which writes an editable config folder under ~/.tabsdata/instances/<name> with default settings, using options like --instance and --provider, before creating and starting a server.

Source: https://docs.tabsdata.com/server-admin/initialize

`tdkserver init` writes the configuration folder of a new Tabsdata instance, filled with default values. Edit the files before you create the instance.

```bash
tdkserver init --instance myinstance --provider kminus
```

The folder is `~/.tabsdata/instances/myinstance/`. The configuration files to edit are under its `init/input` folder.

Values can also be set on the command line with `--config`, such as the LLM key of the instance's AI agent:

-   Anthropic
-   OpenAI

```bash
export ANTHROPIC_KEY=<key>
tdkserver init --instance myinstance --provider kminus --config anthropic-key=env:ANTHROPIC_KEY
```

```bash
export OPENAI_KEY=<key>
tdkserver init --instance myinstance --provider kminus --config openai-key=env:OPENAI_KEY
```

`tdkserver init` takes the same `--provider`, `--config` and `--requirements` options as `tdkserver quickstart`. See [Quickstart a Server](https://docs.tabsdata.com/server-admin/quickstart#options).

## Next

1.  [Create a Server](https://docs.tabsdata.com/server-admin/create) from the configuration folder.
2.  [Start a Server](https://docs.tabsdata.com/server-admin/start).

note

For AWS EKS, the database, storage and cluster values are set at this step. See [Install Tabsdata on AWS EKS](https://docs.tabsdata.com/server-admin/eks-install).

See [`tdkserver init`](https://docs.tabsdata.com/cli/tdkserver/init) for every option.
