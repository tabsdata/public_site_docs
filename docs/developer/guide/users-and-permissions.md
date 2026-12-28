# Users and Permissions

> How to create Tabsdata users and grant them permissions on projects and on the system with tdk.

Source: https://docs.tabsdata.com/developer/guide/users-and-permissions

A **user** is an account on the Tabsdata server that people and automation log in with. What a user can do is decided by the **permissions** granted to it. A permission applies either to one project or to the whole system.

A new instance comes with the user `admin`, whose password is `tabsdata`. Change the password before other people use the instance.

## Permissions

`tdk permission` grants five permissions:

| Permission | Scope | Allows |
| --- | --- | --- |
| `view_project` | One project | Reading the project: its collections, functions, tables and runs. |
| `develop_project` | One project | Development work in the project: creating and changing collections, registering and triggering functions, and cancelling or recovering runs. |
| `manage_project` | One project | Everything `develop_project` allows, plus updating or deleting the project, changing its groups and managing its secrets. |
| `create_projects` | System | Creating projects. |
| `manage_system` | System | Administering users, permission grants and roles, with authority over every project. |

A higher permission includes the lower ones. A user with `manage_project` on a project can do development work there. A user with `manage_system` holds that authority in every project.

A project-scoped permission is granted on a project, with `--proj`. A system-scoped permission is granted without one. A permission on every project at once, such as viewing all projects, cannot be granted with `tdk permission`. Grant it per project instead.

Service tokens carry only `view_project` and `develop_project` from their owner. See [Service Tokens](https://docs.tabsdata.com/developer/guide/service-tokens).

## Manage users

Managing users and permissions takes `manage_system`.

```bash
# create a user; tdk prompts for the password when --password is left out
tdk user create --name jane --full-name "Jane Smith" --email jane@example.com

# list users, or show one
tdk user list
tdk user get --name jane

# change a user's password
tdk user update --name jane --password '<new password>'

# disable a user, then enable it again
tdk user update --name jane --enabled false
tdk user update --name jane --enabled true

# delete a user
tdk user delete --name jane --confirm delete
```

A disabled user cannot log in. Its service tokens stop working. `tdk user create --disabled` creates a user that starts disabled.

## Grant and revoke permissions

```bash
# let jane develop in the sales project
tdk permission grant --user jane --permission develop_project --proj sales

# let jane create projects
tdk permission grant --user jane --permission create_projects

# take a permission away
tdk permission revoke --user jane --permission develop_project --proj sales
```

## Check who has access

`tdk permission list` answers two questions. With `--user`, it lists the permissions a user holds, with the project of each project-scoped one. With `--proj`, it lists everyone with authority on a project. Each row says where the authority comes from: a grant on the project, or `manage_system`.

```bash
tdk permission list --user jane
tdk permission list --proj sales
```

`--user` and `--proj` cannot be used together.

See the [CLI Reference](https://docs.tabsdata.com/cli/tdk/permission/) for every flag of these commands.
