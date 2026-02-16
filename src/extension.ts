import * as vscode from 'vscode';
import { LefthookWrapper } from './lefthook';
import { createTasksForHooks, TargetFiles } from './tasks';

let hookHandler: LefthookWrapper | undefined;
let outputChannel: vscode.OutputChannel;

export function activate(context: vscode.ExtensionContext) {
    const workspaceRoot = (vscode.workspace.workspaceFolders && (vscode.workspace.workspaceFolders.length > 0))
        ? vscode.workspace.workspaceFolders[0].uri.fsPath : undefined;
    if (!workspaceRoot) {
        return;
    }

    outputChannel = vscode.window.createOutputChannel("Lefthook Helper");
    hookHandler = new LefthookWrapper();
    
    // Register Commands
    context.subscriptions.push(
        vscode.commands.registerCommand("lefthook-helper.runAllFiles", () => run('all hooks', 'all files'))
    );
    context.subscriptions.push(
         vscode.commands.registerCommand("lefthook-helper.runCurrentFile", () => run('all hooks', 'current file'))
    );
     context.subscriptions.push(
        vscode.commands.registerCommand("lefthook-helper.runChecksAllFiles", () => run('checks', 'all files'))
    );
    context.subscriptions.push(
         vscode.commands.registerCommand("lefthook-helper.runChecksCurrentFile", () => run('checks', 'current file'))
    );
     context.subscriptions.push(
        vscode.commands.registerCommand("lefthook-helper.runFixesAllFiles", () => run('fixes', 'all files'))
    );
    context.subscriptions.push(
         vscode.commands.registerCommand("lefthook-helper.runFixesCurrentFile", () => run('fixes', 'current file'))
    );

    // On Save
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(() => {
            const runOnSave = vscode.workspace.getConfiguration('lefthook-helper').get<string>('runOnSave');
            if (runOnSave && runOnSave !== 'none') {
                run(runOnSave as 'fixes' | 'checks' | 'all hooks' | 'none', 'current file');
            }
        })
    );
}

export function deactivate() {}

async function run(
    hooksToRun: 'fixes' | 'checks' | 'all hooks' | 'none',
    targetFiles: TargetFiles
) {
    if (!hookHandler || !hookHandler.currentWorkspaceFolder) {
        return;
    }

    outputChannel.appendLine(`Running ${hooksToRun} on ${targetFiles}...`);
    
    // Refresh hooks
    hookHandler.parseConfig();
    
    if (hookHandler.hooks.length === 0) {
        outputChannel.appendLine("No hooks found in lefthook.yml");
        return;
    }

    // Filter hooks
    let selectedHooks = hookHandler.hooks;
    if (hooksToRun === 'checks') {
        selectedHooks = hookHandler.checkHooks;
    } else if (hooksToRun === 'fixes') {
        selectedHooks = hookHandler.fixHooks;
    }

    const tasks = createTasksForHooks(selectedHooks, targetFiles, hookHandler.currentWorkspaceFolder);

    for (const task of tasks) {
        outputChannel.appendLine(`Executing: ${task.name}`);
        await vscode.tasks.executeTask(task);
    }
}
