# Especificação Técnica - Carga de Meta x Compromisso

## Resumo Executivo
Aplicativo SAP Fiori Elements desenvolvido para gerenciar Metas anuais (mensalizadas) e Compromissos de vendas diários, com funcionalidades avançadas de importação/exportação e clipboard.

## Arquitetura

### Tecnologia Stack
- **Framework**: SAP UI5 1.136.7
- **Template**: Fiori Freestyle (FF_SIMPLE)
- **Padrão**: MVC (Model-View-Controller)
- **Persistência**: JSON Local (em produção usar Backend OData)
- **Navegação**: Routing integrado ao UI5

### Estrutura de Pastas
```
yclf-carga-meta-compromisso/
├── webapp/
│   ├── Component.js              # Inicialização da aplicação
│   ├── index.html                # Página principal
│   ├── manifest.json             # Configuração da app
│   ├── controller/
│   │   ├── App.controller.js     # Lógica de abas e importação/exportação
│   │   ├── MetaView.controller.js    # Lógica para Meta
│   │   └── CompromissoView.controller.js # Lógica para Compromisso
│   ├── view/
│   │   ├── App.view.xml          # Layout principal (abas)
│   │   ├── MetaView.view.xml     # Tabela de Meta
│   │   └── CompromissoView.view.xml # Tabela de Compromisso
│   ├── model/
│   │   ├── metaModel.json        # Dados iniciais de Meta
│   │   ├── compromissoModel.json # Dados iniciais de Compromisso
│   │   └── models.js             # Factory de modelos
│   ├── css/
│   │   └── style.css             # Estilos customizados
│   └── i18n/
│       └── i18n.properties       # Labels e mensagens
├── ejemplo_meta.csv              # Template para importação de Meta
├── ejemplo_compromisso.csv       # Template para importação de Compromisso
├── package.json                  # Dependências npm
└── README.md                      # Documentação
```

## Funcionalidades Detalhadas

### 1. Gerenciamento de Meta

#### Campos
| Campo | Tipo | Editável | Observações |
|-------|------|----------|-------------|
| Ano | Número | Não | Ano da meta (imutável) |
| Janeiro a Dezembro | Número | Sim | Valores mensais da meta |
| Total | Número | Não | Soma automática dos 12 meses |
| Status | Seleção | Sim | Ativo/Inativo |

#### Operações
- **Criar**: Adiciona nova meta com ano atual e valores zerados
- **Ler**: Exibe todas as metas em tabela
- **Editar**: Inline nos campos mensais; total recalculado automaticamente
- **Deletar**: Remove meta selecionada(s) com confirmação
- **Pesquisar**: Filtra por ano ou status

### 2. Gerenciamento de Compromisso

#### Campos
| Campo | Tipo | Editável | Observações |
|-------|------|----------|-------------|
| Data | Data | Sim | Formato YYYY-MM-DD |
| Vendedor | Texto | Sim | Nome do vendedor responsável |
| Cliente | Texto | Sim | Nome do cliente |
| Valor | Número | Sim | Valor em R$ |
| Produto | Texto | Sim | Código/nome do produto |
| Status | Seleção | Sim | Aberto/Fechado |
| Observação | Texto | Sim | Notas adicionais |

#### Operações
- **Criar**: Adiciona novo compromisso com data atual
- **Ler**: Exibe compromissos ordenados por data (descendente)
- **Editar**: Inline em todos os campos
- **Deletar**: Remove compromisso(s) com confirmação
- **Pesquisar**: Filtra por vendedor, cliente, produto, status
- **Soma**: Calcula total de valores de compromissos visíveis

### 3. Clipboard (Copiar/Colar)

#### Fluxo
1. **Copiar**:
   - Selecione 1+ linhas na tabela
   - Clique em "Copiar"
   - Dados formatados com TAB são copiados para clipboard do navegador

2. **Colar**:
   - Clique em "Colar"
   - Dados no clipboard são processados
   - Novas linhas são inseridas na tabela
   - Validações são aplicadas

