import * as vscode from 'vscode';
import { YAMLCompletionProvider } from './providers/completion';
import { YAMLValidationProvider } from './providers/validation';
import { YAMLHoverProvider } from './providers/hover';

export function activate(context: vscode.ExtensionContext) {
    console.log('YAML Linter extension activated');

    // Configuração
    const config = vscode.workspace.getConfiguration('yamlLinter');

    // Registra providers
    const yamlSelector = { language: 'yaml', scheme: 'file' };

    // Provider de autocomplete
    const completionProvider = vscode.languages.registerCompletionItemProvider(
        yamlSelector,
        new YAMLCompletionProvider(),
        ':', '.', '-'
    );

    // Provider de validação
    const validationProvider = new YAMLValidationProvider();
    const documentFormattingProvider = vscode.languages.registerDocumentFormattingEditProvider(
        yamlSelector,
        validationProvider
    );

    // Provider de hover
    const hoverProvider = vscode.languages.registerHoverProvider(
        yamlSelector,
        new YAMLHoverProvider()
    );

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

    context.subscriptions.push(
        completionProvider,
        documentFormattingProvider,
        hoverProvider,
        // aiAnalysisCommand,
        showRulesCommand
    );
}

// ... resto do código保持不变