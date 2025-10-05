import * as vscode from 'vscode';
import { CustomRules } from '../rules/customRules';

export class YAMLHoverProvider implements vscode.HoverProvider {
    private rules: CustomRules;

    constructor() {
        this.rules = new CustomRules();
    }

    provideHover(
        document: vscode.TextDocument,
        position: vscode.Position,
        token: vscode.CancellationToken
    ): vscode.ProviderResult<vscode.Hover> {
        
        const wordRange = document.getWordRangeAtPosition(position);
        if (!wordRange) {
            return null;
        }

        const word = document.getText(wordRange);
        const lineText = document.lineAt(position.line).text;
        
        // Obtém informações do hover baseadas no contexto
        const hoverInfo = this.getHoverInfo(word, lineText, position, document);
        
        if (hoverInfo) {
            return new vscode.Hover(hoverInfo, wordRange);
        }

        return null;
    }

    private getHoverInfo(
    word: string,
    lineText: string,
    position: vscode.Position,
    document: vscode.TextDocument
): vscode.MarkdownString | vscode.MarkdownString[] {
    
    const isKey = this.isKeyPosition(lineText, position);
    const isValue = this.isValuePosition(lineText, position);

    if (isKey) {
        return this.getKeyHoverInfo(word, document, position);
    } else if (isValue) {
        return this.getValueHoverInfo(word, document, position);
    }

    // Retorna um MarkdownString vazio em vez de null/undefined
    return new vscode.MarkdownString('No documentation available');
}
    private isKeyPosition(lineText: string, position: vscode.Position): boolean {
        const textUntilCursor = lineText.substring(0, position.character);
        return textUntilCursor.trim().length === 0 || 
               textUntilCursor.includes('-') && !textUntilCursor.includes(':');
    }

    private isValuePosition(lineText: string, position: vscode.Position): boolean {
        const textUntilCursor = lineText.substring(0, position.character);
        return textUntilCursor.includes(':') && 
               !textUntilCursor.trim().endsWith(':') &&
               !textUntilCursor.trim().endsWith('-');
    }

    private getKeyHoverInfo(
        key: string, 
        document: vscode.TextDocument, 
        position: vscode.Position
    ): vscode.MarkdownString {
        const markdown = new vscode.MarkdownString();

        // Informações para keys comuns
        const keyInfo = this.getCommonKeyInfo(key);
        if (keyInfo) {
            markdown.appendMarkdown(`**${key}**\n\n`);
            markdown.appendMarkdown(`${keyInfo.description}\n\n`);
            
            if (keyInfo.type) {
                markdown.appendMarkdown(`**Type:** ${keyInfo.type}\n\n`);
            }
            
            if (keyInfo.required !== undefined) {
                const requiredText = keyInfo.required ? 'Required' : 'Optional';
                markdown.appendMarkdown(`**Required:** ${requiredText}\n\n`);
            }
            
            if (keyInfo.examples) {
                markdown.appendMarkdown('**Examples:**\n');
                keyInfo.examples.forEach(example => {
                    markdown.appendMarkdown(`\`${example}\`\n`);
                });
            }
        } else {
            markdown.appendMarkdown(`**${key}**\n\n`);
            markdown.appendMarkdown('Custom YAML property\n\n');
            markdown.appendMarkdown('*Add custom documentation for this key in the rules*');
        }

        markdown.isTrusted = true;
        return markdown;
    }

    private getValueHoverInfo(
        value: string,
        document: vscode.TextDocument,
        position: vscode.Position
    ): vscode.MarkdownString {
        const markdown = new vscode.MarkdownString();
        
        // Obtém a key associada a este valor
        const key = this.getAssociatedKey(document, position);
        
        if (key) {
            const valueInfo = this.getValueTypeInfo(value, key);
            markdown.appendMarkdown(`**Value:** ${value}\n\n`);
            markdown.appendMarkdown(`**Type:** ${valueInfo.type}\n\n`);
            
            if (valueInfo.description) {
                markdown.appendMarkdown(`${valueInfo.description}\n\n`);
            }
            
            if (valueInfo.allowedValues) {
                markdown.appendMarkdown('**Allowed values:**\n');
                valueInfo.allowedValues.forEach(allowedValue => {
                    markdown.appendMarkdown(`- ${allowedValue}\n`);
                });
            }
        } else {
            markdown.appendMarkdown(`**Value:** ${value}\n\n`);
            markdown.appendMarkdown('YAML value');
        }

        markdown.isTrusted = true;
        return markdown;
    }

