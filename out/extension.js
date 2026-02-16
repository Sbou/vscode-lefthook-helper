"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = require("vscode");
const lefthook_1 = require("./lefthook");
const tasks_1 = require("./tasks");
let hookHandler;
let outputChannel;
function activate(context) {
    const workspaceRoot = (vscode.workspace.workspaceFolders && (vscode.workspace.workspaceFolders.length > 0))
        ? vscode.workspace.workspaceFolders[0].uri.fsPath : undefined;
    if (!workspaceRoot) {
        return;
    }
    outputChannel = vscode.window.createOutputChannel("Lefthook Helper");
    hookHandler = new lefthook_1.LefthookWrapper();
    // Register Commands
    context.subscriptions.push(vscode.commands.registerCommand("lefthook-helper.runAllFiles", () => run('all hooks', 'all files')));
    context.subscriptions.push(vscode.commands.registerCommand("lefthook-helper.runCurrentFile", () => run('all hooks', 'current file')));
    context.subscriptions.push(vscode.commands.registerCommand("lefthook-helper.runChecksAllFiles", () => run('checks', 'all files')));
    context.subscriptions.push(vscode.commands.registerCommand("lefthook-helper.runChecksCurrentFile", () => run('checks', 'current file')));
    context.subscriptions.push(vscode.commands.registerCommand("lefthook-helper.runFixesAllFiles", () => run('fixes', 'all files')));
    context.subscriptions.push(vscode.commands.registerCommand("lefthook-helper.runFixesCurrentFile", () => run('fixes', 'current file')));
    // On Save
    context.subscriptions.push(vscode.workspace.onDidSaveTextDocument(() => {
        const runOnSave = vscode.workspace.getConfiguration('lefthook-helper').get('runOnSave');
        if (runOnSave && runOnSave !== 'none') {
            run(runOnSave, 'current file');
        }
    }));
}
exports.activate = activate;
function deactivate() { }
exports.deactivate = deactivate;
function run(hooksToRun, targetFiles) {
    return __awaiter(this, void 0, void 0, function* () {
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
        }
        else if (hooksToRun === 'fixes') {
            selectedHooks = hookHandler.fixHooks;
        }
        const tasks = (0, tasks_1.createTasksForHooks)(selectedHooks, targetFiles, hookHandler.currentWorkspaceFolder);
        for (const task of tasks) {
            outputChannel.appendLine(`Executing: ${task.name}`);
            yield vscode.tasks.executeTask(task);
        }
    });
}
//# sourceMappingURL=extension.js.map