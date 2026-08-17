# Guia de Operação Rápida - Carga de Meta x Compromisso

## Começando

### 1. Iniciar Aplicativo
```bash
cd yclf-carga-meta-compromisso
npm start
```
A aplicação abrirá em `http://localhost:8080`

---

## Aba: Meta Anual

### Cenário 1: Criar Meta para Novo Ano

**Passos:**
1. Clique em **Adicionar**
2. Sistema insere novo ano (2024 por padrão)
3. Preencha os valores mensais (janeiro a dezembro)
4. O **Total** é calculado automaticamente
5. Selecione o **Status** (Ativo/Inativo)

**Resultado:**
Meta criada com total de 12 meses somados

**Exemplo:**
```
Ano: 2024
Janeiro: 50.000
Fevereiro: 55.000
...
Dezembro: 80.000
Total: 805.000 (automático)
Status: Ativo
```

---

### Cenário 2: Importar Metas do Excel

**Preparação do Excel:**
1. Crie colunas: Ano, Janeiro, Fevereiro, ..., Dezembro, Total, Status
2. Preencha com dados
3. Salve como `.csv` (separador vírgula)

**Passos na App:**
1. Na aba **Meta Anual**, clique em **Upload** (↑)
2. Selecione arquivo `.csv`
3. Clique "Abrir"
4. Sistema importa automaticamente
5. Confirmação: "5 registro(s) de Meta importado(s) com sucesso"

**Arquivo Exemplo:**
```
Ano,Janeiro,Fevereiro,Março,Abril,Maio,Junho,Julho,Agosto,Setembro,Outubro,Novembro,Dezembro,Total,Status
2024,50000,55000,60000,58000,62000,65000,60000,63000,68000,70000,75000,80000,805000,Ativo
2025,45000,48000,52000,55000,58000,61000,59000,62000,65000,68000,72000,78000,770000,Ativo
```

---

### Cenário 3: Copiar Meta para Excel (Clipboard)

**Passos:**
1. Selecione a linha de Meta que deseja copiar (clique na linha)
2. Clique em **Copiar**
3. Confirmação: "Dados copiados para Clipboard"
4. Cole em Excel (`Ctrl+V` ou `Cmd+V`)

**Resultado no Excel:**
```
2024	50000	55000	60000	58000	62000	65000	60000	63000	68000	70000	75000	80000	805000	Ativo
```

---

### Cenário 4: Exportar Todas as Metas

**Passos:**
1. Na aba **Meta Anual**
2. Clique em **Download** (↓)
3. Arquivo `meta_export.csv` é baixado automaticamente
4. Abra em Excel para análise

---

## Aba: Compromissos Diários

### Cenário 1: Adicionar Novo Compromisso

**Passos:**
1. Clique em **Adicionar**
2. Sistema insere nova linha com data atual
3. Preencha:
   - **Data**: Use datepicker (formato YYYY-MM-DD)
   - **Vendedor**: Nome (ex: "João Silva")
   - **Cliente**: Razão social (ex: "Cliente A")
   - **Valor**: Apenas números (ex: 15000)
   - **Produto**: Código/nome (ex: "Produto 1")
   - **Status**: Selecione (Aberto/Fechado)
   - **Observação**: Notas adicionais (ex: "Acompanhando")

**Exemplo:**
```
Data: 2024-08-16
Vendedor: João Silva
Cliente: Cliente A
Valor: 15000
Produto: Produto 1
Status: Aberto
Observação: Acompanhando
```

---

### Cenário 2: Importar Compromissos do Excel

**Preparação do Excel:**
1. Colunas: Data, Vendedor, Cliente, Valor, Produto, Status, Observação
2. Formato de data: YYYY-MM-DD (ex: 2024-08-16)
3. Salve como `.csv`

**Passos:**
1. Na aba **Compromissos**, clique em **Upload**
2. Selecione arquivo
3. Sistema processa e insere 10 novos registros (por exemplo)

**Arquivo Exemplo:**
```
Data,Vendedor,Cliente,Valor,Produto,Status,Observação
2024-08-16,João Silva,Cliente A,15000,Produto 1,Aberto,Acompanhando
2024-08-16,Maria Santos,Cliente B,22000,Produto 2,Aberto,Enviado para análise
2024-08-15,João Silva,Cliente C,18500,Produto 1,Fechado,Aprovado
```

