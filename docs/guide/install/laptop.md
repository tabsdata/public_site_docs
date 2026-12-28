# Install Tabsdata on Your Laptop

> Install Tabsdata and run a local Tabsdata Server on your laptop with k-minus.

Source: https://docs.tabsdata.com/guide/install/laptop

Deploy a Tabsdata Server on your Machine in under 5 minutes.

Tabsdata is published as a python package, installable with `pip`

Requirements

-   Machine with a supported OS
    -   Linux (x86)
    -   macOS (Apple Silicon/ARM64)
    -   Windows (x86)
-   **Python 3.12.13**
-   An LLM API key from **Anthropic** or **OpenAI (Required for AI features)**

### Create a Python virtual environment

Using a virtual environment provides a layer of isolation and prevents interference from other python environments on your machine.

-   macOS / Linux
-   Windows (PowerShell)

-   conda
-   uv
-   pyenv
-   venv

```bash
conda create -n tabsdata python=3.12 -y
conda activate tabsdata
```

```bash
uv venv --python 3.12.13 .venv
source .venv/bin/activate
```

```bash
pyenv install 3.12.13
pyenv local 3.12.13
python -m venv .venv
source .venv/bin/activate
```

```bash
python3 -m venv .venv
source .venv/bin/activate
```

-   conda
-   uv
-   pyenv
-   venv

```powershell
conda create -n tabsdata python=3.12 -y
conda activate tabsdata
```

```powershell
uv venv --python 3.12.13 .venv
.venv\Scripts\activate
```

```powershell
pyenv install 3.12.13
pyenv local 3.12.13
python -m venv .venv
.venv\Scripts\activate
```

```powershell
python -m venv .venv
.venv\Scripts\activate
```

### Install Tabsdata

-   pip
-   uv

```bash
pip install tabsdata==2.6.0
```

```bash
uv pip install tabsdata==2.6.0
```

Yanked dependencies

uv does not install a yanked package version unless the command names that version. If one of Tabsdata's dependencies was yanked from PyPI after that Tabsdata version was released, `uv pip install tabsdata==2.6.0` fails with `No solution found`. Install with `pip install` instead. You can also add the yanked version to the uv command:

```bash
uv pip install tabsdata==2.6.0 <package>==<version>
```

### Set LLM key as environment variable in terminal

-   macOS / Linux
-   Windows (PowerShell)

-   Anthropic
-   OpenAI

```bash
export ANTHROPIC_KEY="sk-ant-..."
```

```bash
export OPENAI_KEY="sk-..."
```

-   Anthropic
-   OpenAI

```powershell
$env:ANTHROPIC_KEY = "sk-ant-..."
```

```powershell
$env:OPENAI_KEY = "sk-..."
```

### Start the Tabsdata server

`tdkserver quickstart` initializes and deploys a Tabsdata Instance. The command should take around 30 seconds to fully execute.

-   Anthropic
-   OpenAI

```bash
tdkserver quickstart --config anthropic-key=env:ANTHROPIC_KEY
```

```bash
tdkserver quickstart --config openai-key=env:OPENAI_KEY
```

Some Notes on Tabsdata Server Providers

