# tdk collection enable

> Enables a collection

Source: https://docs.tabsdata.com/cli/tdk/collection/enable

Enables a collection

Its functions can be triggered again, and the cron and stream triggers of those that are enabled start; each function is left enabled or disabled as it was. Enabling an already-enabled collection does nothing.

```bash
tdk collection enable \
  --proj quickstart \
  --format table \
  --name sales_data \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--proj, -P` | string | Optional | Project to target; overrides the pinned project. Prompted for when a command needs one and neither is set. |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--name, -n` | string | Optional | Name of the collection to enable. Defaults to `<function pinned.<locals>.default at 0x103591440>`. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
