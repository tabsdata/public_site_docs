# tdkserver accesses

> List the network accesses of a tabsdata instance, each endpoint with its approval, where its provider keeps them

Source: https://docs.tabsdata.com/cli/tdkserver/accesses

List the network accesses of a tabsdata instance, each endpoint with its approval, where its provider keeps them

```bash
tdkserver accesses \
  --instance tabsdata \
  --accept-terms yes \
  --verbose \
  --keep-progress true
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--instance` | string | Optional | Registered instance name. When omitted, the set default instance is used; when no instance is set, the 'tabsdata' instance is used. |
| `--accept-terms` | string | Optional | Accept or decline the license terms without interactive prompt \[y/yes/n/no\]. |
| `--verbose` | flag | Optional | Show the output of each step that this command runs. |
| `--keep-progress` | true \| false | Optional | Keep the progress line of each step that this command runs, instead of clearing it when the step finishes \[true/false\]. Defaults to `true`. |