Tabsdata runs on Kubernetes, and this install uses `kminus`: a lightweight provider that runs pods as native processes in your Python environment instead of Docker containers, so it needs no root or administrator access. See [Initialize a Server](#initialize-a-server) for the full lifecycle. Tabsdata can also be installed on AWS EKS, Azure AKS, Google GKE or Snowflake.

Installing Third-party Database Drivers

If you plan to use the MySQL connector with a `mysql+mysqlconnector://` URI, or the SQL Server connector, they need a database driver that Tabsdata cannot redistribute. Please review [Installing Third-Party Database Drivers](https://docs.tabsdata.com/server-admin/third-party-database-drivers) for more information.

### Check Tabsdata server status

View all your Tabsdata Instances

```bash
tdkserver list
```

Output

```
Instances
┌──────────┬──────────────────────────────────────────────────┬──────────┬─────────┬─────────┬─────────┬─────────────────┬───────────────┬───────────────────────┐
│ Name     │ Folder                                           │ Provider │ Version │ State   │ Status  │ API Server Port │ Database Port │ API Server URL        │
├──────────┼──────────────────────────────────────────────────┼──────────┼─────────┼─────────┼─────────┼─────────────────┼───────────────┼───────────────────────┤
│ tabsdata │ ~/.tabsdata/instances/tabsdata                   │ kminus   │ 2.5.0   │ created │ Running │ 2457            │ 2460          │ http://localhost:2457 │
└──────────┴──────────────────────────────────────────────────┴──────────┴─────────┴─────────┴─────────┴─────────────────┴───────────────┴───────────────────────┘
```

View the status of the Tabsdata Instance you just deployed.

```bash
tdkserver status
```

Output

```
Deployments
┌──────────────────────┬─────────┬───────┬─────┐
│ Name                 │ Status  │ Ready │ Age │
├──────────────────────┼─────────┼───────┼─────┤
│ srv-aiagent          │ Running │ 1/1   │ 1m  │
│ srv-aitdk            │ Running │ 1/1   │ 1m  │
│ srv-apiserver        │ Running │ 1/1   │ 1m  │
│ srv-catalog-classify │ Running │ 1/1   │ 1m  │
│ srv-database         │ Running │ 1/1   │ 1m  │
│ srv-embedder         │ Running │ 1/1   │ 1m  │
└──────────────────────┴─────────┴───────┴─────┘

Pods
┌───────────────────────────────────────┬─────────┬───────┬─────┐
│ Name                                  │ Status  │ Ready │ Age │
├───────────────────────────────────────┼─────────┼───────┼─────┤
│ srv-aiagent-6c9697fcc4-2wl6n          │ Running │ 1/1   │ 1m  │
│ srv-aitdk-6b8b6764c-8wlzt             │ Running │ 1/1   │ 1m  │
│ srv-apiserver-597b4799cf-x6btf        │ Running │ 1/1   │ 1m  │
│ srv-catalog-classify-587769cd89-cnr8d │ Running │ 1/1   │ 1m  │
│ srv-database-8448f99777-8tsbj         │ Running │ 1/1   │ 1m  │
│ srv-embedder-5d7b9bcc7c-xg977         │ Running │ 1/1   │ 1m  │
└───────────────────────────────────────┴─────────┴───────┴─────┘

CronJobs
No rows found.

Jobs
┌────────────────┬──────────┬─────────────┬─────┐
│ Name           │ Status   │ Completions │ Age │
├────────────────┼──────────┼─────────────┼─────┤
│ ini-inspector  │ Complete │ 1/1         │ 1m  │
│ ini-venvloader │ Complete │ 1/1         │ 1m  │
└────────────────┴──────────┴─────────────┴─────┘
```

tip

`tdkserver` commands usually require an `--instance` flag that specifies the specific instance you want to interact with. If no `--instance` flag is passed, Tabsdata defaults the instance name to `tabsdata`

### Log in

```bash
tdk login --server localhost --user admin --password tabsdata
```

Or access the UI at [http://localhost:2457/login](http://localhost:2457/login)

Next: [Configure Your AI Agent](https://docs.tabsdata.com/guide/connect-agent). Install the Tabsdata skill for your coding agent, then run your first pipeline.

## Upgrade Tabsdata

To upgrade Tabsdata, follow the steps below:

### Create a new virtual environment

-   macOS / Linux
-   Windows (PowerShell)

-   conda
-   uv
-   pyenv
-   venv

```bash
conda create -n tabsdata-new python=3.12 -y
conda activate tabsdata-new
```

```bash
uv venv --python 3.12.13 .venv-new
source .venv-new/bin/activate
```

```bash
pyenv install 3.12.13
pyenv local 3.12.13
python -m venv .venv-new
source .venv-new/bin/activate
```

```bash
python3 -m venv .venv-new
source .venv-new/bin/activate
```

-   conda
-   uv
-   pyenv
-   venv

```powershell
conda create -n tabsdata-new python=3.12 -y
conda activate tabsdata-new
```

```powershell
uv venv --python 3.12.13 .venv-new
.venv-new\Scripts\activate
```

```powershell
pyenv install 3.12.13
pyenv local 3.12.13
python -m venv .venv-new
.venv-new\Scripts\activate
```

```powershell
python -m venv .venv-new
.venv-new\Scripts\activate
```

### Install the new version of Tabsdata

-   pip
-   uv

```bash
pip install tabsdata==2.6.0
```

```bash
uv pip install tabsdata==2.6.0
```

Yanked dependencies

uv does not install a yanked package version unless the command names that version. If one of Tabsdata's dependencies was yanked from PyPI after that Tabsdata version was released, `uv pip install tabsdata==2.6.0` fails with `No solution found`. Install with `pip install` instead. You can also add the yanked version to the uv command:

```bash
uv pip install tabsdata==2.6.0 <package>==<version>
```

### Upgrade your Tabsdata Server

From the new virtual environment, run:

```bash
tdkserver upgrade --apply true
```

## Initialize a Server

`tdkserver init` produces an editable config folder for a Tabsdata instance within `~/.tabsdata`, pre-filled with default values.

### Initialize an instance

```bash
tdkserver init --instance myinstance --provider kminus
```

Output

```
About to initialize tabsdata instance:
- instance.....: myinstance
- provider.....: kminus
- log level....: debug (default)
Proceed with the initialization? [y/yes/n/no]: y
▶ Creating tabsdata instance folder                                                                                            
✔ Created tabsdata instance folder at ~/.tabsdata/instances/myinstance (0s)                               
▶ Initializing tabsdata templates                                                                                            
✔ Initialized tabsdata templates in ~/.tabsdata/instances/myinstance/init/input (0s)                      
▶ Writing tabsdata instance settings                                                                                           
✔ Wrote tabsdata instance settings (0s)                                                                                       
Initialized tabsdata instance 'myinstance'.
- state........: initialized
- version......: 2.0.0
- log level....: debug
- provider.....: kminus
- instance name: myinstance
- kubeconfig...: ~/.tabsdata/instances/myinstance/cluster/config/kubeconfig.yaml
- namespace....: default

╭─────────────────────────────────────────────────────────────────────╮
│ Inspect and edit the config in the instance's init folder, then run │
│ 'tdkserver create --instance myinstance' to create the instance.    │
╰─────────────────────────────────────────────────────────────────────╯
```

The config folder is written to `~/.tabsdata/instances/myinstance/`.

The default configuration is what is used by `tdkserver quickstart` which bundles initializing, creating, and starting a server

Edit the config files the command produced, if you need to change anything.

## Create a Server

After [initializing](#initialize-a-server) a server, `tdkserver create` builds an instance from the config folder that [`tdkserver init`](#initialize-a-server) produced.

Step 1Set the LLM API key

`tdkserver create` builds the aiagent pod, so the LLM key has to be in the environment before running it, not before [`tdkserver init`](#initialize-a-server):

-   Anthropic
-   OpenAI

```bash
export ANTHROPIC_KEY="sk-ant-..."
```

```bash
export OPENAI_KEY="sk-..."
```

Step 2Create an instance

```bash
tdkserver create --instance myinstance
```

A server's name is unique and is used internally for identification. The name provided to `--instance` is used to find the config folder created during initialization.

Step 3Check the instance was created

```bash
tdkserver list
```

Output

```
Instances
┌──────────┬──────────────────────────────────────────────────┬──────────┬─────────┬─────────┬─────────┬─────────────────┬───────────────┬───────────────────────┐
│ Name     │ Folder                                           │ Provider │ Version │ State   │ Status  │ API Server Port │ Database Port │ API Server URL        │
├──────────┼──────────────────────────────────────────────────┼──────────┼─────────┼─────────┼─────────┼─────────────────┼───────────────┼───────────────────────┤
│ tabsdata │ ~/.tabsdata/instances/tabsdata                   │ kminus   │ 2.0.2   │ created │ Stopped │ 2457            │ 2460          │ http://localhost:2457 │
└──────────┴──────────────────────────────────────────────────┴──────────┴─────────┴─────────┴─────────┴─────────────────┴───────────────┴───────────────────────┘
```

The instance appears with its name and state. It is not running yet.

### Ports

Every service in the instance takes a port, assigned sequentially from a single base value. `--port` sets that base, defaulting to `2457`:

```bash
tdkserver create --instance myinstance --port 3000
```

Two instances on one machine need base ports far enough apart that their ranges do not overlap.

The instance keeps its configuration across stops and starts, so creating it is a one-time step.

See [`tdkserver create`](https://docs.tabsdata.com/cli/tdkserver/create) for the full option list.

## Start a Server

`tdkserver start` brings up the services of an instance that [`tdkserver create`](#create-a-server) already built. Until the instance is running, `tdk` has nothing to connect to.

Step 1Start an instance

```bash
tdkserver start --instance myinstance
```

## Stop a Server

`tdkserver stop` shuts down a running instance's services and leaves everything else in place. The instance stays registered, its configuration is untouched, and the tables and function code it holds survive, so a later [start](#start-a-server) picks up where the stop left off.

Step 1Stop the instance

```bash
tdkserver stop --instance myinstance
```

The command prints the values it resolved and waits for confirmation. Pass `--yes` to skip the prompt.

Step 2Confirm it stopped

```bash
tdkserver status --instance myinstance
```

### Running functions

Stopping the server stops its workers with it, so a function run in flight does not finish. Nothing partial is committed: a run only commits when every function in its execution plan succeeds, so an interrupted run leaves the tables at the version they held beforehand. Check for active work before stopping:

```bash
tdk fnrun list --status running
```

### Picking up a configuration change

A configuration edit reaches a running instance through a restart rather than a stop:

```bash
tdkserver restart --instance myinstance
```

See [`tdkserver stop`](https://docs.tabsdata.com/cli/tdkserver/stop) for the full option list.

## Delete a Server

To permanently remove the instance, follow [Delete a Server](https://docs.tabsdata.com/server-admin/delete).
