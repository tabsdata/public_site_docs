# tdk connection sample

> Read sample rows of a catalog entity. The server reads them from the

Source: https://docs.tabsdata.com/cli/tdk/connection/sample

Read sample rows of a catalog entity. The server reads them from the

external system and returns them, never stores them, and audit-logs each read

```bash
tdk connection sample \
  --proj quickstart \
  --entity entity-example \
  --name sales_data \
  --len 20 \
  --format table \
  --browse \
  --wrap \
  --max-width max_width-example \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--proj, -P` | string | Optional | Project to target; overrides the pinned project. Prompted for when a command needs one and neither is set. |
| `--entity` | string | Required | Catalog entity to read rows of (see 'tdk connection entities'). |
| `--name, -n` | string | Optional | Name of the source/destination collection whose connection to use. Default: the pinned collection. Defaults to `<function pinned.<locals>.default at 0x10b715940>`. |
| `--len` | string | Optional | Rows to read. Defaults to `20`. |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--browse, --print` | flag | Optional | Open the table in a viewer that scrolls both ways, or print it and return. |
| `--wrap` | flag | Optional | Show every value whole, wrapping long and multi-line values inside their column instead of cutting them. |
| `--max-width` | string | Optional | Maximum width of each column, in characters; longer values are cut and end in '…'. Use 0 for no limit. Defaults to the width each table sets. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
