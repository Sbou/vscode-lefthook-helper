# Lefthook Helper

VS Code extension for [Lefthook](https://github.com/evilmartians/lefthook) integration.

This extension executes `lefthook` hooks, as defined by means of a configuration file for [Lefthook](https://github.com/evilmartians/lefthook).
The `lefthook-helper` parses `lefthook.yml` files in a location of your choice.

## Types of hooks

This extension distinguishes between two different types of hooks: *fixes* and *checks*.

### Differences

Fixes are expected to perform file operations, and change the content of files (e.g. formatters). Thus, fixes are executed in sequence and are not allowed to run concurrently to avoid conflicts.

Checks are hooks that do not change the content of files, but merely check the files with a certain tool (e.g. linters). These hooks can be executed concurrently. This allows independent tasks with their own problem matchers, enabling reliable problem detection in the *Problems* panel.

### Detection of hook type

This extension assumes the type of a hook based on its `id` (command name in `lefthook.yml`).

If a hook identification contains one of the substrings:
- `fix`
- `format`
- `sort`

the hook is considered a **fix**.

If a hook identification contains one of the substrings:
- `lint`
- `check`
- `analyze`
- `test`
- `build`
- `type-check`

the hook is considered a **check**.

If none of the above substrings are included in the hook identification, the hook is considered a **check** as a fallback.

## Interaction with the extension

This extension provides an automatic trigger of hooks on saving a file, as well as commands for manually triggering hook execution. See [the configuration section](#configuration), for setup.

Find the commands that are exposed, by typing `Lefthook` in the [command palette](https://code.visualstudio.com/docs/getstarted/userinterface#_command-palette). It gives you options to run lefthook hooks (checks, fixes, or all hooks) on a selection of files (the current file, or all files).

### Commands

- `Lefthook: Run (Current File)`
- `Lefthook: Run (All Files)`
- `Lefthook: Run Fixes (Current File)`
- `Lefthook: Run Fixes (All Files)`
- `Lefthook: Run Checks (Current File)`
- `Lefthook: Run Checks (All Files)`

## Configuration

### Select the `lefthook.yml` file

You can set the `lefthook-helper.configPath` variable to the path of your `lefthook.yml` configuration, if it is not located in the workspace root (the default setting).
This path is relative to the currently open workspace folder.

Example:
```json
"lefthook-helper.configPath": "config/lefthook.yml"
```
Default: `"lefthook.yml"`

### Custom Executable Path

You can configure the path to your `lefthook` executable. This is useful if you install lefthook via tools like `mise`, `asdf`, or if it is not in your global PATH.

Example:
```json
"lefthook-helper.executablePath": "/usr/local/bin/lefthook"
```
Default: `"lefthook"`

### Activity on saving a file

#### Automatic trigger

For triggering hooks when saving a file, this extension allows to set the type of hooks to run on save by means of the configuration variable `lefthook-helper.runOnSave`.
This can either be set to `fixes`, `checks`, `all hooks` or `none`.

Example:
```json
"lefthook-helper.runOnSave": "checks"
```

Default: `"none"`

## Problem Matchers

Integrated problem matchers for popular tools are available to show errors/warnings in the "Problems" panel:
- Hadolint
- Ruff
- Checkov
- Yamllint
- Actionlint
- Pyright
- TFLint

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development documentation.
