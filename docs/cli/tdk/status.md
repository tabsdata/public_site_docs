# tdk status

> Show the connection, server health and runtime

Source: https://docs.tabsdata.com/cli/tdk/status

Show the connection, server health and runtime

Reports the profile, server, credential and user this invocation runs under; the server's health and database latency; its tabsdata version, provider, Python versions and instance; and whether this tdk matches the server's version. Without a login it shows the connection and fails.

```bash
tdk status \
  --format table \
  --browse \
  --wrap \
  --max-width max_width-example \
  --manifest \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--browse, --print` | flag | Optional | Open the table in a viewer that scrolls both ways, or print it and return. |
| `--wrap` | flag | Optional | Show every value whole, wrapping long and multi-line values inside their column instead of cutting them. |
| `--max-width` | string | Optional | Maximum width of each column, in characters; longer values are cut and end in '…'. Use 0 for no limit. Defaults to the width each table sets. |
| `--manifest` | flag | Optional | Also show the build manifest: the branch, tag and commit of each repository the server was built from. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
