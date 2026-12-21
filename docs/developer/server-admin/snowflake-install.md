# Install Tabsdata on Snowflake

Source: https://docs.tabsdata.com/developer/server-admin/snowflake-install

## Before You Begin

This page assumes that you have a Snowflake account and an object storage location that Tabsdata can use. The page explains how to create the other Snowflake resources the installation needs: the roles, the warehouse and the Snowflake Postgres database.

## Overview

Tabsdata runs on Snowflake as a Snowflake Native App, on Snowpark Container Services, inside your own Snowflake account. The API server, the AI agent and the supporting services run as long-running services. User functions execute as individual job services that start, run, and exit. Table data resides in your own object storage (Amazon S3, Google Cloud Storage or Azure Blob Storage) while metadata lives in Snowflake Postgres. This installation is performed by the Snowflake account administrator, the installing user and the Tabsdata owner; see [Who Does What](#who-does-what).

The sections named **Details on ...** explain why each step is needed. They are collapsed, and you can install Tabsdata without opening them.

## Requirements

-   A Windows (x86), macOS (ARM64), or Linux (x86) client machine
-   Python 3.12 (3.12.13 or later)
-   The Snowflake CLI (`snow`)
-   A Snowflake account with Snowpark Container Services and Snowflake Postgres available, and a user with the `ACCOUNTADMIN` role
-   A Snowflake Postgres instance running PostgreSQL 18, created as [Create the Postgres Database](#create-the-postgres-database) explains
-   An Amazon S3, Google Cloud Storage or Azure Blob Storage location, preferably in the same region as the Snowflake account, with credentials that can read and write it
-   A warehouse for the Tabsdata owner, to run `tdkserver`
-   Network access between the client machine and Snowflake
-   Optional, for the AI features: an LLM API key from Anthropic or OpenAI

Details on the Snowflake concepts used in this guide

Snowflake's documentation covers each concept in depth; this is only what you need to follow along.

-   **Application package and application.** The package is what Tabsdata publishes: a database that holds the versions of the application. Installing it creates an **application** in your account, an object that contains everything the application creates and runs, and that is dropped as a whole when you uninstall it.
-   **Application roles.** Roles that exist only inside an application. The application grants what it offers to its application roles, and you grant those to your own roles; nothing inside the application is reachable otherwise.
-   **Account-level privileges.** Most privileges are about one object, such as using a warehouse; an account-level privilege is the right to create a kind of object in the account, such as a compute pool. An application asks for the ones it needs, and someone who holds them grants them to it.
-   **Snowpark Container Services.** Snowflake runs containers on **compute pools**, groups of nodes that start and suspend on their own. A **service** runs until it is stopped; a **job service** runs once, to completion. Tabsdata's server is a set of services; each run of a function is a job service.
-   **Public endpoint.** A service's address on the internet. Snowflake asks whoever arrives to sign in, checks that their role may use the endpoint, and only then passes the request on.
-   **Network access.** Containers reach nothing outside Snowflake by default. An application asks for the hosts it must reach in an **app specification**; once an administrator approves it, the application's **external access integration** lets its containers reach those hosts and no others.
-   **Restricted caller's rights and caller grants.** When code that an application owns runs in a caller's session, as when a pipeline signs in to Snowflake with a user of its own, Snowflake lets it use the caller's privileges only where the application holds a matching **caller grant**. A caller grant gives nothing by itself; it only lets the session use a privilege its user already has.
-   **Event table.** Where Snowflake keeps the logs, traces and metrics of the account's code, containers included. The application reads its own from there.
-   **Snowflake Postgres.** A PostgreSQL database run by Snowflake in your account, which Tabsdata uses for its metadata.

## One Application, One Instance

Each installed application holds exactly one Tabsdata instance. This guide names the installation `TABSDATA_<NAME>`, where `<NAME>` is a name you choose for it, such as `DEV` or `PROD`. Wherever the examples say `<NAME>`, write your own.

Details on running several instances and naming

To run several instances, for example one for development and one for production, install the application several times, under different names, and repeat this guide for each one. Snowflake does not let an installed application share its name with the application package it comes from.

Every object of an installation carries its name, so installations never share anything by accident, and each can have users of its own:

-   The application, `TABSDATA_<NAME>`, and its compute pools, which it names itself.
-   The roles: `TABSDATA_<NAME>_INS` (installing user), `TABSDATA_<NAME>_OWN` (owner), `TABSDATA_<NAME>_ADM` (administrator) and `TABSDATA_<NAME>_USR` (user).
-   The warehouse, `TABSDATA_<NAME>_WH`, used only by the Tabsdata instance.
-   The Postgres instance, `TABSDATA_<NAME>_PG`, with its network policy, `TABSDATA_<NAME>_PG_POLICY`, and the database that holds the policy's network rule, `TABSDATA_<NAME>_NET`.

## Who Does What

Installing Tabsdata involves five profiles. Each one is a Snowflake role, and one person may hold several of them.

| Profile | Role | What they do |
| --- | --- | --- |
| Account administrator | `ACCOUNTADMIN` | Creates roles and grants privileges, approves network access |
| Installing user | `TABSDATA_<NAME>_INS` | Installs the application |
| Tabsdata owner | `TABSDATA_<NAME>_OWN` | Creates and manages the Tabsdata instance with `tdkserver` |
| Tabsdata administrator | `TABSDATA_<NAME>_ADM` | Manages users, projects and permissions inside Tabsdata |
| Tabsdata user | `TABSDATA_<NAME>_USR` | Develops and runs pipelines |

Details on the roles

Keeping the profiles apart makes clear who needs which privileges. Apart from the account administrator, each installation has roles of its own.

-   **Account administrator** (`ACCOUNTADMIN`). Manages users, roles and privileges, approves the application's network access, and lets the application read the event table.
-   **Installing user** (`TABSDATA_<NAME>_INS`). Installs the application, owns it, and provides what the application cannot create for itself: the Postgres database, the instance's warehouse and the grants of the application roles.
-   **Tabsdata owner** (`TABSDATA_<NAME>_OWN`). Creates, starts, stops and deletes the Tabsdata instance with `tdkserver`, once the application is installed, and monitors and operates its services, jobs, tasks and compute pools.
-   **Tabsdata administrator** (`TABSDATA_<NAME>_ADM`). An administrator inside Tabsdata: manages its users, projects and permissions, through the web application or `tdk`. This role includes `TABSDATA_<NAME>_USR`.
-   **Tabsdata user** (`TABSDATA_<NAME>_USR`). Accesses and uses the Tabsdata instance: develops and runs pipelines through the web application or `tdk`.

The Tabsdata instance uses three roles: `TABSDATA_<NAME>_OWN`, `TABSDATA_<NAME>_ADM` and `TABSDATA_<NAME>_USR`.

Snowflake splits creating roles and assigning them to users, granting privileges to roles, and installing applications among several built-in roles. The `ACCOUNTADMIN` role includes all of them. For simplicity, this guide uses `ACCOUNTADMIN` to manage users, roles and privileges, and the installing user's role, `TABSDATA_<NAME>_INS`, to install the application.

## Configuration Values Needed

Gather or choose these values before starting. The examples use them as placeholders:

| Category | Variable | Description |
| --- | --- | --- |
| Snowflake | `<NAME>` | Name of this installation, such as `DEV` or `PROD`; part of the name of every object it uses |
|  | `<SNOWFLAKE_ACCOUNT>` | Account identifier, in the form `orgname-account_name` |
|  | `<INSTALLING_USER>` | Snowflake user who installs the application |
|  | `<OWNER_USER>` | Snowflake user who creates and manages the Tabsdata instance |
|  | `<ADMIN_USER>` | Snowflake user who administers Tabsdata |
|  | `<TABSDATA_USER>` | Snowflake user who uses Tabsdata |
|  | `<OWNER_WAREHOUSE>` | Warehouse that runs the SQL of `tdkserver`; not `TABSDATA_<NAME>_WH` |
|  | `<OWNER_CONNECTION>` | Connection of the Snowflake CLI for `<OWNER_USER>`, such as `tabsdata_<NAME>_own` |
| Snowflake Postgres | `<PG_COMPUTE_FAMILY>` | Compute family of the Postgres instance |
|  | `<PG_STORAGE_GB>` | Storage size of the Postgres instance, in GB |
|  | `<CLIENT_ADDRESS>` | Public IP address of the machine you connect to Postgres from |
|  | `<PG_HOST>` | Host of the Postgres instance, known once it is created |
|  | `<PG_SERVER_CA_PEM>` | CA certificate of the Postgres instance, known once it is created |
|  | `<PG_PASSWORD>` | Password you choose for the Postgres role `tabsdata` |
| Amazon S3 | `<S3_BUCKET>` | Bucket for data storage |
|  | `<S3_REGION>` | Bucket region |
|  | `<S3_ACCESS_KEY>` | Access key with full bucket access |
|  | `<S3_SECRET_KEY>` | Secret key for the access key |
| Or Google Cloud Storage | `<GCS_BUCKET>` | Bucket for data storage |
|  | `<GCS_SERVICE_ACCOUNT_KEY>` | JSON key of a service account with full bucket access |
| Or Azure Blob Storage | `<AZ_STORAGE_ACCOUNT>` | Storage account name |
|  | `<AZ_STORAGE_ACCOUNT_KEY>` | Storage account access key |
|  | `<AZ_CONTAINER>` | Blob container for data storage |
| LLM Provider (optional) | `<OPENAI_API_KEY>` / `<ANTHROPIC_API_KEY>` | LLM API key, if the AI features are enabled |
| Chosen During Install | `<TABSDATA_INSTANCE>` | Tabsdata instance name; different for each instance you manage from the same machine |

## Before Installing

### Create the Roles

(Account administrator)

Create the four roles, and grant the installing user's role the privileges it needs:

```sql
USE ROLE ACCOUNTADMIN;

CREATE ROLE IF NOT EXISTS TABSDATA_<NAME>_INS;
CREATE ROLE IF NOT EXISTS TABSDATA_<NAME>_OWN;
CREATE ROLE IF NOT EXISTS TABSDATA_<NAME>_ADM;
CREATE ROLE IF NOT EXISTS TABSDATA_<NAME>_USR;
GRANT ROLE TABSDATA_<NAME>_USR TO ROLE TABSDATA_<NAME>_ADM;

GRANT CREATE APPLICATION ON ACCOUNT TO ROLE TABSDATA_<NAME>_INS;
GRANT CREATE DATABASE ON ACCOUNT TO ROLE TABSDATA_<NAME>_INS;
GRANT CREATE WAREHOUSE ON ACCOUNT TO ROLE TABSDATA_<NAME>_INS;
GRANT CREATE POSTGRES INSTANCE ON ACCOUNT TO ROLE TABSDATA_<NAME>_INS;
GRANT CREATE NETWORK POLICY ON ACCOUNT TO ROLE TABSDATA_<NAME>_INS;
```

Then grant the roles to the corresponding Snowflake users. Grant the owner the `TABSDATA_<NAME>_ADM` role as well, if they also use the Tabsdata instance they manage:

```sql
GRANT ROLE TABSDATA_<NAME>_INS TO USER <INSTALLING_USER>;
GRANT ROLE TABSDATA_<NAME>_OWN TO USER <OWNER_USER>;
GRANT ROLE TABSDATA_<NAME>_ADM TO USER <ADMIN_USER>;
GRANT ROLE TABSDATA_<NAME>_USR TO USER <TABSDATA_USER>;
```

Details on the installing user's privileges

The five privileges let the installing user install the application and create what it needs: the warehouse, the Postgres instance with its network policy, and the database that holds the policy's network rule.

The application gets the privileges it requires from Snowflake when it is installed; see [Grant the Privileges](#grant-the-privileges).

### Choose a Warehouse for the Owner

(Account administrator)

The Tabsdata owner requires a warehouse, to run `tdkserver`. It can be any warehouse other than `TABSDATA_<NAME>_WH`, which is exclusive to the Tabsdata instance; see [Create the Warehouse](#create-the-warehouse). Grant the `TABSDATA_<NAME>_OWN` role the `USAGE` privilege on it:

```sql
USE ROLE ACCOUNTADMIN;

GRANT USAGE ON WAREHOUSE <OWNER_WAREHOUSE> TO ROLE TABSDATA_<NAME>_OWN;
```

### Create the Postgres Database

(Installing user)

Tabsdata keeps its metadata in a Snowflake Postgres instance. Tabsdata does not create this instance; you create it before installing the application. The Snowflake user who creates it needs the `TABSDATA_<NAME>_INS` role, and should follow these steps, in this order:

1.  **Network policy.** Create a network rule of type `IPV4` and mode `POSTGRES_INGRESS` that lets in Snowflake's outbound address ranges and the machine you connect from, and a network policy, `TABSDATA_<NAME>_PG_POLICY`, with that rule.
2.  **Instance.** Create the Postgres instance, `TABSDATA_<NAME>_PG`, with that network policy, PostgreSQL 18, and `max_locks_per_transaction` set to `1024`.
3.  **Access.** Once the instance is ready, get its host, its CA certificate and the password of its administrator, `snowflake_admin`.
4.  **Postgres roles.** Connect to the instance as `snowflake_admin`. Create the role `tabsdata`, with `LOGIN`, `CREATEROLE`, `CREATEDB` and a password, and the role `td_across_projects`, with `NOLOGIN` and `NOBYPASSRLS`. Grant `td_across_projects` to `tabsdata` with the admin option.
5.  **Database.** Create the database `tabsdata`, owned by the role `tabsdata`.

Keep the host, `<PG_HOST>`, the CA certificate, `<PG_SERVER_CA_PEM>` (the whole PEM text, from its `BEGIN` line to its `END` line), and the password of the role `tabsdata`, `<PG_PASSWORD>`.

Details on the SQL to create the Postgres database

Run the SQL of steps 1 to 3 in Snowflake, and the SQL of steps 4 and 5 in the Postgres instance.

**1\. Network policy.** The first statement lists Snowflake's outbound address ranges:

```sql
USE ROLE TABSDATA_<NAME>_INS;

SELECT SYSTEM$GET_SNOWFLAKE_EGRESS_IP_RANGES();
```

Write every `ipv4_prefix` it returns in the network rule, as `<EGRESS_RANGE>`, and the public address of the machine you connect from, as `<CLIENT_ADDRESS>`:

```sql
CREATE DATABASE IF NOT EXISTS TABSDATA_<NAME>_NET;
CREATE SCHEMA IF NOT EXISTS TABSDATA_<NAME>_NET.POSTGRES;

CREATE NETWORK RULE TABSDATA_<NAME>_NET.POSTGRES.PG_INGRESS
  TYPE = IPV4
  MODE = POSTGRES_INGRESS
  VALUE_LIST = ('<EGRESS_RANGE>', '<EGRESS_RANGE>', '<CLIENT_ADDRESS>/32');

CREATE NETWORK POLICY TABSDATA_<NAME>_PG_POLICY
  ALLOWED_NETWORK_RULE_LIST = ('TABSDATA_<NAME>_NET.POSTGRES.PG_INGRESS');
```

**2\. Instance.** Choose the compute family and the storage size, in GB, from Snowflake's [`CREATE POSTGRES INSTANCE`](https://docs.snowflake.com/en/sql-reference/sql/create-postgres-instance) reference. The statement returns as soon as provisioning starts. Its output includes, in the `access_roles` column, the passwords of `snowflake_admin` and `application`, shown only this once. Treat that output as a secret: don't paste it into tickets, chats or logs.

```sql
CREATE POSTGRES INSTANCE TABSDATA_<NAME>_PG
  COMPUTE_FAMILY = '<PG_COMPUTE_FAMILY>'
  STORAGE_SIZE_GB = <PG_STORAGE_GB>
  AUTHENTICATION_AUTHORITY = POSTGRES
  POSTGRES_VERSION = 18
  NETWORK_POLICY = 'TABSDATA_<NAME>_PG_POLICY'
  POSTGRES_SETTINGS = '{"postgres:max_locks_per_transaction": "1024"}';
```

**3\. Access.** Run the first statement until `state` is `READY`, which takes a few minutes. It also returns the `host` and the `certificate`. The second one returns a new password for `snowflake_admin`. Run it if you didn't keep the one `CREATE POSTGRES INSTANCE` returned, or if that output may have been seen by others. Its output is a secret too:

```sql
DESCRIBE POSTGRES INSTANCE TABSDATA_<NAME>_PG;
ALTER POSTGRES INSTANCE TABSDATA_<NAME>_PG RESET ACCESS FOR 'snowflake_admin';
```

**4\. Postgres roles.** Save the certificate in a file, and connect with a PostgreSQL client, such as `psql`. The new password can take some seconds to work:

```sh
psql "host=<PG_HOST> port=5432 dbname=postgres user=snowflake_admin sslmode=verify-full sslrootcert=<CERTIFICATE_FILE>"
```

Create the roles. The last statement lets `snowflake_admin` create a database that `tabsdata` owns:

```sql
CREATE ROLE tabsdata LOGIN CREATEROLE CREATEDB;
CREATE ROLE td_across_projects NOLOGIN NOBYPASSRLS;
GRANT td_across_projects TO tabsdata WITH ADMIN OPTION;
GRANT tabsdata TO snowflake_admin;
```

Then set the password of `tabsdata`. This `psql` command asks for it, and keeps it out of the server's log:

```text
\password tabsdata
```

To script this step, compute the password's SCRAM-SHA-256 verifier on the client, which is what `\password` sends, and pass it to `psql` as a variable. The password then never reaches the server or its log:

```sh
psql "<CONNECTION_STRING>" -v verifier='SCRAM-SHA-256$4096:...' -c "ALTER ROLE tabsdata PASSWORD :'verifier'"
```

**5\. Database.** In the same session, create the database:

```sql
CREATE DATABASE tabsdata OWNER tabsdata;
```

Your machine no longer needs access to the instance. To remove it, run this in Snowflake, with only Snowflake's ranges:

```sql
ALTER NETWORK RULE TABSDATA_<NAME>_NET.POSTGRES.PG_INGRESS
  SET VALUE_LIST = ('<EGRESS_RANGE>', '<EGRESS_RANGE>');
```

Details on the Postgres database

-   **Network policy.** It lets the application's containers reach the instance. This is the Postgres side of the connection; [Approve the Network Access](#approve-the-network-access) opens the application's side. The network rule lives in a database of its own, `TABSDATA_<NAME>_NET`. Snowflake's address ranges change over time, so keep the rule up to date.
-   **Access from your machine.** You need it only to create the Postgres roles and the database. Tabsdata itself never does.
-   **Role `tabsdata`.** Tabsdata connects with it. Tabsdata never uses `snowflake_admin`.
-   **Role `td_across_projects`.** Tabsdata uses it to keep projects apart with row-level security.
-   **CA certificate.** Every connection is encrypted, and Tabsdata verifies the server's certificate and host name against it.
-   **One Postgres instance for each Tabsdata instance.** Postgres roles are shared by every database of a Postgres instance, and two Tabsdata instances would give theirs the same names.

### Prepare the Object Storage

Have an Amazon S3, Google Cloud Storage or Azure Blob Storage location for the table data, with credentials that can read and write it.

It should be in the same cloud and region as the Snowflake account, for two reasons:

-   **Performance.** Every run reads and writes its table data there. A location in another region or cloud adds latency and lowers throughput.
-   **Cost.** Moving data between regions or clouds usually adds data transfer charges.

### Get an LLM Key (Optional)

Have an Anthropic or OpenAI API key for the AI agent and the catalog classifier. Without one, Tabsdata runs, but the agent is not available.

## Install the Application

### Connect the Snowflake CLI

(Tabsdata owner)

The Tabsdata owner needs the Snowflake CLI, `snow`, with a connection to your Snowflake account: `tdkserver` reaches the account through it.

Details on the Snowflake CLI, snow

**Installing it.** Follow Snowflake's [installation instructions](https://docs.snowflake.com/en/developer-guide/snowflake-cli/installation).

**The connection.** A connection is a named set of sign-in settings that `snow` keeps on your machine. The one for Tabsdata must sign in as the owner's user, with the `TABSDATA_<NAME>_OWN` role and the owner's warehouse. The usual way for a program to sign in is a key pair: `snow` signs in with the private key, which stays on the owner's machine, and Snowflake checks it against the public key.

**Creating the key pair.** The Tabsdata owner generates it:

```sh
openssl genrsa 2048 | openssl pkcs8 -topk8 -inform PEM -nocrypt -out tabsdata_<NAME>_own.p8
openssl rsa -in tabsdata_<NAME>_own.p8 -pubout -out tabsdata_<NAME>_own.pub
```

The account administrator sets the public key on the owner's user, as `<PUBLIC_KEY>`, without its `BEGIN` and `END` lines:

```sql
ALTER USER <OWNER_USER> SET RSA_PUBLIC_KEY = '<PUBLIC_KEY>';
```

**Creating the connection.** The Tabsdata owner registers it with `snow`:

```sh
snow connection add --connection-name tabsdata_<NAME>_own \
  --account <SNOWFLAKE_ACCOUNT> --user <OWNER_USER> \
  --role TABSDATA_<NAME>_OWN --warehouse <OWNER_WAREHOUSE> \
  --authenticator SNOWFLAKE_JWT \
  --private-key tabsdata_<NAME>_own.p8 \
  --no-interactive
```

Before going on, list the connections that `snow` has:

```sh
snow connection list
```

Choose the owner's connection from the list, for example `tabsdata_<NAME>_own`, and verify that it reaches Snowflake:

```sh
snow connection test --connection tabsdata_<NAME>_own
```

This connection is `<OWNER_CONNECTION>` in the rest of the page.

### Install from the Listing

(Installing user)

Install the application from its Snowflake Marketplace listing, with the role `TABSDATA_<NAME>_INS`, and name it `TABSDATA_<NAME>`.

In Snowsight, switch to the role `TABSDATA_<NAME>_INS`, open the Tabsdata listing in **Marketplace**, select **Get**, and under **Options** set the application name to `TABSDATA_<NAME>`.

Or in SQL:

```sql
USE ROLE TABSDATA_<NAME>_INS;

CREATE APPLICATION TABSDATA_<NAME> FROM LISTING '<LISTING>';
```

`<LISTING>` is the listing's global name, as `SHOW AVAILABLE LISTINGS` shows it.

### Grant the Privileges

(Installing user)

Snowflake grants the application the privileges it asks for when it is installed. Check that it holds all five, `CREATE COMPUTE POOL`, `BIND SERVICE ENDPOINT`, `CREATE EXTERNAL ACCESS INTEGRATION`, `EXECUTE TASK` and `EXECUTE MANAGED TASK`:

```sql
USE ROLE TABSDATA_<NAME>_INS;

SHOW GRANTS TO APPLICATION TABSDATA_<NAME>;
```

### Create the Warehouse

(Installing user)

Create the warehouse of the Tabsdata instance. It must be exclusive to the instance, and start and suspend automatically:

```sql
CREATE WAREHOUSE IF NOT EXISTS TABSDATA_<NAME>_WH
  WAREHOUSE_SIZE = XSMALL
  INITIALLY_SUSPENDED = TRUE
  AUTO_RESUME = TRUE
  AUTO_SUSPEND = 60
  ENABLE_QUERY_ACCELERATION = FALSE
  STATEMENT_TIMEOUT_IN_SECONDS = 300;
GRANT USAGE ON WAREHOUSE TABSDATA_<NAME>_WH TO APPLICATION TABSDATA_<NAME>;
```

Details on the warehouse

The Tabsdata instance runs a few statements that need a warehouse, such as reading archived logs from the event table and reading connection secrets. A small one is enough. `AUTO_RESUME` and `AUTO_SUSPEND` make it run only while it is in use.

### Grant Access to the Event Table

(Account administrator)

Let the application read its logs from the event table:

```sql
USE ROLE ACCOUNTADMIN;
GRANT APPLICATION ROLE SNOWFLAKE.EVENTS_VIEWER TO APPLICATION TABSDATA_<NAME>;
```

Details on the event table

The application reads its own logs from the event table. Only `ACCOUNTADMIN` can grant the roles of the `SNOWFLAKE` application.

### Grant the Application Roles

(Installing user)

Grant the application roles to the Tabsdata roles:

```sql
USE ROLE TABSDATA_<NAME>_INS;
GRANT APPLICATION ROLE TABSDATA_<NAME>.OWN TO ROLE TABSDATA_<NAME>_OWN;
GRANT APPLICATION ROLE TABSDATA_<NAME>.USR TO ROLE TABSDATA_<NAME>_USR;
```

Details on the application roles

Nothing inside the application is reachable without an application role. `OWN` lets the owner manage the instance, and `USR` lets users reach it. The installing user can grant them because their role owns the application. `TABSDATA_<NAME>_ADM` gets `USR` through `TABSDATA_<NAME>_USR`.

### Approve the Network Access

(Tabsdata owner and account administrator)

Open the network access of the application to the database, the object storage and the LLM provider. Do this before creating the instance: it cannot be created until the access is approved.

First, the Tabsdata owner requests the access:

```sql
USE ROLE TABSDATA_<NAME>_OWN;
USE WAREHOUSE <OWNER_WAREHOUSE>;

CALL TABSDATA_<NAME>.API.REQUEST_ACCESS('database_access', '["<PG_HOST>:5432"]');
CALL TABSDATA_<NAME>.API.REQUEST_ACCESS('storage_access', '[<STORAGE_HOSTS>]');
CALL TABSDATA_<NAME>.API.REQUEST_ACCESS('llm_agents_access', '["<LLM_HOST>:443"]');
```

-   `<STORAGE_HOSTS>`: the hosts of your object storage, separated by commas:
    
    | Object storage | Hosts |
    | --- | --- |
    | Amazon S3 | `"<S3_BUCKET>.s3.<S3_REGION>.amazonaws.com:443", "s3.<S3_REGION>.amazonaws.com:443"` |
    | Google Cloud Storage | `"storage.googleapis.com:443", "oauth2.googleapis.com:443"` |
    | Azure Blob Storage | `"<AZ_STORAGE_ACCOUNT>.blob.core.windows.net:443"` |
    
    For Amazon S3, if the bucket name cannot be part of a host name, for example because it has underscores or uppercase letters, use only the second host, `"s3.<S3_REGION>.amazonaws.com:443"`.
    
-   `<LLM_HOST>`: `api.anthropic.com` or `api.openai.com`. Skip this statement if you have no LLM key.
    

Then the account administrator approves the requests in Snowsight: in **Data Products > Apps**, open `TABSDATA_<NAME>`, go to **Configurations > External access integrations**, and review and approve each one. To approve them in SQL instead, take each `<SEQUENCE_NUMBER>` from the `SHOW` statement:

```sql
USE ROLE ACCOUNTADMIN;
SHOW SPECIFICATIONS IN APPLICATION TABSDATA_<NAME>;
ALTER APPLICATION TABSDATA_<NAME> APPROVE SPECIFICATION TD_DATABASE SEQUENCE_NUMBER = <SEQUENCE_NUMBER>;
ALTER APPLICATION TABSDATA_<NAME> APPROVE SPECIFICATION TD_STORAGE SEQUENCE_NUMBER = <SEQUENCE_NUMBER>;
ALTER APPLICATION TABSDATA_<NAME> APPROVE SPECIFICATION TD_LLM_AGENTS SEQUENCE_NUMBER = <SEQUENCE_NUMBER>;
```

Finally, the Tabsdata owner checks that the state of every requested access is `approved`:

```sql
USE ROLE TABSDATA_<NAME>_OWN;
CALL TABSDATA_<NAME>.API.LIST_ACCESSES();
```

Details on the network access

The application reaches nothing outside Snowflake until an administrator approves it. For each access, it creates an app specification, an external access integration and a network rule, all holding the same hosts. These are the accesses the instance needs to start:

-   **Database** (`TD_DATABASE`, required): your Snowflake Postgres instance. Used by the API server and the database setup jobs.
-   **Storage** (`TD_STORAGE`, required): your object storage. Used by the API server and the function runs.
-   **LLM agents** (`TD_LLM_AGENTS`, required when you provide a key): `api.anthropic.com` or `api.openai.com`. Used by the AI agent and the catalog classifier.

`tdkserver create` works out the hosts from the configuration files, and compares them with the approved ones. If the storage locations use several buckets or accounts, request the hosts of all of them. If `tdkserver create` stops with exit status 4, a host it needs is not approved: it names the access and requests the missing hosts. Approve them and run it again.

Approving in SQL needs `MANAGE APPLICATION SPECIFICATIONS`, which `ACCOUNTADMIN` and `SECURITYADMIN` hold.

## Install Tabsdata Packages

The command-line tools `tdkserver` and `tdk` both come with the `tabsdata` Python package. These people install it on their own machine:

-   The Tabsdata owner, to create and manage the Tabsdata instance with `tdkserver`.
-   Every Tabsdata user who wants to use the `tdk` CLI, or their own AI agent, with the Tabsdata instance. Using only the web UI requires no installation.

**The version of the package must match the version of the installed application**, because the server refuses a client of another version. That is why you install it after the application.

The package needs no administrator or root privileges. Install it in a Python virtual environment, which isolates it from the other Python environments on the machine.

Create a Python virtual environment. On macOS and Linux:

```sh
python3 -m venv .venv
source .venv/bin/activate
```

On Windows, in PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\activate
```

This statement shows the version of the application, where `V2_6_0` stands for `2.6.0`:

```sql
SHOW APPLICATIONS LIKE 'TABSDATA_<NAME>';
```

Install that version of the package in the virtual environment, as `<VERSION>`:

```sh
pip install "tabsdata==<VERSION>"
```

Activate the virtual environment in each new shell before running `tdkserver` or `tdk`. To create it with conda, uv or pyenv instead, see [Install Tabsdata](https://docs.tabsdata.com/guide/install/laptop#create-a-python-virtual-environment).

## Configure Tabsdata

The Tabsdata owner does the rest of the installation, from the virtual environment where `tabsdata` is installed. The `tdkserver` commands below ask for confirmation before they change anything. To run them unattended, as in a script, add `--yes true`.

### Prepare Configuration

```sh
tdkserver init --instance <TABSDATA_INSTANCE> --provider snowapp \
  --connection <OWNER_CONNECTION> --application TABSDATA_<NAME>
```

This creates `~/.tabsdata/instances/<TABSDATA_INSTANCE>/` with configuration files to edit in `~/.tabsdata/instances/<TABSDATA_INSTANCE>/init/input/configs/`. On Windows, `~` is `%USERPROFILE%`. Change only the values shown below, and leave the rest of each file as it is.

### Configure Database

Edit `dbmanager.database.yaml` with the Snowflake Postgres information. Leave `ssl_mode` and `ssl_root_cert` as they are; Tabsdata fills them:

```yaml
database_server:
  postgres:
    host: <PG_HOST>
    port: 5432
    database: tabsdata
    username: tabsdata
    password: <PG_PASSWORD>
    ssl_mode: ${{system:tdk_database_ssl_mode}}
    ssl_root_cert: ${{system:tdk_database_ssl_root_cert}}
    ssl_root_cert_pem: |
      <PG_SERVER_CA_PEM>
  pool:
    admin:
      min_connections: 1
      max_connections: 1
      acquire_timeout: 30
      max_lifetime: 1800
      idle_timeout: 30
      test_before_acquire: true
```

`<PG_PASSWORD>` is the password of the role `tabsdata`, not the one of `snowflake_admin`. Indent every line of `<PG_SERVER_CA_PEM>` as shown.

The `apiserver.database.yaml` file requires no editing: it takes the same values.

### Configure Object Storage

Edit `apiserver.storage.yaml` with the details of three mounts (`ROOT`, `BUNDLES`, `IMAGES`). They can share the same bucket or container, with different paths. For Amazon S3:

```yaml
storage:
  mounts:
    - id: ROOT
      path: /
      uri: s3://<S3_BUCKET>/root/
      options:
        aws_region: <S3_REGION>
        aws_access_key_id: <S3_ACCESS_KEY>
        aws_secret_access_key: <S3_SECRET_KEY>
    - id: BUNDLES
      path: /bundles
      uri: s3://<S3_BUCKET>/bundles/
      options:
        aws_region: <S3_REGION>
        aws_access_key_id: <S3_ACCESS_KEY>
        aws_secret_access_key: <S3_SECRET_KEY>
    - id: IMAGES
      path: /images
      uri: s3://<S3_BUCKET>/images/
      options:
        aws_region: <S3_REGION>
        aws_access_key_id: <S3_ACCESS_KEY>
        aws_secret_access_key: <S3_SECRET_KEY>
```

For Google Cloud Storage or Azure Blob Storage, keep the same three mounts and paths, and change the `uri` and the `options` of each one. For Google Cloud Storage, the key is the JSON document itself, as a block:

```yaml
      uri: gs://<GCS_BUCKET>/root/
      options:
        google_service_account_key: |
          <GCS_SERVICE_ACCOUNT_KEY>
```

For Azure Blob Storage:

```yaml
      uri: az://<AZ_CONTAINER>/root/
      options:
        azure_storage_account_name: <AZ_STORAGE_ACCOUNT>
        azure_storage_account_key: <AZ_STORAGE_ACCOUNT_KEY>
```

**Warning:** Storage URIs must end with `/`.

### Configure Warehouse and Roles

Edit the `snowapp` section of `apiserver.service.yaml` with the warehouse of the Tabsdata instance and the Tabsdata roles:

```yaml
snowapp:
  query_warehouse: TABSDATA_<NAME>_WH
  authenticator:
    user_role: TABSDATA_<NAME>_USR
    admin_role: TABSDATA_<NAME>_ADM
```

### Configure AI Agent

Skip this if you have no LLM key. Edit `aiagent.yaml` to enable LLM integration with Anthropic or OpenAI API keys. One provider is enough:

```yaml
ai_providers:
  anthropic:
    api_key: <ANTHROPIC_API_KEY>
  openai:
    api_key: <OPENAI_API_KEY>
```

### Preflight Check

Verify configuration completeness:

```sh
tdkserver config check --instance <TABSDATA_INSTANCE> --init
```

### Assess the Instance

Before creating the instance, check that it can be created:

```sh
tdkserver assess --instance <TABSDATA_INSTANCE>
```

`assess` changes nothing. It exits with status 0 when nothing stands in the way of `create`, and 1 otherwise. Add `--explain` to print what every check asks. Fix what it reports, then run it again.

### Create Instance

```sh
tdkserver create --instance <TABSDATA_INSTANCE>
```

Verify state:

```sh
tdkserver inspect --instance <TABSDATA_INSTANCE>
```

### Start Instance

```sh
tdkserver start --instance <TABSDATA_INSTANCE>
tdkserver status --instance <TABSDATA_INSTANCE>
```

Every service should reach `Running`.

## Log In

The Tabsdata owner gets the URL of the instance, `<TABSDATA_URL>`, and gives it to the users:

```sh
tdkserver status --instance <TABSDATA_INSTANCE>
```

Output:

```text
Services
┏━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━┳━━━━━┓
┃ Name                   ┃ Status  ┃ Ready ┃ Age ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━╇━━━━━━━╇━━━━━┩
│ SRV_AIAGENT            │ Running │ 1/1   │ 10m │
│ SRV_AITDK              │ Running │ 1/1   │ 10m │
│ SRV_APISERVER          │ Running │ 1/1   │ 10m │
│ SRV_CATALOG_CLASSIFIER │ Running │ 1/1   │ 10m │
│ SRV_EMBEDDER           │ Running │ 1/1   │ 10m │
│ SRV_EXPLORER           │ Running │ 1/1   │ 10m │
└────────────────────────┴─────────┴───────┴─────┘

Service Instances
┏━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━┳━━━━━┓
┃ Name                     ┃ Status ┃ Ready ┃ Age ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━╇━━━━━┩
│ SRV_AIAGENT/0            │ Ready  │ 1/1   │ 10m │
│ SRV_AITDK/0              │ Ready  │ 1/1   │ 10m │
│ SRV_APISERVER/0          │ Ready  │ 1/1   │ 10m │
│ SRV_CATALOG_CLASSIFIER/0 │ Ready  │ 1/1   │ 10m │
│ SRV_EMBEDDER/0           │ Ready  │ 1/1   │ 10m │
│ SRV_EXPLORER/0           │ Ready  │ 1/1   │ 10m │
└──────────────────────────┴────────┴───────┴─────┘

Tasks
No rows found.

Jobs
┏━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━┳━━━━━━━━━━━━━┳━━━━━┓
┃ Name                ┃ Status   ┃ Completions ┃ Age ┃
┡━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━╇━━━━━━━━━━━━━╇━━━━━┩
│ INI_INSPECTOR       │ Complete │ 1/1         │ 10m │
└─────────────────────┴──────────┴─────────────┴─────┘

Tabsdata instance 'tabsdata':
  - url..........: https://abc123-myorg-myaccount.snowflakecomputing.app
```

The URL is on the last line.

Users sign in as their Snowflake user, which must hold the `TABSDATA_<NAME>_USR` or `TABSDATA_<NAME>_ADM` role.

### Log In with the Web UI

Open the URL in a browser and sign in with Snowflake. No installation is required.

### Log In with the tdk CLI

From the virtual environment where `tabsdata` is installed (see [Install Tabsdata Packages](#install-tabsdata-packages)), run:

```sh
tdk snow login --server <TABSDATA_URL> --account <SNOWFLAKE_ACCOUNT>
tdk status
```

`tdk snow login` opens a browser to sign in with Snowflake, and `tdk status` confirms the connection. With the instance of the example above, the command is:

```sh
tdk snow login --server https://abc123-myorg-myaccount.snowflakecomputing.app \
  --account myorg-myaccount
```

### Connect Your AI Agent

To use a coding agent, such as Claude Code, Codex or Cursor, log in with `tdk` as above, and install the Tabsdata skill for it:

```sh
tdk ai agents install
```

The agent then works with the instance through `tdk`, with your sign-in and permissions. It must run where `tdk` is available, for example started from a shell with the virtual environment active. See [Configure Your AI Agent](https://docs.tabsdata.com/guide/connect-agent).

## Post-Installation Cleanup

Once the instance is running, delete the local setup files, which contain the database, storage and LLM credentials:

```sh
rm -rf ~/.tabsdata/instances/<TABSDATA_INSTANCE>/init
```

On Windows, in PowerShell:

```powershell
Remove-Item -Recurse -Force $env:USERPROFILE\.tabsdata\instances\<TABSDATA_INSTANCE>\init
```

## Network Access for Connectors

The access opened in [Approve the Network Access](#approve-the-network-access) is only what Tabsdata needs to start. Each connection to an external system needs its own, once the instance is running:

1.  A Tabsdata user creates the connection. Tabsdata requests the access to its hosts automatically.
    
2.  The account administrator approves the request in Snowsight, in the same place as for the installation. In SQL, the specification is named `CON_<ID>`:
    
    ```sql
    USE ROLE ACCOUNTADMIN;
    SHOW SPECIFICATIONS IN APPLICATION TABSDATA_<NAME>;
    ALTER APPLICATION TABSDATA_<NAME> APPROVE SPECIFICATION CON_<ID> SEQUENCE_NUMBER = <SEQUENCE_NUMBER>;
    ```
    
3.  The user checks the state of the access with `tdk endpoints`, or with `tdk connection get` for one connection.
    

Details on the network access of connectors

Until the access is approved, the connection cannot be checked, sampled or run, and Tabsdata says that it is waiting for approval. When a user changes the hosts of a connection, the change waits as a new request, while the approved one stays in force.

There are two kinds of access besides the ones of the installation:

-   **A connection** (`CON_<ID>`): the endpoints a Tabsdata connection reports. Used by the connection explorer and the connection's runs.
-   **A project** (`PRJ_<ID>`): the values of a project's `TD_ENDPOINT_*` secret keys, for hosts a driver reaches beyond what its connection names. Used by the project's runs.

The application has no fixed hosts of its own: every host comes from your instance's configuration, connections and project secrets. Snowsight labels each access **System**, **Connection** or **Project**. Requested hosts only add up; when they change, the change waits as a new pending request while the approved one stays in force.

### Snowflake Connectors

A pipeline that reads from or writes to Snowflake also needs caller grants. For each warehouse and database your connectors use, the account administrator (`ACCOUNTADMIN`, or a role with `MANAGE CALLER GRANTS`) grants:

```sql
GRANT CALLER USAGE ON WAREHOUSE <WAREHOUSE> TO APPLICATION TABSDATA_<NAME>;
GRANT ALL CALLER PRIVILEGES ON DATABASE <DATABASE> TO APPLICATION TABSDATA_<NAME>;
GRANT CALLER OBJECT MANAGEMENT ON DATABASE <DATABASE> TO APPLICATION TABSDATA_<NAME>;
GRANT ALL INHERITED CALLER PRIVILEGES ON ALL SCHEMAS IN DATABASE <DATABASE> TO APPLICATION TABSDATA_<NAME>;
GRANT ALL INHERITED CALLER PRIVILEGES ON ALL TABLES IN DATABASE <DATABASE> TO APPLICATION TABSDATA_<NAME>;
GRANT ALL INHERITED CALLER PRIVILEGES ON ALL STAGES IN DATABASE <DATABASE> TO APPLICATION TABSDATA_<NAME>;
GRANT ALL INHERITED CALLER PRIVILEGES ON ALL FILE FORMATS IN DATABASE <DATABASE> TO APPLICATION TABSDATA_<NAME>;
```

Details on the caller grants

The pipeline signs in with a user and credentials of its own, not as the application, and runs with restricted caller's rights: its statements may use that user's privileges only where the application holds caller grants for them. Without them, the first statement fails, usually the connector's `USE WAREHOUSE`. What each one allows:

-   `CALLER USAGE` on the warehouse: `USE WAREHOUSE`, and every statement that needs a warehouse.
-   `ALL CALLER PRIVILEGES` on the database: `USE DATABASE`.
-   `CALLER OBJECT MANAGEMENT` on the database: creating and altering tables, such as enabling schema evolution.
-   `ALL INHERITED CALLER PRIVILEGES` on all schemas: `USE SCHEMA`.
-   `ALL INHERITED CALLER PRIVILEGES` on all tables: reading and writing them (`SELECT`, `COPY INTO`, `TRUNCATE`).
-   `ALL INHERITED CALLER PRIVILEGES` on all stages and file formats: the temporary stage and file format a connector loads through.

`INHERITED` also covers the schemas and tables created later, so the ones each run creates need nothing more. The connector's own role still limits what it can do: a caller grant never adds a privilege. Uninstalling the application drops its grants, so grant them again after reinstalling it.

A connector that stages its data through your own S3 bucket or Azure container creates an external stage over it, which Snowflake treats as a sensitive operation. Do one of the following:

-   **Create a storage integration** for the bucket or container (recommended: least privilege, and no storage key in the connection), name it in the connector's location, and grant it:
    
    ```sql
    GRANT USAGE ON INTEGRATION <INTEGRATION> TO ROLE <CONNECTOR_ROLE>;
    GRANT CALLER USAGE ON INTEGRATION <INTEGRATION> TO APPLICATION TABSDATA_<NAME>;
    ```
    
-   **Grant `CALLER FULL MANAGEMENT` on the account**, which needs no setup but lifts the caller grant filter for the whole account, leaving only the connector's own role to limit it:
    
    ```sql
    GRANT CALLER FULL MANAGEMENT ON ACCOUNT TO APPLICATION TABSDATA_<NAME>;
    ```
    

If the connector's user is under a network policy, the policy needs a `COMPUTE_POOL` network rule:

```sql
CREATE NETWORK RULE <DATABASE>.<SCHEMA>.<RULE>
  TYPE = COMPUTE_POOL
  MODE = INGRESS
  VALUE_LIST = ('ALL');
ALTER NETWORK POLICY <POLICY> ADD ALLOWED_NETWORK_RULE_LIST = ('<DATABASE>.<SCHEMA>.<RULE>');
```

Details on the network rule

A login from a container is checked only against rules of type `COMPUTE_POOL`, and refused otherwise.

## Managing the Instance

**Watching Tabsdata from Snowsight** (optional). To let people see the application's logs, events and consumption in Snowsight, the account administrator can grant:

```sql
GRANT APPLICATION ROLE SNOWFLAKE.EVENTS_VIEWER TO ROLE TABSDATA_<NAME>_USR;
GRANT DATABASE ROLE SNOWFLAKE.USAGE_VIEWER TO ROLE TABSDATA_<NAME>_ADM;
```

**Stopping and deleting.** `tdkserver stop` suspends the API server, so the instance keeps its URL, and drops the other services and the cron publishers' tasks. `tdkserver delete` drops them all, then the instance's secrets, network access and stored entries; if it is interrupted, run it again.

## Uninstall

To uninstall Tabsdata, the installing user drops the application:

```sql
USE ROLE TABSDATA_<NAME>_INS;
DROP APPLICATION TABSDATA_<NAME> CASCADE;
```

This drops the application with its stages, compute pools, services, jobs, network rules, integrations and specifications. What you created yourself (the Postgres instance with its network policy and the database `TABSDATA_<NAME>_NET`, the warehouse, the roles and the object storage) stays.

## Next Steps

Run your first data flow. See the [Tabsdata documentation](https://docs.tabsdata.com/guide/).

## Reference

Details on what the application creates and runs in your account

Everything below is created by the application, inside the application, and is dropped when you uninstall it.

**Compute pools**, named after the application:

-   `TABSDATA_<NAME>_SERVICES_POOL`: instance family `GEN_X64_G2_8`, 1 to 3 nodes, suspended after 300 seconds without workloads. Runs the long-running services, and the setup and init jobs.
-   `TABSDATA_<NAME>_FUNCTIONS_POOL`: instance family `MEM_X64_G2_8`, 1 to 4 nodes, suspended after 300 seconds without workloads. Runs the functions (publishers, transformers, subscribers, crons and streams).

Each function run asks for 1 vCPU and 16 GiB of memory; the services together ask for 6 vCPU and 12 GiB.

**Services**, in schema `SERVICES`: `SRV_APISERVER` (the API server and the web application, with the public endpoint), `SRV_EXPLORER`, `SRV_AIAGENT`, `SRV_AITDK`, `SRV_EMBEDDER` and `SRV_CATALOG_CLASSIFIER`.

**Jobs.** In schema `MANAGERS`, the instance's own jobs (database setup and inspection). In schema `FUNCTIONS`, one job service per function run, and one serverless task per cron publisher, which starts the cron's job each time it fires.

**Stages and secrets.** Schema `SERVER` holds the stages `TDSTORE` (the instance's configuration, encrypted secrets and run data) and `TDSYSTEM` (the application's own records, such as the hosts each network access asks for), both encrypted with Snowflake server-side encryption, and the Snowflake `SECRET` objects that hold the instance's keys. No application role can reach schema `SERVER`.

**Network rules, external access integrations and app specifications**, one set per network access.

**Container images.** The services and jobs run three images, `td`, `fn` and `ag`, published by Tabsdata with the application.

**Running cost.** Tabsdata is a server that runs all the time: while the instance is started, its services keep the services pool active, with at least one node. The functions pool suspends after 300 seconds without a function run, and the next run waits for a node to start (about a minute). The application also uses its warehouse for a few statements, and writes logs and metrics to your event table, which Snowflake meters separately.

Details on data handling

-   **Table data and function bundles** are stored in your own object storage, reached through the storage access you approve.
-   **Snowflake Postgres** (your instance) holds the Tabsdata metadata: users, collections, functions, table versions, the catalog, and the AI agent's data, including its conversations.
-   **The stage `TDSTORE`** holds the instance's configuration, connection definitions and run data. Secrets in it (database and storage credentials, LLM keys, connection and project secrets) are encrypted before they are written, with a key pair whose private key is a Snowflake `SECRET` of the application, and are decrypted only in memory inside the containers.
-   **The LLM provider.** When a user works with the AI agent, the prompts, the agent's tool output and the query results it reads are sent to the provider you configured, with your own API key. The catalog classifier also sends connection catalogs to it for classification: the names, types and descriptions of their entities and columns, and sample rows only if the instance's `catalog.connection_samples` setting is on (it is off by default). Without a key, nothing is sent.
-   **The embedder** computes search embeddings with a local model (`BAAI/bge-small-en-v1.5`) inside the application, with no network access.
-   **The event table.** Every service and job exports its standard output and standard error, at level `INFO`, and its `system` and `system_limits` metrics, to your account's event table. No service logs prompts, responses or query text at that level. The server logs its own metadata database statements at level `WARN` when they take longer than 5 seconds.
-   **No telemetry.** Tabsdata sends no telemetry or usage data outside your account.
-   **No model training.** Tabsdata does not use your data, prompts or responses to train or optimize any AI model.

Details on authentication

-   The instance has one public endpoint, the API server's, behind Snowflake ingress: every request must first be authenticated by Snowflake (through browser sign-in, or a client presenting a Snowflake token).
-   The API server then validates the caller's Snowflake token itself and admits only users holding the instance's user role (`TABSDATA_<NAME>_USR` here); holding its administrator role (`TABSDATA_<NAME>_ADM`) as well makes them a Tabsdata administrator. The user's secondary roles count.
-   Tabsdata's own user and password login is off: the Tabsdata user is the Snowflake user.
-   Cross-site requests other than page navigations are refused, and every other endpoint is private to the application.