    private getAssociatedKey(document: vscode.TextDocument, position: vscode.Position): string | null {
        const line = document.lineAt(position.line).text;
        const keyMatch = line.match(/^(\s*-\s*)?(\w+):/);
        
        if (keyMatch) {
            return keyMatch[2];
        }
        
        // Tenta encontrar a key na linha anterior se estiver em um valor multi-linha
        if (position.line > 0) {
            const previousLine = document.lineAt(position.line - 1).text;
            const previousKeyMatch = previousLine.match(/^(\s*-\s*)?(\w+):\s*$/);
            if (previousKeyMatch) {
                return previousKeyMatch[2];
            }
        }
        
        return null;
    }

    private getCommonKeyInfo(key: string): { 
        description: string; 
        type?: string; 
        required?: boolean;
        examples?: string[];
    } | null {
        
        const commonKeys: { [key: string]: any } = {
            'apiVersion': {
                description: 'API Version defines the versioned schema of this representation of an object.',
                type: 'string',
                required: true,
                examples: ['v1', 'apps/v1', 'batch/v1']
            },
            'kind': {
                description: 'Kind is a string value representing the REST resource this object represents.',
                type: 'string',
                required: true,
                examples: ['Pod', 'Deployment', 'Service']
            },
            'metadata': {
                description: 'Standard object metadata',
                type: 'object',
                required: true
            },
            'spec': {
                description: 'Specification of the desired behavior of the component',
                type: 'object',
                required: false
            },
            'name': {
                description: 'Name must be unique within a namespace',
                type: 'string',
                required: true,
                examples: ['my-app', 'database-service']
            },
            'namespace': {
                description: 'Namespace defines the space within which each name must be unique',
                type: 'string',
                required: false,
                examples: ['default', 'production', 'development']
            },
            'labels': {
                description: 'Labels are key/value pairs that are attached to objects',
                type: 'object',
                required: false
            },
            'annotations': {
                description: 'Annotations are key/value pairs with non-identifying information',
                type: 'object',
                required: false
            },
            'replicas': {
                description: 'Number of desired pods',
                type: 'integer',
                required: false,
                examples: ['1', '3', '5']
            },
            'image': {
                description: 'Container image name',
                type: 'string',
                required: true,
                examples: ['nginx:latest', 'my-app:1.0.0']
            },
            'ports': {
                description: 'List of ports to expose from the container',
                type: 'array',
                required: false
            },
            'env': {
                description: 'List of environment variables to set in the container',
                type: 'array',
                required: false
            }
        };

        return commonKeys[key] || null;
    }

    private getValueTypeInfo(value: string, key: string): { 
        type: string; 
        description?: string;
        allowedValues?: string[];
    } {
        
        // Detecta o tipo baseado no valor e na key
        if (value === 'true' || value === 'false') {
            return {
                type: 'boolean',
                description: 'Boolean value (true/false)'
            };
        }
        
        if (!isNaN(Number(value)) && value.trim() !== '') {
            return {
                type: 'number',
                description: 'Numeric value'
            };
        }
        
        if (value.startsWith('"') && value.endsWith('"') || 
            value.startsWith("'") && value.endsWith("'")) {
            return {
                type: 'string',
                description: 'String value'
            };
        }
        
        // Informações específicas por key
        const keySpecificInfo = this.getKeySpecificValueInfo(key);
        if (keySpecificInfo) {
            return keySpecificInfo;
        }

        return {
            type: 'string',
            description: 'String value'
        };
    }

    private getKeySpecificValueInfo(key: string): { 
        type: string; 
        description?: string;
        allowedValues?: string[];
    } | null {
        
        const keyValueInfo: { [key: string]: any } = {
            'apiVersion': {
                type: 'string',
                description: 'API version identifier',
                allowedValues: ['v1', 'apps/v1', 'batch/v1', 'networking.k8s.io/v1']
            },
            'kind': {
                type: 'string',
                description: 'Kubernetes resource type',
                allowedValues: ['Pod', 'Deployment', 'Service', 'ConfigMap', 'Secret']
            },
            'type': {
                type: 'string',
                description: 'Service type',
                allowedValues: ['ClusterIP', 'NodePort', 'LoadBalancer', 'ExternalName']
            },
            'protocol': {
                type: 'string',
                description: 'Network protocol',
                allowedValues: ['TCP', 'UDP', 'SCTP']
            }
        };

        return keyValueInfo[key] || null;
    }
}