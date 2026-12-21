# tdk project disable

> Disables a project

Source: https://docs.tabsdata.com/cli/tdk/project/disable

Disables a project

Nothing in it can be triggered and its cron and stream triggers stop. What is already running goes on, and each collection and function stays enabled or disabled as it is. Disabling an already-disabled project does nothing.

```bash
tdk project disable \
  --format table \
  --name quickstart \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--name, -n` | string | Optional | Name of the project to disable. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
