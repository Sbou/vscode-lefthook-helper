# Contributing

## Development

This project uses [mise](https://mise.jdx.dev/) for managing dependencies and running tasks.

### Setup

1.  Install `mise`: https://mise.jdx.dev/getting-started.html
2.  Install dependencies:
    ```bash
    mise install
    ```

### Tasks

You can use `mise` to running common tasks:

-   `mise run build`: Compile the extension.
-   `mise run dev`: Run the compiler in watch mode.
-   `mise run test`: Run tests.
-   `mise run lint`: Run linter.
-   `mise run check`: Run lint and tests.

### Running & Debugging

#### Quick Start

-   Open the project in VS Code.
-   Press `F5` to launch a new Extension Development Host window with the extension loaded.
-   Make changes in `src/extension.ts` and reload the window (`Cmd+R` or `Ctrl+R`) to see updates.

#### Debugging Workflow

1. **Set Breakpoints**: Click in the gutter next to the line number or press `F9` on the line where you want to pause execution.
   -   Good places to set breakpoints:
       -   `activate()` function in `src/extension.ts` (extension initialization)
       -   Command handlers
       -   Event listeners and callbacks

2. **Start Debugging**: Press `F5` or select **Run > Start Debugging** from the menu.
   -   This launches a new **Extension Development Host** window (a separate VS Code instance).
   -   Your extension runs in this isolated environment.

3. **Trigger Your Extension**: In the Extension Development Host window:
   -   Execute commands from the Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`)
   -   Perform actions that trigger your extension's functionality
   -   The debugger will pause at your breakpoints

4. **Inspect and Debug**:
   -   View variables, call stacks, and watch expressions in the Debug sidebar
   -   Use the Debug Console to evaluate expressions
   -   Step through code using `F10` (step over), `F11` (step into), or `Shift+F11` (step out)

5. **Reload Changes**: After making code changes:
   -   In the Extension Development Host, press `Cmd+R` (Mac) or `Ctrl+R` (Windows/Linux)
   -   Or use the **Developer: Reload Window** command
   -   Note: Some changes may require restarting the debug session (`F5` again)

#### Debugging Tips

-   **Multiple Monitors**: If you have multiple monitors, place the Extension Development Host on one screen and the debugger on another for easier workflow.
-   **Theme Differentiation**: Consider using a different color theme in the Extension Development Host to easily distinguish it from your main VS Code instance.
-   **Debug Console**: Use `console.log()` or the VS Code Output channel for logging. Messages appear in the Debug Console.
-   **Extension Not Loading**: If your extension doesn't activate:
    -   Check the `activationEvents` in `package.json`
    -   Look for errors in the Debug Console
    -   Verify your extension is properly registered

#### Troubleshooting

-   **Breakpoints not hitting**: Ensure the Extension Development Host has triggered the code path where your breakpoint is set.
-   **Extension not appearing**: Check for compilation errors by running `mise run build` or `mise run dev`.
-   **Changes not reflected**: Try fully restarting the debug session instead of just reloading the window.

### Testing & Linting

-   **Tests**: Run `npm test` or `mise run test` to execute the test suite.
-   **Linting**: Run `npm run lint` or `mise run lint` to check for code style issues.

## Guidelines

-   Please ensure that all tests pass before submitting a pull request.
-   Follow the existing code style.
