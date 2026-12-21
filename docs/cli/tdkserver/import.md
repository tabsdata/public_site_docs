# tdkserver import

> Register on this machine a tabsdata instance created elsewhere, to manage it

Source: https://docs.tabsdata.com/cli/tdkserver/import

Register on this machine a tabsdata instance created elsewhere, to manage it

```bash
tdkserver import \
  --instance tabsdata \
  --provider kminus \
  --loglevel info \
  --context docker-desktop \
  --current \
  --kubeconfig ~/.kube/config \
  --namespace tabsdata \
  --application application-example \
  --connection connection-example \
  --save true \
  --details true \
  --yes true \
  --accept-terms yes \
  --verbose \
  --keep-progress true
```

| Flag | Type | Required | Description |
| --- | --- | --- | --- |
| `--instance` | string | Optional | Name the imported instance takes on this machine. Defaults to 'tabsdata'. It names the instance in every other tdkserver command, and needs not be the name it was created with. |
| `--provider` | kminus \| eks \| aks \| gke | Optional | Provider of the cluster: 'kminus' for Tabsdata Kminus, 'eks' for AWS EKS, 'aks' for Azure AKS, 'gke' for Google GKE, 'snowapp' for Snowflake Native App. When unspecified, the value from the active tabsdata session is taken; when no active tabsdata session is set, this argument is required. |
| `--loglevel` | trace \| debug \| info \| warn \| error | Optional | Log level for the kminus orchestrator and pod runner. Defaults to 'debug'. Applies to: kminus. |
| `--context` | string | Optional | Name of the kubeconfig context to use. The context must reach a cluster run by the platform of --provider, as told by the provider ID of its nodes; a context of another platform is rejected. Mutually exclusive with --current. Composes with --kubeconfig. Applies to: eks, aks, gke. |
| `--current` | flag | Optional | Use the current-context entry of the kubeconfig file. As with --context, it must reach a cluster run by the platform of --provider. Mutually exclusive with --context. Composes with --kubeconfig. Applies to: eks, aks, gke. |
| `--kubeconfig` | string | Optional | Path to a kubeconfig file. When unspecified, the file pointed to by the KUBECONFIG environment variable, or ~/.kube/config, is used. Composes with --context and --current. Applies to: eks, aks, gke. |
| `--namespace` | string | Optional | Namespace for the instance. Overrides the namespace defined in the kubeconfig context. When neither is set, the kubernetes default namespace is used. Applies to: eks, aks, gke. |
| `--application` | string | Optional | Name of the Tabsdata application in the Snowflake account, as given when it was installed. Applies to: snowapp. |
| `--connection` | string | Optional | Name of the Snowflake CLI connection to the account where Tabsdata is installed. The connection must already work: 'snow connection test -c <name>' succeeds. Every Snowflake call goes through the Snowflake CLI with this connection. Applies to: snowapp. |
| `--save` | true \| false | Optional | Copy the files the provider uses to reach its orchestration platform into the instance folder so the instance is self-contained. |
| `--details` | true \| false | Optional | Show the summary of resolved values before importing the instance. Defaults to 'true'. Pass '--details false' to skip the summary. |
| `-y, --yes` | true \| false | Optional | Skip the interactive confirmation prompt and proceed immediately. |
| `--accept-terms` | string | Optional | Accept or decline the license terms without interactive prompt \[y/yes/n/no\]. |
| `--verbose` | flag | Optional | Show the output of each step that this command runs. |
| `--keep-progress` | true \| false | Optional | Keep the progress line of each step that this command runs, instead of clearing it when the step finishes \[true/false\]. Defaults to `true`. |
