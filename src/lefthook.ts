import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import * as yaml from 'js-yaml';
import { knownCheckPatterns, knownFixPatterns } from './known_hook_patterns';

export interface LefthookHook {
    id: string;
    description?: string;
    isFix: boolean;
    isCheck: boolean;
    task?: vscode.Task;
}

export class LefthookWrapper {
    public hooks: LefthookHook[] = [];
    public checkHooks: LefthookHook[] = [];
    public fixHooks: LefthookHook[] = [];
    public notFixHooks: LefthookHook[] = [];

    public currentWorkspaceFolder: vscode.WorkspaceFolder | undefined;
    public currentWorkspaceFolderPath: string | undefined;
    public absoluteConfigPath: string | undefined;

    constructor() {
        if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
            this.currentWorkspaceFolder = vscode.workspace.workspaceFolders[0];
            this.currentWorkspaceFolderPath = this.currentWorkspaceFolder.uri.fsPath;
        }
    }

    public parseConfig() {
        this.hooks = [];
        this.checkHooks = [];
        this.fixHooks = [];
        this.notFixHooks = [];
        this.absoluteConfigPath = undefined;

        if (!this.currentWorkspaceFolderPath) {
            return;
        }

        const configPathVar = vscode.workspace.getConfiguration('lefthook-helper').get<string>('configPath');
        if (!configPathVar) {
            return;
        }

        this.absoluteConfigPath = path.join(this.currentWorkspaceFolderPath, configPathVar);

        if (!fs.existsSync(this.absoluteConfigPath)) {
            // Also check for .yml if .yaml was specified or vice versa, or lefthook.yml vs lefthook.yaml
            // For now, strict to config
            return;
        }

        try {
            const fileContents = fs.readFileSync(this.absoluteConfigPath, 'utf8');
            const data = yaml.load(fileContents) as any; // eslint-disable-line @typescript-eslint/no-explicit-any

            if (!data) {
                return;
            }

            // Lefthook config structure:
            // pre-commit:
            //   commands:
            //     foo: ...
            //     bar: ...

            // We are interested in parsing potential commands to run.
            // For now, let's look at `pre-commit` commands, as that's the most common use case for "running on file".
            // But lefthook has many hooks.
            // Let's aggregate all commands from standard hooks?
            // "pre-commit", "pre-push", etc.

            // Focus on pre-commit for now as it relates to "run on save" or "run current file" 
            
            // Or maybe just parse ALL keys that have 'commands'?
            
            // Let's stick to pre-commit for specific file running context usually.
            // If user wants to run all, we might need more.
            
           
            const hookType = 'pre-commit';
            if (data[hookType] && data[hookType].commands) {
                 const commands = data[hookType].commands;
                 for (const commandName in commands) {
                     const hookId = commandName; // In lefthook, the key is the name/id
                     
                     let isFix = false;
                     let isCheck = false;

                     // Determine type
                     if (knownFixPatterns.some(pattern => hookId.toLowerCase().includes(pattern))) {
                         isFix = true;
                     }
                     
                     // If it's not a fix, assume check if it matches check patterns OR default to check if strictness needed?
                     // pre-commit-helper logic: if not fix, is check? or explicit check list?
                     // pre-commit-helper uses strict lists.
                     
                     if (knownCheckPatterns.some(pattern => hookId.toLowerCase().includes(pattern))) {
                         isCheck = true;
                     }
                     
                     // Fallback: checks are usually anything that isn't explicitly a fix?
                     // Or maybe we treat everything as a check unless it's a fix?
                     if (!isFix && !isCheck) {
                         isCheck = true; 
                     }

                     const hook: LefthookHook = {
                         id: hookId,
                         isFix: isFix,
                         isCheck: isCheck
                     };
                     
                     this.hooks.push(hook);
                     if (isFix) {
                         this.fixHooks.push(hook);
                     } else {
                        // For creating "fix" task that excludes checks
                         this.notFixHooks.push(hook);
                     }
                     
                     if (isCheck) {
                         this.checkHooks.push(hook);
                     }
                 }
            }


        } catch (e) {
            console.error(e);
        }
    }
}
