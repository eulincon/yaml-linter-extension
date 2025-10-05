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
exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const completion_1 = require("./providers/completion");
const validation_1 = require("./providers/validation");
const hover_1 = require("./providers/hover");
function activate(context) {
    console.log('YAML Linter extension activated');
    // Configuração
    const config = vscode.workspace.getConfiguration('yamlLinter');
    // Registra providers
    const yamlSelector = { language: 'yaml', scheme: 'file' };
    // Provider de autocomplete
    const completionProvider = vscode.languages.registerCompletionItemProvider(yamlSelector, new completion_1.YAMLCompletionProvider(), ':', '.', '-');
    // Provider de validação
    const validationProvider = new validation_1.YAMLValidationProvider();
    const documentFormattingProvider = vscode.languages.registerDocumentFormattingEditProvider(yamlSelector, validationProvider);
    // Provider de hover
    const hoverProvider = vscode.languages.registerHoverProvider(yamlSelector, new hover_1.YAMLHoverProvider());
    // Validação em tempo real
    const diagnosticCollection = vscode.languages.createDiagnosticCollection('yaml-linter');
    context.subscriptions.push(diagnosticCollection);
    // Atualiza validação quando o documento é alterado
    vscode.workspace.onDidChangeTextDocument(event => {
        if (event.document.languageId === 'yaml') {
            validationProvider.validateDocument(event.document);
        }
    });
    // Valida documentos abertos quando a extensão é ativada
    vscode.workspace.textDocuments.forEach(document => {
        if (document.languageId === 'yaml') {
            validationProvider.validateDocument(document);
        }
    });
    // Comando para análise com IA
    // const aiAnalysisCommand = vscode.commands.registerCommand('yamlLinter.analyzeWithAI', async () => {
    //     await analyzeWithAI();
    // });
    // Comando para mostrar todas as regras
    const showRulesCommand = vscode.commands.registerCommand('yamlLinter.showRules', () => {
        vscode.window.showInformationMessage('YAML Linter Rules activated!');
    });
    context.subscriptions.push(completionProvider, documentFormattingProvider, hoverProvider, 
    // aiAnalysisCommand,
    showRulesCommand);
}
exports.activate = activate;
// ... resto do código保持不变
//# sourceMappingURL=extension.js.map