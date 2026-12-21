# tdk project enable

> Enables a project

Source: https://docs.tabsdata.com/cli/tdk/project/enable

Enables a project

Its functions can be triggered again, and the cron and stream triggers of the enabled functions of its enabled collections start; each collection and function is left enabled or disabled as it was. Enabling an already-enabled project does nothing.

```bash
tdk project enable \
  --format table \
  --name quickstart \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--name, -n` | string | Optional | Name of the project to enable. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
