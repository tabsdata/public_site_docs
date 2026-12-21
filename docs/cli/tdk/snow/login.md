# tdk snow login

> Sign in to tabsdata running as a Snowflake Native App

Source: https://docs.tabsdata.com/cli/tdk/snow/login

Sign in to tabsdata running as a Snowflake Native App

The sign-in opens a browser, so a person runs it, in a terminal. A program sets TDK\_AUTH=snow, TDK\_SERVER to the endpoint and TDK\_TOKEN to a programmatic access token instead.

```bash
tdk snow login \
  --format table \
  --server https://tabsdata.example.com \
  --account account-example \
  --port 8765 \
  --timeout 300 \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--server, -s` | string | Optional | The app's endpoint URL, as SHOW ENDPOINTS shows it. Defaults to TDK\_SERVER, then 'tdk set --server'; asked for otherwise. |
| `--account, -a` | string | Optional | The Snowflake account, as <orgname>-<account\_name>. Reads SNOWFLAKE\_ACCOUNT; asked for otherwise. |
| `--port` | string | Optional | The local port Snowflake redirects the browser sign-in to. Defaults to `8765`. |
| `--timeout` | string | Optional | Seconds to wait for the browser sign-in. Defaults to `300`. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
