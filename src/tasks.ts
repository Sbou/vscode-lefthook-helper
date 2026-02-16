import * as vscode from 'vscode';
import { LefthookHook } from './lefthook';

export const taskPrefix: string = 'lefthook';
export type TargetFiles = 'current file' | 'all files';

const defaultPresentationOptions: vscode.TaskPresentationOptions = {
    clear: true,
    echo: true,
    focus: false,
    panel: vscode.TaskPanelKind.Dedicated, // Keep open to see output
    reveal: vscode.TaskRevealKind.Always,
    showReuseMessage: false
};



export function createLefthookTask(
    hookName: string, // e.g. "pre-commit" or specific command
    commandName: string | undefined, // if running a specific command
    targetFiles: TargetFiles,
    workspaceFolder: vscode.WorkspaceFolder
): vscode.Task {
    
    // Get executable path from config
    const executablePath = vscode.workspace.getConfiguration('lefthook-helper').get<string>('executablePath') || 'lefthook';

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
    } else {
         // The current file reference '${file}' is replaced by the vscode task runner on execution?
         // ProcessExecution doesn't automatically replace variables like ${file} unless using ShellExecution with command string?
         // Or we resolve it ourselves.
         // Better resolve ourselves if possible, or use ShellExecution.
         // pre-commit-helper used ProcessExecution and passed '${file}'? 
         // Ah, in `tasks.json` variable substitution works. But when creating tasks programmatically?
         // vscode.Task with ProcessExecution supports variable substitution in args?
         // Let's assume yes or resolve it.
         // Actually, if we use `vscode.window.activeTextEditor.document.fileName` we can pass exact path.
         
         const file = vscode.window.activeTextEditor?.document.fileName;
         if (file) {
             args.push('--files', file); 
         } else {
             // Fallback if no file open?
             // Maybe warning
         }
    }
    
    // Problem Matchers
    // If specific command is run, we try to match it.
    // If multiple commands (all hooks), we might need multiple matchers?
    // VS Code allows multiple matchers.
    
    let problemMatchers: string[] = [];
    if (commandName) {
        // Try to find a matcher for this command
        // We defined matchers with names like "ruff", "hadolint" in package.json
        // We can just add them.
        problemMatchers.push(`$${commandName}`);
    } else {
        // If running all, maybe add all known matchers? 
        // Or just generic ones?
        // Adding all might be noisy if they trigger effectively on anything?
        // Matchers usually look for specific patterns.
        // Let's add the common ones we defined.
        const commonMatchers = ['hadolint', 'ruff', 'checkov', 'yamllint', 'actionlint', 'pyright', 'tflint'];
        problemMatchers = commonMatchers.map(m => `$${m}`);
    }


    const processExecution = new vscode.ProcessExecution(
        executablePath,
        args,
        {
             cwd: workspaceFolder.uri.fsPath 
        }
    );

    let taskName = `${taskPrefix}: ${hookName}`;
    if (commandName) {
        taskName += `/${commandName}`;
    }
    if (targetFiles === 'all files') {
        taskName += ' (All Files)';
    } else {
        taskName += ' (Current File)';
    }

    const task = new vscode.Task(
        { type: taskPrefix, task: taskName },
        workspaceFolder,
        taskName,
        taskPrefix,
        processExecution,
        problemMatchers
    );

    task.presentationOptions = defaultPresentationOptions;
    
    return task;
}

export function createTasksForHooks(
    hooks: LefthookHook[],
    targetFiles: TargetFiles,
    workspaceFolder: vscode.WorkspaceFolder
): vscode.Task[] {
    const tasks: vscode.Task[] = [];
    for (const hook of hooks) {
        // We create a task for "pre-commit" hook, but filtering for THIS specific command
        tasks.push(createLefthookTask('pre-commit', hook.id, targetFiles, workspaceFolder));
    }
    return tasks;
}