---

### Cenário 3: Deletar Compromissos Antigos

**Passos:**
1. Selecione 1+ compromissos (clique na primeira coluna)
2. Clique em **Deletar**
3. Confirme: "Tem certeza que deseja deletar?"
4. Clique OK
5. Registros são removidos

**Exemplo:**
Deletar todos os compromissos de antes de 01/08/2024

---

### Cenário 4: Pesquisar/Filtrar Compromissos

**Passos:**
1. Clique na caixa de **Pesquisar**
2. Digite um termo (ex: "João" para filtrar por vendedor)
3. Tabela se atualiza em tempo real
4. Clique no X para limpar filtro

**Exemplos de Pesquisa:**
- Vendedor: `João`
- Cliente: `Cliente A`
- Produto: `Produto 1`
- Status: `Aberto`

---

### Cenário 5: Copiar Compromissos para Outra Aba/Excel

**Passos:**
1. Selecione compromisso(s)
2. Clique em **Copiar**
3. Cole em Excel ou notepad

**Resultado:**
```
2024-08-16	João Silva	Cliente A	15000	Produto 1	Aberto	Acompanhando
2024-08-16	Maria Santos	Cliente B	22000	Produto 2	Aberto	Enviado para análise
```

---

## Dicas Profissionais

### 💡 Tip 1: Usar Clipboard para Atualizações Rápidas
1. Copie dados da Meta
2. Cole em Excel
3. Faça edições
4. Copie de volta
5. Clique Colar na app

### 💡 Tip 2: Manter Histórico
1. Clique Download no fim do mês
2. Salve como `meta_2024_agosto.csv`
3. Reutilize em futuros períodos

### 💡 Tip 3: Validação em Tempo Real
- Totais de Meta recalculam automaticamente
- Soma de Compromissos atualiza ao editar valores
- Pesquisa funciona enquanto digita

### 💡 Tip 4: Não Perder Dados
- Dados ficam na memória durante a sessão
- Ao recarregar página, carregam dados padrão
- Para persistência, **exporte regularmente**

---

## Troubleshooting

| Problema | Solução |
|----------|---------|
| "Erro ao copiar para Clipboard" | Alguns navegadores precisam HTTPS. Teste em Chrome/Firefox |
| Arquivo CSV não importa | Verifique separador (deve ser vírgula) e encoding (UTF-8) |
| Total não atualiza | Clique em outro campo e volte; ou recarregue a página |
| Aplicação lenta com muitos registros | Importe em lotes de até 5000 registros |
| Dados desapareceram | Recarregue página; dados retornam aos valores padrão |

---

## Atalhos do Teclado

| Atalho | Ação |
|--------|------|
| `Ctrl+A` | Selecionar todos os registros na tabela |
| `Tab` | Navegar entre campos |
| `Ctrl+C` | Copiar (após clicar Copiar) |
| `Ctrl+V` | Colar (após clicar Colar) |
| `Esc` | Cancelar diálogo |

---

## Fluxo de Trabalho Típico (Mensal)

### Início do Mês
1. ✅ Abra aplicativo
2. ✅ Revise Meta do mês (clique em Meta Anual)
3. ✅ Comparecom Meta vs Compromissos do mês anterior

### Durante o Mês
1. ✅ Adicione novo Compromisso ao registrar vendas (clique Adicionar)
2. ✅ Atualize Status conforme avanço (Aberto → Fechado)
3. ✅ Adicione Observações importantes

### Fim do Mês
1. ✅ Filtre Compromissos do mês (pesquise datas)
2. ✅ Exporte para Excel (clique Download)
3. ✅ Gere relatório em Excel/Power BI
4. ✅ Compare Total de Compromissos vs Meta mensal

### Próximo Ano
1. ✅ Importe nova Meta anual (arquivo CSV)
2. ✅ Apague Compromissos do ano anterior (selecione todos, Delete)
3. ✅ Comece novo ciclo

---

## Contato
Para dúvidas, contate: suporte@empresa.com

**Última atualização**: 16/08/2024
