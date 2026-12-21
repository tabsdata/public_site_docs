# tdk endpoints

> List the network endpoints of the instance, of the projects you can view

Source: https://docs.tabsdata.com/cli/tdk/endpoints

List the network endpoints of the instance, of the projects you can view

and of their connections, with whether functions may reach each

```bash
tdk endpoints \
  --proj quickstart \
  --coll sales_data \
  --format table \
  --browse \
  --wrap \
  --max-width max_width-example \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--proj, -P` | string | Optional | Only the instance's endpoints and those of this project and its connections. Default: every project you can view. |
| `--coll, -c` | string | Optional | With --proj, only the connection of this collection of the project. |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--browse, --print` | flag | Optional | Open the table in a viewer that scrolls both ways, or print it and return. |
| `--wrap` | flag | Optional | Show every value whole, wrapping long and multi-line values inside their column instead of cutting them. |
| `--max-width` | string | Optional | Maximum width of each column, in characters; longer values are cut and end in '…'. Use 0 for no limit. Defaults to the width each table sets. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
