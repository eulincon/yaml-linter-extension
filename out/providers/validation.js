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
exports.YAMLValidationProvider = void 0;
const vscode = __importStar(require("vscode"));
const customRules_1 = require("../rules/customRules");
const yaml = __importStar(require("yaml"));
class YAMLValidationProvider {
    constructor() {
        this.rules = new customRules_1.CustomRules();
        this.diagnosticCollection = vscode.languages.createDiagnosticCollection('yaml-linter');
    }
    provideDocumentFormattingEdits(document, options, token) {
        this.validateDocument(document);
        return []; // Retorna edições de formatação se necessário
    }
    validateDocument(document) {
        const diagnostics = [];
        try {
            // Validação básica de sintaxe YAML
            const parsed = yaml.parse(document.getText());
            // Aplica regras customizadas
            diagnostics.push(...this.rules.validateYAML(document, parsed));
            // Validações específicas
            diagnostics.push(...this.validateIndentation(document));
            diagnostics.push(...this.validateDuplicates(document));
        }
        catch (error) {
            // Erro de parsing YAML
            const errorDiagnostic = this.createErrorDiagnostic(error.message, new vscode.Range(0, 0, 0, 0));
            diagnostics.push(errorDiagnostic);
        }
        this.diagnosticCollection.set(document.uri, diagnostics);
    }
    validateIndentation(document) {
        const diagnostics = [];
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const text = line.text;
            // Verifica indentação com tabs quando deveria ser espaços
            if (text.includes('\t')) {
                const diagnostic = new vscode.Diagnostic(line.range, 'Use spaces instead of tabs for indentation', vscode.DiagnosticSeverity.Warning);
                diagnostic.source = 'yaml-linter';
                diagnostics.push(diagnostic);
            }
        }
        return diagnostics;
    }
    validateDuplicates(document) {
        const diagnostics = [];
        const keys = new Set();
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const match = line.text.match(/^(\s*)(\w+):/);
            if (match) {
                const key = match[2];
                if (keys.has(key)) {
                    const diagnostic = new vscode.Diagnostic(line.range, `Duplicate key '${key}' found`, vscode.DiagnosticSeverity.Error);
                    diagnostic.source = 'yaml-linter';
                    diagnostics.push(diagnostic);
                }
                keys.add(key);
            }
        }
        return diagnostics;
    }
    createErrorDiagnostic(message, range) {
        const diagnostic = new vscode.Diagnostic(range, message, vscode.DiagnosticSeverity.Error);
        diagnostic.source = 'yaml-linter';
        return diagnostic;
    }
}
exports.YAMLValidationProvider = YAMLValidationProvider;
//# sourceMappingURL=validation.js.map