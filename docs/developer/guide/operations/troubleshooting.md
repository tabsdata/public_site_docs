# Troubleshooting

> How to find out why a tdk command or a function run failed, and how to rerun it once it is fixed.

Source: https://docs.tabsdata.com/developer/guide/operations/troubleshooting

A problem in Tabsdata shows up either as a failed `tdk` command on your machine or as a failed function run on the server. `tdk doctor` and `tdk status` check the machine and its connection to the server. `tdk plan diagnose` and `tdk fnrun diagnose` explain a failed run.

## Check your machine

`tdk doctor` checks that the machine is ready to develop and register functions:

| Check | What it checks |
| --- | --- |
| `python` | The local Python version is one the server accepts. |
| `server` | The server can be reached. Its version matches the local `tdk`. |
| `login` | The profile is logged in. |
| `venv` | `tdk` runs inside a virtual environment. |
| `uv` | `uv` is installed. |
| `connectors` | A connector package is installed for every connection type the project's collections use. |

Each failed check comes with the fix to apply. `tdk doctor` exits with `1` when a check fails. A warning does not fail it.

```bash
# run every check
tdk doctor

# skip the checks that need the server: server, login and connectors
tdk doctor --offline

# run one check
tdk doctor --check venv
```

## Check the connection to the server

`tdk status` shows the profile, server, credential and user a command runs under. It also shows the server's health and database latency, its Tabsdata version and provider, and whether the local `tdk` matches the server's version. Without a login, it shows the connection and fails.

```bash
tdk status
```

## Find out why a run failed

A failed function run leaves its plan stalled. The runs that depend on it are put on hold. Work from the plan down to the run:

1.  List the plans that did not succeed:
    
    ```bash
    tdk plan list --health error
    ```
    
2.  Diagnose the plan. `tdk plan diagnose` reads statuses, not logs. It lists the failed and retrying function runs, first failure first, with the held runs each one blocks. It names the root cause, the earliest failure, with the command that diagnoses it.
    
    ```bash
    tdk plan diagnose --plan pln-3f9a2b
    ```
    
3.  Diagnose the function run. `tdk fnrun diagnose` reads the log of the run's latest worker and reports its error signature. It also shows the function's last success and whether the code changed since. For a run on hold, it lists the failed runs that block it.
    
    ```bash
    tdk fnrun diagnose --fnrun fnr-27ac91
    ```
    
4.  Read the full logs when the diagnosis is not enough. A function run has one worker per attempt.
    
    ```bash
    # the logs of the run's workers, newest first
    tdk fnrun logs --fnrun fnr-27ac91 --all
    
    # the last 100 lines of one worker's log, printed as it grows
    tdk worker logs --worker wkr-5e21f0 --tail 100 --follow
    ```
    

To reproduce a failure in a transformer or a subscriber without the server, run the function on your machine with the same data. See [Testing Functions](https://docs.tabsdata.com/developer/guide/functions/testing).

## Rerun after a fix

`tdk fnrun recover` reschedules the failed and held function runs of a run's transaction. Each one runs again with the function version its plan pinned, plus that version's latest patch.

```bash
tdk fnrun recover --fnrun fnr-27ac91 --wait
```

A planned run keeps the function version it was planned with. A new version registered with `tdk fn update` does not reach it. To change the code a planned run executes, register a patch of its version with `tdk fn patch`, then recover the run.

`tdk fnrun replay` runs a finished function run again, against the latest patch of its version. The run's outputs stay those of the previous attempt until the new attempt succeeds.

```bash
tdk fnrun replay --fnrun fnr-27ac91 --wait
```

With `--wait`, both commands wait for the run to end. They exit with `8` when a function run does not succeed.

## tdk exit codes

| Code | Meaning |
| --- | --- |
| `0` | The command succeeded. |
| `1` | The command failed. For example, the server returned an error or could not be reached, a `tdk doctor` check failed, or the local `tdk` does not match the server's version. |
| `2` | The command was not used correctly. For example, a required argument is missing, or no project is set. |
| `3` | No login, or the login expired. Run `tdk login` again, or set a new service token. |
| `4` | The user lacks the permission the command needs, or the command cannot run with a service token. See [Users and Permissions](https://docs.tabsdata.com/developer/guide/users-and-permissions). |
| `5` | The object the command names was not found. |
| `6` | The command conflicts with an object that already exists. |
| `7` | `--timeout` ran out while the command waited. |
| `8` | A function run the command waited for did not succeed. |

## Contact support

If a run still fails, see [Contact Support](https://docs.tabsdata.com/developer/guide/operations/contact-support). Include the output of `tdk status` and of `tdk fnrun diagnose` for the failed run.
