# tdk collection disable

> Disables a collection

Source: https://docs.tabsdata.com/cli/tdk/collection/disable

Disables a collection

None of its functions can be triggered, by hand or by another function, and their cron and stream triggers stop. What is already running goes on, and each function stays enabled or disabled as it is. Disabling an already-disabled collection does nothing.

```bash
tdk collection disable \
  --proj quickstart \
  --format table \
  --name sales_data \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--proj, -P` | string | Optional | Project to target; overrides the pinned project. Prompted for when a command needs one and neither is set. |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--name, -n` | string | Optional | Name of the collection to disable. Defaults to `<function pinned.<locals>.default at 0x1035914e0>`. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
