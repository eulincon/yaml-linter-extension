import * as vscode from 'vscode';
import * as yaml from 'yaml';

export class CustomRules {
    
    getCustomCompletions(document: vscode.TextDocument, position: vscode.Position): vscode.CompletionItem[] {
        const completions: vscode.CompletionItem[] = [];
        
        // Adicione suas regras de autocomplete customizadas aqui
        const customCompletions = [
            { label: 'apiVersion', kind: vscode.CompletionItemKind.Property, detail: 'Kubernetes API Version' },
            { label: 'kind', kind: vscode.CompletionItemKind.Property, detail: 'Kubernetes Resource Kind' },
            { label: 'metadata', kind: vscode.CompletionItemKind.Property, detail: 'Kubernetes Metadata' },
            { label: 'spec', kind: vscode.CompletionItemKind.Property, detail: 'Kubernetes Spec' },
        ];

        customCompletions.forEach(item => {
            const completion = new vscode.CompletionItem(item.label, item.kind);
            completion.detail = item.detail;
            completions.push(completion);
        });

        return completions;
    }

    validateYAML(document: vscode.TextDocument, parsedYaml: any): vscode.Diagnostic[] {
        const diagnostics: vscode.Diagnostic[] = [];
        
        // Exemplo de regras customizadas
        diagnostics.push(...this.validateRequiredFields(document, parsedYaml));
        diagnostics.push(...this.validateFieldTypes(document, parsedYaml));
        diagnostics.push(...this.validatePatterns(document, parsedYaml));
        
        return diagnostics;
    }

    private validateRequiredFields(document: vscode.TextDocument, parsedYaml: any): vscode.Diagnostic[] {
        const diagnostics: vscode.Diagnostic[] = [];
        const requiredFields = ['apiVersion', 'kind', 'metadata']; // Exemplo para Kubernetes
        
        requiredFields.forEach(field => {
            if (!parsedYaml || !parsedYaml[field]) {
                // Encontra a posição aproximada do campo
                for (let i = 0; i < document.lineCount; i++) {
                    const line = document.lineAt(i);
                    if (line.text.includes(field + ':')) {
                        const diagnostic = new vscode.Diagnostic(
                            line.range,
                            `Required field '${field}' is missing`,
                            vscode.DiagnosticSeverity.Error
                        );
                        diagnostic.source = 'yaml-linter';
                        diagnostics.push(diagnostic);
                        break;
                    }
                }
            }
        });
        
        return diagnostics;
    }

    private validateFieldTypes(document: vscode.TextDocument, parsedYaml: any): vscode.Diagnostic[] {
        const diagnostics: vscode.Diagnostic[] = [];
        
        // Exemplo: valida se 'replicas' é um número
        if (parsedYaml?.spec?.replicas !== undefined && typeof parsedYaml.spec.replicas !== 'number') {
            // Encontra a linha do campo
            for (let i = 0; i < document.lineCount; i++) {
                const line = document.lineAt(i);
                if (line.text.includes('replicas:')) {
                    const diagnostic = new vscode.Diagnostic(
                        line.range,
                        "Field 'replicas' must be a number",
                        vscode.DiagnosticSeverity.Error
                    );
                    diagnostic.source = 'yaml-linter';
                    diagnostics.push(diagnostic);
                    break;
                }
            }
        }
        
        return diagnostics;
    }

    private validatePatterns(document: vscode.TextDocument, parsedYaml: any): vscode.Diagnostic[] {
        const diagnostics: vscode.Diagnostic[] = [];
        
        // Exemplo: valida padrão de nome
        if (parsedYaml?.metadata?.name) {
            const name = parsedYaml.metadata.name;
            const namePattern = /^[a-z0-9]([-a-z0-9]*[a-z0-9])?$/;
            
            if (!namePattern.test(name)) {
                for (let i = 0; i < document.lineCount; i++) {
                    const line = document.lineAt(i);
                    if (line.text.includes('name:') && line.text.includes(name)) {
                        const diagnostic = new vscode.Diagnostic(
                            line.range,
                            "Name must consist of lower case alphanumeric characters or '-', and must start and end with an alphanumeric character",
                            vscode.DiagnosticSeverity.Error
                        );
                        diagnostic.source = 'yaml-linter';
                        diagnostics.push(diagnostic);
                        break;
                    }
                }
            }
        }
        
        return diagnostics;
    }
}