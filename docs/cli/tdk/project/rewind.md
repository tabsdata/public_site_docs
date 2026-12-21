# tdk project rewind

> Rewind a project in dev mode to before a plan, discarding it and every later plan

Source: https://docs.tabsdata.com/cli/tdk/project/rewind

Rewind a project in dev mode to before a plan, discarding it and every later plan

Dev mode is for a project under development, to run its functions, look at the result and start over; a project administrator turns it on with 'tdk project update --dev-mode'. A rewind discards the plan and every plan of the project triggered after it, in every collection, committed or not, however long ago they ran: unfinished runs are canceled and committed ones become Rewound, their data hidden for good. Functions, tables and collections stay as they are. 'tdk plan list' gives the plans newest first; '--dry-run' lists the plans and runs a rewind discards, changing nothing. Exports a subscriber delivered and stream offsets are not undone; the warnings name them. A rewind cannot be undone: without --confirm, the plans it discards are listed before the confirmation is asked for.

```bash
tdk project rewind \
  --proj quickstart \
  --format table \
  --plan pln-3f9a2b \
  --dry-run \
  --confirm delete \
  --profile production
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--proj, -P` | string | Optional | Project to target; overrides the pinned project. Prompted for when a command needs one and neither is set. |
| `-o, --format` | table \| json \| yaml | Optional | Output format. 'json' and 'yaml' give a listing as an array and table data as one object per row. |
| `--plan` | string | Optional | Rewind this plan and every plan of the project triggered after it. |
| `--dry-run` | flag | Optional | Show what the rewind would discard, changing nothing. |
| `--confirm` | string | Optional | Write 'rewind' to confirm. Without it, the plans the rewind discards are listed and the word is asked for. |
| `--profile` | string | Optional | Profile whose login and pinned project and collection this command uses; with no NAME, the default profile. Default: the profile set with 'tdk set --profile', else the default profile. |
