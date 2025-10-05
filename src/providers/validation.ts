import * as vscode from 'vscode';
import { CustomRules } from '../rules/customRules';
import * as yaml from 'yaml';

export class YAMLValidationProvider implements vscode.DocumentFormattingEditProvider {
    private rules: CustomRules;
    private diagnosticCollection: vscode.DiagnosticCollection;

    constructor() {
        this.rules = new CustomRules();
        this.diagnosticCollection = vscode.languages.createDiagnosticCollection('yaml-linter');
    }

    provideDocumentFormattingEdits(
        document: vscode.TextDocument,
        options: vscode.FormattingOptions,
        token: vscode.CancellationToken
    ): vscode.ProviderResult<vscode.TextEdit[]> {
        this.validateDocument(document);
        return []; // Retorna edições de formatação se necessário
    }

    public validateDocument(document: vscode.TextDocument): void {
        const diagnostics: vscode.Diagnostic[] = [];
        
        try {
            // Validação básica de sintaxe YAML
            const parsed = yaml.parse(document.getText());
            
            // Aplica regras customizadas
            diagnostics.push(...this.rules.validateYAML(document, parsed));
            
            // Validações específicas
            diagnostics.push(...this.validateIndentation(document));
            diagnostics.push(...this.validateDuplicates(document));
            
        } catch (error: any) {
            // Erro de parsing YAML
            const errorDiagnostic = this.createErrorDiagnostic(
                error.message,
                new vscode.Range(0, 0, 0, 0)
            );
            diagnostics.push(errorDiagnostic);
        }

        this.diagnosticCollection.set(document.uri, diagnostics);
    }

    private validateIndentation(document: vscode.TextDocument): vscode.Diagnostic[] {
        const diagnostics: vscode.Diagnostic[] = [];
        
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const text = line.text;
            
            // Verifica indentação com tabs quando deveria ser espaços
            if (text.includes('\t')) {
                const diagnostic = new vscode.Diagnostic(
                    line.range,
                    'Use spaces instead of tabs for indentation',
                    vscode.DiagnosticSeverity.Warning
                );
                diagnostic.source = 'yaml-linter';
                diagnostics.push(diagnostic);
            }
        }
        
        return diagnostics;
    }

    private validateDuplicates(document: vscode.TextDocument): vscode.Diagnostic[] {
        const diagnostics: vscode.Diagnostic[] = [];
        const keys = new Set<string>();
        
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const match = line.text.match(/^(\s*)(\w+):/);
            
            if (match) {
                const key = match[2];
                if (keys.has(key)) {
                    const diagnostic = new vscode.Diagnostic(
                        line.range,
                        `Duplicate key '${key}' found`,
                        vscode.DiagnosticSeverity.Error
                    );
                    diagnostic.source = 'yaml-linter';
                    diagnostics.push(diagnostic);
                }
                keys.add(key);
            }
        }
        
        return diagnostics;
    }

    private createErrorDiagnostic(message: string, range: vscode.Range): vscode.Diagnostic {
        const diagnostic = new vscode.Diagnostic(
            range,
            message,
            vscode.DiagnosticSeverity.Error
        );
        diagnostic.source = 'yaml-linter';
        return diagnostic;
    }
}