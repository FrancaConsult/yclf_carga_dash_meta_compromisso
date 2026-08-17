# Carga de Meta x Compromisso - Aplicativo SAP Fiori

## Visão Geral

Aplicativo SAP Fiori Elements para gerenciar **Metas anuais** (mensalizadas) e **Compromissos de vendas** diários com suporte a importação/exportação Excel e funcionalidade de Clipboard (copiar/colar).

## Características

### Meta Anual
- **Cadastro único por ano** com distribuição mensal
- Calcula automaticamente o **total anual** (soma dos 12 meses)
- Edição inline dos valores mensais
- Validação em tempo real

### Compromissos Diários
- **Cadastro diário** de compromissos de vendas
- Informações: Data, Vendedor, Cliente, Valor, Produto, Status, Observação
- Soma automática de compromissos por período
- Filtro de pesquisa por vendedor, cliente, produto ou status

## Funcionalidades Principais

### 1. **Copiar/Colar (Clipboard)**
- Selecione uma ou mais linhas
- Clique em **Copiar** para copiar os dados formatados (separados por tabulação)
- Cole em Excel ou noutra aba
- Clique em **Colar** para inserir dados do Clipboard

**Formato esperado:**
```
ano	janeiro	fevereiro	março	...	dezembro	total	status
2024	50000	55000	60000	...	80000	805000	Ativo
```

### 2. **Importar de Excel**
- Clique no botão **Upload** (↑) no topo
- Selecione um arquivo `.csv`, `.xlsx` ou `.xls`
- Os dados serão importados automaticamente na aba ativa

**Formato esperado:**
```
Ano,Janeiro,Fevereiro,Março,...,Dezembro,Total,Status
2024,50000,55000,60000,...,80000,805000,Ativo
```

### 3. **Exportar para Excel**
- Clique no botão **Download** (↓) no topo
- Um arquivo `.csv` será gerado e baixado
- Abra em Excel para edição adicional

### 4. **Adicionar Registro**
- Clique em **Adicionar** para inserir uma nova linha
- Preencha os dados necessários
- Os totais são calculados automaticamente

### 5. **Deletar Registro**
- Selecione uma ou mais linhas
- Clique em **Deletar** para remover
- Confirme a ação

### 6. **Pesquisar/Filtrar**
- Use a caixa de busca para filtrar por:
  - **Meta**: Ano, Status
  - **Compromisso**: Vendedor, Cliente, Produto, Status

## Como Iniciar

### Pré-requisitos
- Node.js 14+ instalado
- npm ou yarn

### Instalação

1. Navegue até a pasta do projeto (se necessário):
```bash
cd yclf-carga-meta-compromisso
```

2. Inicie o servidor de desenvolvimento:
```bash
npm start
```

3. Abra no navegador: `http://localhost:8080`

## Estrutura de Dados

### Meta
```json
{
  "id": "1",
  "ano": 2024,
  "janeiro": 50000,
  "fevereiro": 55000,
  "marco": 60000,
  "abril": 58000,
  "maio": 62000,
  "junho": 65000,
  "julho": 60000,
  "agosto": 63000,
  "setembro": 68000,
  "outubro": 70000,
  "novembro": 75000,
  "dezembro": 80000,
  "total": 805000,
  "status": "Ativo"
}
```

### Compromisso
```json
{
  "id": "1",
  "data": "2024-08-16",
  "vendedor": "João Silva",
  "cliente": "Cliente A",
  "valor": 15000,
  "produto": "Produto 1",
  "status": "Aberto",
  "observacao": "Acompanhando"
}
```

## Status Permitidos
- **Meta**: Ativo, Inativo
- **Compromisso**: Aberto, Fechado

## Dicas de Uso

### Excel → Aplicativo
1. Prepare seus dados em Excel com as colunas corretas
2. Salve como `.csv` (separador vírgula)
3. Clique em Upload no aplicativo
4. Selecione o arquivo

### Aplicativo → Excel
1. Clique em Download
2. Um `.csv` será baixado
3. Abra em Excel para edição

### Copiar/Colar Entre Abas
1. Na aba **Meta**, selecione as linhas desejadas
2. Clique em **Copiar**
3. Abra outro aplicativo (Excel, Notepad, etc.)
4. Clique em **Colar** para inserir os dados

## Validações

- Valores monetários aceitam apenas números
- Datas devem estar no formato `YYYY-MM-DD`
- Total é calculado automaticamente (não pode ser editado)
- Status é selecionado de uma lista pré-definida

## Suporte e Melhorias

Para sugestões ou problemas, verifique:
- Console do navegador (F12) para erros
- Verificar formato dos dados importados
- Limpar cache do navegador se houver problemas de exibição

## Versão
**v0.0.1** - Release Inicial

---

**Desenvolvido com SAP UI5 1.136.7 e Fiori Design Horizon**


