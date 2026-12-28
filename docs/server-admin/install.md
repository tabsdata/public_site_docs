# Install Tabsdata

> Installs the tabsdata Python package into a virtual environment on Linux, macOS, or Windows using uv, pip, conda, pyenv, or venv, with Python 3.12.13 or later and an Anthropic or OpenAI API key.

Source: https://docs.tabsdata.com/server-admin/install

Tabsdata requires the `tabsdata` python package, which is installable through `pip` and requires **no admin or root privileges**.

Requirements

-   Machine with a supported OS
    -   Linux (x86)
    -   macOS (Apple Silicon/ARM64)
    -   Windows (x86)
-   **Python 3.12.13 or later**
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

After installing, add the Tabsdata skill for your coding agent; see [Configure Your AI Agent](https://docs.tabsdata.com/server-admin/connect-agent).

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

Some Notes on Tabsdata Server Providers

Tabsdata runs on Kubernetes, and the local deployment uses `kminus`: a lightweight provider that runs pods as native processes in your Python environment instead of Docker containers, so it needs no root or administrator access. Continue with [Install on Your Laptop](https://docs.tabsdata.com/server-admin/kminus), or deploy on [AWS EKS](https://docs.tabsdata.com/server-admin/eks-install), [Azure AKS](https://docs.tabsdata.com/server-admin/aks-install), or [Google GKE](https://docs.tabsdata.com/server-admin/gke-install).

## Upgrade Tabsdata

To upgrade Tabsdata, install the new version in a clean virtual environment and run `tdkserver upgrade` from it. The upgrade keeps the instance's custom configuration, for example additional virtual environment requirements.

### Create a new virtual environment

Create a new, clean virtual environment for the new version, as in [Create a Python virtual environment](#create-a-python-virtual-environment), with a new name such as `tabsdata-new` or `.venv-new`. Do not install the new version in the environment of the version you are upgrading from.

### Install the new version

In the new virtual environment, install Tabsdata as in [Install Tabsdata](#install-tabsdata).

### Upgrade the server

From the new virtual environment, run:

```bash
tdkserver upgrade
```

The upgrade stops the Tabsdata Server and leaves it stopped. To start it again as soon as the upgrade completes, pass `--apply true`:

```bash
tdkserver upgrade --apply true
```

Without `--apply true`, start the server with `tdkserver start` when you are ready. `tdkserver upgrade` upgrades the instance named `tabsdata` unless `--instance` names another; see [tdkserver upgrade](https://docs.tabsdata.com/cli/tdkserver/upgrade) for every option.

### Remove the previous virtual environment

Once the upgrade is complete, the virtual environment of the previous version is no longer used and can be deleted.

### Upgrade the clients

Every machine that runs `tdk` needs the new version too. On each one, create a new virtual environment and install the new version, as in the first two steps.

Then run the AI agent configuration again from the new virtual environment, starting with `tdk ai agents install`. See [Configure Your AI Agent](https://docs.tabsdata.com/server-admin/connect-agent).
