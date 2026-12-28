# Delete a Server

> Deletes a local kminus server instance with `tdkserver trash`, covering the stop and confirmation steps, the irreversible data loss, and the EKS exception.

Source: https://docs.tabsdata.com/server-admin/delete

warning

Deleting an instance removes everything it holds: its projects, tables and every version of their data, function code and execution history. To keep a table, write it to an external system with a subscriber first. See [Subscribers](https://docs.tabsdata.com/guide/functions/subscribers).

`tdkserver trash` removes an instance that runs on this machine. It stops the instance if it is running, then moves the instance folder to the trash.

```bash
tdkserver trash --instance myinstance
```

`tdkserver delete` deletes the resources of an instance. With `--trash true`, it also moves the instance folder to the trash.

```bash
tdkserver delete --instance myinstance --trash true
```

Both commands show what they are about to remove and ask for confirmation. Check the instance name before you confirm.

`tdkserver list` no longer shows the instance. Its name can be used again.

See [`tdkserver trash`](https://docs.tabsdata.com/cli/tdkserver/trash) and [`tdkserver delete`](https://docs.tabsdata.com/cli/tdkserver/delete) for every option.