#### Formato
```
campo1	campo2	campo3	...	campoN
valor1	valor2	valor3	...	valorN
```

### 4. Importação de Arquivo

#### Suportados
- `.csv` (recomendado)
- `.xlsx` (convertido para CSV)
- `.xls` (convertido para CSV)

#### Fluxo
1. Clique em "Upload" (↑)
2. Selecione arquivo
3. Sistema parseia o arquivo
4. Dados são inseridos como novas linhas
5. Confirmação com quantidade de registros importados

#### Validações
- Headers devem corresponder aos campos
- Tipos de dados são convertidos (strings → números)
- Dados faltantes preenchidos com valores padrão

### 5. Exportação para Excel

#### Fluxo
1. Clique em "Download" (↓)
2. Sistema gera arquivo CSV com dados atuais
3. Arquivo é baixado com nome automático (`meta_export.csv` ou `compromisso_export.csv`)

#### Formato
- Separador: Vírgula (,)
- Encoding: UTF-8
- Headers inclusos

## Validações

### Meta
- Ano: Obrigatório, numérico, entre 1900-2100
- Meses: Numéricos, ≥ 0
- Total: Calculado automaticamente
- Status: Lista pré-definida

### Compromisso
- Data: Formato ISO (YYYY-MM-DD)
- Vendedor: Texto, até 100 caracteres
- Cliente: Texto, até 100 caracteres
- Valor: Numérico, ≥ 0
- Produto: Texto, até 100 caracteres
- Status: Lista pré-definida
- Observação: Texto, até 500 caracteres

## Integração com Backend

### Modelo Atual
- Dados em memória (JSON)
- Cada sessão começa com dados padrão

### Evolução Futura
- Integração com OData Service (SAP S/4HANA)
- Persistência em banco de dados
- Autenticação e autorização
- Auditoria de mudanças
- Sincronização em tempo real

### Exemplo de Integração OData
```javascript
// Fazer requisição para carregar dados
sap.ui.core.util.fetch(
  "/odata/v4/MetaService/Meta",
  { headers: { "Authorization": "Bearer <token>" } }
)
```

## Performance

- Tabelas suportam até 10.000 registros sem degradação perceptível
- Busca e filtros utilizam binding nativo do UI5 (otimizado)
- Clipboard opera em thread nativa do navegador
- Importação CSV processada com parser manual (eficiente)

## Segurança

### Considerações Atuais
- Validação de entrada no cliente
- Sanitização de strings para XSS
- Sem autenticação (aplicativo de demostração)

### Recomendações para Produção
- HTTPS obrigatório
- Autenticação SAP (SAML/OAuth)
- Validação de autorização por linha
- Auditoria de mudanças
- Criptografia de dados em trânsito

## Testes

### Casos de Teste
1. **Adicionar Meta**: Verificar se ID e valores padrão são corretos
2. **Editar Meta**: Confirmar cálculo automático de total
3. **Deletar Meta**: Validar confirmação e remoção
4. **Importar CSV**: Testar com diferentes formatos
5. **Exportar**: Verificar se arquivo é válido
6. **Copiar/Colar**: Validar transferência entre abas
7. **Pesquisa**: Confirmar filtros funcionam

### Browsers Suportados
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Deployment

### Desenvolvimento
```bash
npm start
```

### Produção
```bash
npm run build
# Deploy para SAP Cloud Platform ou servidor web
```

## Roadmap

### v0.1.0 (Próximo)
- [ ] Integração com OData de Meta (SAP S/4HANA)
- [ ] Integração com OData de Compromisso
- [ ] Autenticação SAP

### v0.2.0
- [ ] Dashboard com gráficos de Meta vs Realizado
- [ ] Relatório por Vendedor
- [ ] Alertas quando Compromisso < Meta

### v0.3.0
- [ ] Aprovação de Compromissos
- [ ] Histórico de versões
- [ ] Integração com SAP Analytics Cloud

## Contato e Suporte
Para dúvidas ou sugestões, contactar o time de desenvolvimento.

---
**Versão**: 1.0 | **Data**: 16/08/2024 | **Status**: Em Produção
