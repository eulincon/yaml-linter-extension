import * as vscode from 'vscode';
import { CustomRules } from '../rules/customRules';

export class YAMLCompletionProvider implements vscode.CompletionItemProvider {
    private rules: CustomRules;

    constructor() {
        this.rules = new CustomRules();
    }

    provideCompletionItems(
        document: vscode.TextDocument,
        position: vscode.Position,
        token: vscode.CancellationToken,
        context: vscode.CompletionContext
    ): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {
        
        const lineText = document.lineAt(position.line).text;
        const lineUntilCursor = lineText.substring(0, position.character);
        
        const completions: vscode.CompletionItem[] = [];

        // Completions baseadas na estrutura do YAML
        if (this.isAtKeyPosition(lineUntilCursor)) {
            completions.push(...this.getKeyCompletions(document, position));
        } else if (this.isAtValuePosition(lineUntilCursor)) {
            completions.push(...this.getValueCompletions(document, position));
        }

        // Completions customizadas das regras
        completions.push(...this.rules.getCustomCompletions(document, position));

        return completions;
    }

    private isAtKeyPosition(line: string): boolean {
        return line.trim().length === 0 || 
               (line.includes(':') && line.trim().endsWith('-'));
    }

    private isAtValuePosition(line: string): boolean {
        return line.includes(':') && !line.trim().endsWith(':');
    }

    private getKeyCompletions(document: vscode.TextDocument, position: vscode.Position): vscode.CompletionItem[] {
        const completions: vscode.CompletionItem[] = [];

        // Exemplo de keys comuns em YAML
        const commonKeys = [
            'name', 'version', 'description', 'type', 'properties',
            'required', 'items', 'enum', 'pattern', 'format'
        ];

        commonKeys.forEach(key => {
            const item = new vscode.CompletionItem(key, vscode.CompletionItemKind.Property);
            item.detail = `YAML Property: ${key}`;
            item.documentation = `Common YAML property key`;
            completions.push(item);
        });

        return completions;
    }

    private getValueCompletions(document: vscode.TextDocument, position: vscode.Position): vscode.CompletionItem[] {
        const completions: vscode.CompletionItem[] = [];
        
        // Exemplo de valores comuns
        const commonValues = ['string', 'number', 'boolean', 'object', 'array', 'null'];
        
        commonValues.forEach(value => {
            const item = new vscode.CompletionItem(value, vscode.CompletionItemKind.Value);
            item.detail = `YAML Value: ${value}`;
            completions.push(item);
        });

        return completions;
    }
}