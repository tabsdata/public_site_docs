# tdkserver unset

> Unset a session setting

Source: https://docs.tabsdata.com/cli/tdkserver/unset

Unset a session setting

```bash
tdkserver unset \
  --instance \
  --provider \
  --context \
  --kubeconfig \
  --namespace \
  --application \
  --connection \
  --save \
  --details \
  --autoconfirm \
  --accept-terms yes \
  --verbose \
  --keep-progress true
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--instance` | flag | Optional |  |
| `--provider` | flag | Optional |  |
| `--context` | flag | Optional | Forget the value set for --context. Applies to: eks, aks, gke. |
| `--kubeconfig` | flag | Optional | Forget the value set for --kubeconfig. Applies to: eks, aks, gke. |
| `--namespace` | flag | Optional | Forget the value set for --namespace. Applies to: eks, aks, gke. |
| `--application` | flag | Optional | Forget the value set for --application. Applies to: snowapp. |
| `--connection` | flag | Optional | Forget the value set for --connection. Applies to: snowapp. |
| `--save` | flag | Optional |  |
| `--details` | flag | Optional |  |
| `--autoconfirm` | flag | Optional |  |
| `--accept-terms` | string | Optional | Accept or decline the license terms without interactive prompt \[y/yes/n/no\]. |
| `--verbose` | flag | Optional | Show the output of each step that this command runs. |
| `--keep-progress` | true \| false | Optional | Keep the progress line of each step that this command runs, instead of clearing it when the step finishes \[true/false\]. Defaults to `true`. |
