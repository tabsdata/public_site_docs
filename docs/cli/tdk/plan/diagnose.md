# tdk plan diagnose

> Show what to check in a plan that did not succeed.

Source: https://docs.tabsdata.com/cli/tdk/plan/diagnose

Show what to check in a plan that did not succeed.

Reads statuses, not logs. Reports the failed and retrying function runs, first failure first, each with its latest worker, the held runs it blocks and the argv that diagnoses it ('tdk fnrun diagnose', which reads its log and says why it failed and how to repair it); then the held runs with the failed runs that block them; and the root cause, the earliest failure. '--max-result' and '--cursor' page the failed and held runs. Exits 0 whenever the diagnosis is produced; the verdict is the plan's 'health'. A plan that is not found exits 5.

```bash
tdk plan diagnose \
  --plan pln-3f9a2b \
  --max-result 100 \
  --cursor cursor-example \
  --format table \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--plan` | string | Required | ID of the plan to diagnose. |
| `--max-result` | string | Optional | Maximum number of rows to list. Use 0 for no limit, or for the most a program running tdk allows. Defaults to `100`. |
| `--cursor` | string | Optional | Continue a listing from the 'next' cursor it returned, with the same filters and order. |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
