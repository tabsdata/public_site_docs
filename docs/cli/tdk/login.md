# tdk login

> Login to the Tabsdata Server

Source: https://docs.tabsdata.com/cli/tdk/login

Login to the Tabsdata Server

A service token does not log in: set TDK\_SERVER and TDK\_TOKEN instead (see 'tdk auth service-token --help').

```bash
tdk login \
  --format table \
  --server https://tabsdata.example.com \
  --user admin \
  --password tabsdata \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--server, -s` | string | Optional | URL of the Tabsdata Server. Defaults to the server set with 'tdk set --server'; will be prompted for it if neither is provided. A bare host means http:// on port 2457, and host:port http:// on that port; an http:// or https:// URL without a port means that scheme's (80 or 443). |
| `--user, -u` | string | Required | Username for the Tabsdata Server. Will be prompted for it if not provided. |
| `--password, -p` | string | Required | Password for the Tabsdata Server. Discouraged: a password on the command line stays in the shell history and is visible to other processes; let tdk prompt for it. Will be prompted for it if not provided. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
