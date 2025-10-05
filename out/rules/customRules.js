"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomRules = void 0;
const vscode = __importStar(require("vscode"));
class CustomRules {
    getCustomCompletions(document, position) {
        const completions = [];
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
    validateYAML(document, parsedYaml) {
        const diagnostics = [];
        // Exemplo de regras customizadas
        diagnostics.push(...this.validateRequiredFields(document, parsedYaml));
        diagnostics.push(...this.validateFieldTypes(document, parsedYaml));
        diagnostics.push(...this.validatePatterns(document, parsedYaml));
        return diagnostics;
    }
    validateRequiredFields(document, parsedYaml) {
        const diagnostics = [];
        const requiredFields = ['apiVersion', 'kind', 'metadata']; // Exemplo para Kubernetes
        requiredFields.forEach(field => {
            if (!parsedYaml || !parsedYaml[field]) {
                // Encontra a posição aproximada do campo
                for (let i = 0; i < document.lineCount; i++) {
                    const line = document.lineAt(i);
                    if (line.text.includes(field + ':')) {
                        const diagnostic = new vscode.Diagnostic(line.range, `Required field '${field}' is missing`, vscode.DiagnosticSeverity.Error);
                        diagnostic.source = 'yaml-linter';
                        diagnostics.push(diagnostic);
                        break;
                    }
                }
            }
        });
        return diagnostics;
    }
    validateFieldTypes(document, parsedYaml) {
        const diagnostics = [];
        // Exemplo: valida se 'replicas' é um número
        if (parsedYaml?.spec?.replicas !== undefined && typeof parsedYaml.spec.replicas !== 'number') {
            // Encontra a linha do campo
            for (let i = 0; i < document.lineCount; i++) {
                const line = document.lineAt(i);
                if (line.text.includes('replicas:')) {
                    const diagnostic = new vscode.Diagnostic(line.range, "Field 'replicas' must be a number", vscode.DiagnosticSeverity.Error);
                    diagnostic.source = 'yaml-linter';
                    diagnostics.push(diagnostic);
                    break;
                }
            }
        }
        return diagnostics;
    }
    validatePatterns(document, parsedYaml) {
        const diagnostics = [];
        // Exemplo: valida padrão de nome
        if (parsedYaml?.metadata?.name) {
            const name = parsedYaml.metadata.name;
            const namePattern = /^[a-z0-9]([-a-z0-9]*[a-z0-9])?$/;
            if (!namePattern.test(name)) {
                for (let i = 0; i < document.lineCount; i++) {
                    const line = document.lineAt(i);
                    if (line.text.includes('name:') && line.text.includes(name)) {
                        const diagnostic = new vscode.Diagnostic(line.range, "Name must consist of lower case alphanumeric characters or '-', and must start and end with an alphanumeric character", vscode.DiagnosticSeverity.Error);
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
exports.CustomRules = CustomRules;
//# sourceMappingURL=customRules.js.map