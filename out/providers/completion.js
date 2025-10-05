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
exports.YAMLCompletionProvider = void 0;
const vscode = __importStar(require("vscode"));
const customRules_1 = require("../rules/customRules");
class YAMLCompletionProvider {
    constructor() {
        this.rules = new customRules_1.CustomRules();
    }
    provideCompletionItems(document, position, token, context) {
        const lineText = document.lineAt(position.line).text;
        const lineUntilCursor = lineText.substring(0, position.character);
        const completions = [];
        // Completions baseadas na estrutura do YAML
        if (this.isAtKeyPosition(lineUntilCursor)) {
            completions.push(...this.getKeyCompletions(document, position));
        }
        else if (this.isAtValuePosition(lineUntilCursor)) {
            completions.push(...this.getValueCompletions(document, position));
        }
        // Completions customizadas das regras
        completions.push(...this.rules.getCustomCompletions(document, position));
        return completions;
    }
    isAtKeyPosition(line) {
        return line.trim().length === 0 ||
            (line.includes(':') && line.trim().endsWith('-'));
    }
    isAtValuePosition(line) {
        return line.includes(':') && !line.trim().endsWith(':');
    }
    getKeyCompletions(document, position) {
        const completions = [];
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
    getValueCompletions(document, position) {
        const completions = [];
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
exports.YAMLCompletionProvider = YAMLCompletionProvider;
//# sourceMappingURL=completion.js.map