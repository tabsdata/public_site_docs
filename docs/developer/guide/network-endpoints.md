# Network Endpoints

> The network endpoints Tabsdata functions reach, how to list them with tdk endpoints, and how they are registered and approved on Snowflake.

Source: https://docs.tabsdata.com/developer/guide/network-endpoints

Tabsdata keeps track of every network endpoint its functions reach: the hosts of the systems its sources and destinations read and write, and the hosts a project's own code calls. It keeps them as an inventory, at the level of the system, of each project and of each collection, on every provider: Kubernetes, a local instance and Snowflake alike.

On Snowflake, Tabsdata integrates with Snowflake's network access controls (network rules and external access integrations): it registers the endpoints there, for an administrator to approve, and validates their current status.

On Kubernetes, Tabsdata provides the inventory of endpoints for the cloud administrator to register in the VPC configuration.

| Word | What it is |
| --- | --- |
| Endpoint | A `host` or `host:port` a function reaches; without a port, 443 |
| System endpoint | One the instance itself reaches, defined when Tabsdata is installed |
| Connection endpoint | One a source or destination collection's connection reaches, found from the connection's definition |
| Project endpoint | One declared in a project secret, as a `TD_ENDPOINT_*` key |
| Access | Where the provider is integrated, the request Tabsdata registered there for an owner's endpoints |
| State | Whether the provider lets functions reach the endpoint; only Snowflake reports one today |

## Where endpoints come from

| Level | Endpoints | Defined when |
| --- | --- | --- |
| System | The instance's own: its database, its storage, its LLM provider | Tabsdata is installed (see the [installation guide](https://docs.tabsdata.com/developer/guide/install)) |
| Collection | The hosts its connection reaches: a database server, a bucket, a warehouse account, an API | A source or destination collection is created, or its connection updated: the connector reports the hosts its definition names |
| Project | The hosts in the values of the project's `TD_ENDPOINT_*` secret keys | Project secrets are added or changed |

The system endpoints must be open for Tabsdata to function properly: without its database and storage the instance does not start (on Snowflake, `tdkserver create` and `start` stop until they are approved). They are listed in the inventory only where the provider is integrated, from the accesses registered there. The collection and project endpoints must be open for the functions that use them to run.

A connection's definition does not always name every host its driver reaches. Some are found only at run time, and the connector cannot report them:

| Connector | Discovered | Also reached, to register as project endpoints |
| --- | --- | --- |
| Kafka | The bootstrap servers | Each broker they advertise, such as `10.0.12.34:9094`, or `b-1.<cluster>.kafka.<region>.amazonaws.com:9094` on MSK |
| MongoDB, `mongodb+srv://` | The SRV name | The members its DNS record lists (`cluster0-shard-00-00.<id>.mongodb.net:27017`, ...) |
| Salesforce | `login.salesforce.com:443` | The org's instance, when `instance_url` is not given, and its file hosts |

The same goes for the hosts a function's own code calls, in a transformer or in a UDF it applies: an enrichment API, a model endpoint. Those are project endpoints too.

## Registering project endpoints

A project endpoint is the value of a project secret key whose name starts with `TD_ENDPOINT_` (in any case), one endpoint per key:

```yaml
endpoints:
  TD_ENDPOINT_KAFKA_B1: 10.0.12.34:9094
  TD_ENDPOINT_KAFKA_B2: 10.0.12.35:9094
  TD_ENDPOINT_KAFKA_B3: 10.0.12.36:9094
  TD_ENDPOINT_RATES_API: api.rates.example.com
```

```bash
tdk project update --name sales --secrets-file secrets.yaml
```

`--secrets-file` replaces every secret of the project: list the existing ones too, with an empty value to keep each (`tdk project secrets --name sales` lists their names and keys).

A project endpoint is open to every function of the project, and its code reads it like any other secret, so the host it calls is the one the inventory holds:

```python
import requests

import tabsdatak.api as td
from tabsdatak.api import FunctionCtx


@td.transformer(input_tables=["orders"], output_tables=["orders_priced"])
def price(orders: td.TableFrameSpec, ctx: FunctionCtx) -> td.TableFrameSpec:
    host = ctx.secret("endpoints", "TD_ENDPOINT_RATES_API")
    rates = requests.get(f"https://{host}/v1/rates", timeout=30).json()
    ...
```

## The inventory

`tdk endpoints` lists the endpoints at each level, on every provider:

```bash
tdk endpoints                                # every project you can view, and their collections
tdk endpoints --proj sales                   # one project, and its collections
tdk endpoints --proj sales --coll kafka_in   # one project, and one of its collections
```

The project's endpoints have no collection; a collection's are those of its connection.

### On Kubernetes and local instances

Tabsdata lists the project and collection endpoints it holds, with no access and every state `unknown`, since nothing outside Tabsdata keeps a record of them. For `tdk endpoints --proj sales --coll kafka_in`:

```text
Network endpoints
┏━━━━━━━━┳━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┓
┃ Access ┃ Label ┃ Project ┃ Collection ┃ Endpoint                  ┃ State   ┃
┡━━━━━━━━╇━━━━━━━╇━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━┩
│ -      │ -     │ sales   │ -          │ 10.0.12.34:9094           │ unknown │
│ -      │ -     │ sales   │ -          │ 10.0.12.35:9094           │ unknown │
│ -      │ -     │ sales   │ -          │ 10.0.12.36:9094           │ unknown │
│ -      │ -     │ sales   │ -          │ api.rates.example.com:443 │ unknown │
│ -      │ -     │ sales   │ kafka_in   │ kafka.example.com:9092    │ unknown │
└────────┴───────┴─────────┴────────────┴───────────────────────────┴─────────┘
Number of endpoints: 5
This server keeps no network accesses: every state is unknown, and functions reach each endpoint as the network allows.
```

In a cluster whose egress is restricted (a cloud Kubernetes cluster in a VPC: security groups, firewall rules, network policies, an egress proxy), that list is what to open, together with the instance's own database and storage. Run `tdk endpoints` after creating or changing a source or destination collection, or a project's secrets, and open what it lists: Tabsdata changes no network configuration there.

### On Snowflake

The same endpoints, each with the access Tabsdata registered in Snowflake for it and the state Snowflake reports, and the instance's own as well (ids shortened):

```text
Network endpoints
┏━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━┓
┃ Access      ┃ Label                                        ┃ Project ┃ Collection ┃ Endpoint                                 ┃ State    ┃
┡━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━┩
│ TD_DATABASE │ System: Database access                      │ -       │ -          │ pg-abc123.snowflake.app:5432             │ approved │
│ TD_STORAGE  │ System: Storage access                       │ -       │ -          │ my-bucket.s3.us-east-1.amazonaws.com:443 │ approved │
│ PRJ_06H8K2  │ Project: sales access (06h8k2)               │ sales   │ -          │ 10.0.12.34:9094                          │ pending  │
│ PRJ_06H8K2  │ Project: sales access (06h8k2)               │ sales   │ -          │ 10.0.12.35:9094                          │ pending  │
│ PRJ_06H8K2  │ Project: sales access (06h8k2)               │ sales   │ -          │ 10.0.12.36:9094                          │ pending  │
│ PRJ_06H8K2  │ Project: sales access (06h8k2)               │ sales   │ -          │ api.rates.example.com:443                │ pending  │
│ CON_06H9P4  │ Connection: sales / kafka_in access (06h9p4) │ sales   │ kafka_in   │ kafka.example.com:9092                   │ approved │
└─────────────┴──────────────────────────────────────────────┴─────────┴────────────┴──────────────────────────────────────────┴──────────┘
Number of endpoints: 7
Functions reach only approved endpoints: an administrator of the platform approves the others.
```

Here the bootstrap server is open, but the brokers it advertises are not yet, so the publisher of `kafka_in` cannot read until an administrator approves `PRJ_06H8K2`.

| State | Meaning |
| --- | --- |
| `approved` | Functions may reach it |
| `pending` | Registered, and waiting for an administrator to approve it |
| `declined` | An administrator declined it; functions cannot reach it |
| `missing` | Tabsdata knows it, but Snowflake holds no request for it; updating the collection's connection, or the project's secrets, registers it again |
| `unknown` | The provider keeps no network accesses (Kubernetes, a local instance), or they could not be read |

`tdk connection get --name kafka_in --proj sales` gives the same for one connection: its `endpoints`, its project's `project_endpoints`, and `instance_endpoints_approved`.

## The Snowflake integration

Tabsdata keeps Snowflake's network configuration in step with its endpoints, automatically:

| When | In Snowflake |
| --- | --- |
| A source or destination collection is created, or project secrets with `TD_ENDPOINT_*` keys are added | Its endpoints are registered, for an account administrator to approve |
| The collection's connection, or the project's secrets, change | The registered endpoints are updated to match, and the change waits for approval |
| The collection or the project is deleted, or its last endpoint removed | Its endpoints are unregistered |

Tabsdata reports the status of each endpoint (`tdk endpoints`, above), and the command that registered them says when they wait for approval:

```text
Note: An account administrator must approve the network access of this connection before its
functions can reach kafka.example.com:9092: in Snowsight, Data Products > Apps > TABSDATA_<NAME> >
Configurations > External access integrations, 'Connection: sales / kafka_in access (06h9p4)'.
```

Until they are approved, whatever tries to use them fails. A Snowflake account administrator approves them in Snowflake, with SQL or in Snowsight (below). Once approved, the next run reaches them; a run that failed while they waited stays failed, so trigger it again.

### Approving

Approving or declining requires the account privilege `MANAGE APPLICATION SPECIFICATIONS`, which the `ACCOUNTADMIN` and `SECURITYADMIN` roles have.

To see the endpoints of a Tabsdata application in Snowflake, with their status:

```sql
show specifications in application TABSDATA_<NAME>;
```

To approve the pending ones of an access (the `Access` column of `tdk endpoints`), with the `sequence_number` of its `PENDING` row:

```sql
alter application TABSDATA_<NAME> approve specification PRJ_06H8K2 sequence_number = 2;
```

They can also be approved in Snowsight, on the application's page.
