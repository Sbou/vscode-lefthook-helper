"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTasksForHooks = exports.createLefthookTask = exports.taskPrefix = void 0;
const vscode = require("vscode");
exports.taskPrefix = 'lefthook';
const defaultPresentationOptions = {
    clear: true,
    echo: true,
    focus: false,
    panel: vscode.TaskPanelKind.Dedicated,
    reveal: vscode.TaskRevealKind.Always,
    showReuseMessage: false
};
function createLefthookTask(hookName, // e.g. "pre-commit" or specific command
commandName, // if running a specific command
targetFiles, workspaceFolder) {
    var _a;
    // Get executable path from config
    const executablePath = vscode.workspace.getConfiguration('lefthook-helper').get('executablePath') || 'lefthook';
    // Construct args
    // lefthook run <hookName> ...
    // If running specific command: lefthook run <hookName> --commands <commandName>
    // BUT lefthook syntax is `lefthook run <hook-name> [flags]`
    // To run specific commands: `lefthook run pre-commit --commands 'eslint,rubocop'`
    const args = ['run', hookName];
    if (commandName) {
        args.push('--commands', commandName);
    }
    // If running on current file (and allowed by lefthook?)
    // Lefthook generally runs on staged files.
    // To run on specific files (like current file in editor), lefthook might not strictly support passing file list easily override
    // UNLESS we force it.
    // `pre-commit` has `--files`.
    // lefthook:
    // `lefthook run pre-commit --files <file>` (Available in newer versions?)
    // Checking docs... https://github.com/evilmartians/lefthook/blob/master/docs/usage.md
    // `lefthook run <hook-name> --files <files_list>` 
    // Yes, supported.
    if (targetFiles === 'all files') {
        args.push('--all-files');
    }
    else {
        // The current file reference '${file}' is replaced by the vscode task runner on execution?
        // ProcessExecution doesn't automatically replace variables like ${file} unless using ShellExecution with command string?
        // Or we resolve it ourselves.
        // Better resolve ourselves if possible, or use ShellExecution.
        // pre-commit-helper used ProcessExecution and passed '${file}'? 
        // Ah, in `tasks.json` variable substitution works. But when creating tasks programmatically?
        // vscode.Task with ProcessExecution supports variable substitution in args?
        // Let's assume yes or resolve it.
        // Actually, if we use `vscode.window.activeTextEditor.document.fileName` we can pass exact path.
        const file = (_a = vscode.window.activeTextEditor) === null || _a === void 0 ? void 0 : _a.document.fileName;
        if (file) {
            args.push('--files', file);
        }
        else {
            // Fallback if no file open?
            // Maybe warning
        }
    }
    // Problem Matchers
    // If specific command is run, we try to match it.
    // If multiple commands (all hooks), we might need multiple matchers?
    // VS Code allows multiple matchers.
    let problemMatchers = [];
    if (commandName) {
        // Try to find a matcher for this command
        // We defined matchers with names like "ruff", "hadolint" in package.json
        // We can just add them.
        problemMatchers.push(`$${commandName}`);
    }
    else {
        // If running all, maybe add all known matchers? 
        // Or just generic ones?
        // Adding all might be noisy if they trigger effectively on anything?
        // Matchers usually look for specific patterns.
        // Let's add the common ones we defined.
        const commonMatchers = ['hadolint', 'ruff', 'checkov', 'yamllint', 'actionlint', 'pyright', 'tflint'];
        problemMatchers = commonMatchers.map(m => `$${m}`);
    }
    const processExecution = new vscode.ProcessExecution(executablePath, args, {
        cwd: workspaceFolder.uri.fsPath
    });
    let taskName = `${exports.taskPrefix}: ${hookName}`;
    if (commandName) {
        taskName += `/${commandName}`;
    }
    if (targetFiles === 'all files') {
        taskName += ' (All Files)';
    }
    else {
        taskName += ' (Current File)';
    }
    const task = new vscode.Task({ type: exports.taskPrefix, task: taskName }, workspaceFolder, taskName, exports.taskPrefix, processExecution, problemMatchers);
    task.presentationOptions = defaultPresentationOptions;
    return task;
}
exports.createLefthookTask = createLefthookTask;
function createTasksForHooks(hooks, targetFiles, workspaceFolder) {
    const tasks = [];
    for (const hook of hooks) {
        // We create a task for "pre-commit" hook, but filtering for THIS specific command
        tasks.push(createLefthookTask('pre-commit', hook.id, targetFiles, workspaceFolder));
    }
    return tasks;
}
exports.createTasksForHooks = createTasksForHooks;
//# sourceMappingURL=tasks.js.map