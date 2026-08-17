# 📊 Dados Mockados para Teste - Carga de Meta x Compromisso

## 📋 Visão Geral

Este documento descreve como gerar e utilizar dados mockados (fictícios) para testar o aplicativo **Carga de Meta x Compromisso**.

## 📁 Arquivos de Dados Disponíveis

### Dados Padrão (Já Inclusos)

#### `webapp/model/metaModel.json`
- **4 Metas** (2022-2025)
- **Total acumulado**: ~3.5M em metas
- **Status misto**: 2 ativas, 2 inativas
- **Uso**: Carregado automaticamente ao iniciar o aplicativo

#### `webapp/model/compromissoModel.json`
- **30 Compromissos** (últimos 60 dias)
- **Total**: ~910K em valores
- **Status**: Mix de Abertos e Fechados
- **Vendedores**: 5 vendedores diferentes
- **Uso**: Carregado automaticamente ao iniciar o aplicativo

### Dados de Template para Importação

#### `exemplo_meta.csv`
- 2 exemplos de Meta
- Pronto para copiar e estender

#### `exemplo_compromisso.csv`
- 5 exemplos de Compromisso
- Formato CSV validado

#### `dados_teste_meta.csv`
- 5 Metas (2022-2026)
- Pronto para importar via Upload

#### `dados_teste_compromisso_lote.csv`
- 50 Compromissos
- Teste de importação em lote

---

## 🚀 Como Gerar Dados Mockados Aleatórios

### Opção 1: Geração Padrão (500 Compromissos, 5 Metas)

```bash
npm run mock-data
```

**Resultado:**
- `webapp/model/metaModel.json` - Atualizado com 5 metas
- `webapp/model/compromissoModel.json` - Atualizado com 500 compromissos
- `dados_teste_meta_grande.csv` - Arquivo CSV para importação
- `dados_teste_compromisso_grande.csv` - Arquivo CSV para importação

**Tempo**: ~2 segundos

### Opção 2: Geração Grande (5.000 Compromissos, 10 Metas)

```bash
npm run mock-data-large
```

**Resultado:** Mesmos arquivos, mas com dados maiores

**Tempo**: ~5 segundos
**Uso**: Teste de performance com tabelas maiores

### Opção 3: Geração Gigante (20.000 Compromissos, 20 Metas)

```bash
npm run mock-data-huge
```

**Resultado:** Teste de stress da aplicação

**Tempo**: ~10 segundos
**Uso**: Teste de limite máximo

### Opção 4: Geração Customizada

```bash
node generateMockData.js [numCompromissos] [numMetas]
```

**Exemplos:**
```bash
node generateMockData.js 100 3        # 100 compromissos, 3 metas
node generateMockData.js 1000 5       # 1000 compromissos, 5 metas
node generateMockData.js 10000 15     # 10000 compromissos, 15 metas
```

---

## 📊 Distribuição de Dados Gerados

### Metas
- **Anos**: Sequenciais (ex: 2020, 2021, 2022...)
- **Status**: 50% Ativo, 50% Inativo
- **Valores**: Aleatórios entre 40.000 e 150.000 por mês
- **Total anual**: Soma dos 12 meses

### Compromissos
- **Datas**: Aleatórias dos últimos 60 dias
- **Vendedores**: 10 nomes pré-definidos (aleatório)
- **Clientes**: 25 nomes pré-definidos (aleatório)
- **Valores**: Aleatórios entre 10.000 e 100.000
- **Produtos**: 9 produtos pré-definidos (aleatório)
- **Status**: 50% Aberto, 50% Fechado
- **Observações**: 20 tipos diferentes (aleatório)

---

## 🔄 Fluxo de Teste Recomendado

### 1️⃣ Teste Básico (Dados Padrão)

```bash
npm start
# Aplicativo inicia com 4 metas + 30 compromissos
# Testar: CRUD, busca, filtro, copiar/colar
```

### 2️⃣ Teste de Importação (Dados CSV Pequenos)

```bash
npm start
# No aplicativo:
# 1. Aba "Meta Anual" → Upload → dados_teste_meta.csv
# 2. Aba "Compromissos" → Upload → dados_teste_compromisso_lote.csv
# Testar: Importação, merge de dados, totalização
```

### 3️⃣ Teste de Performance (Dados Médios)

```bash
npm run mock-data
npm start
# Aplicativo carrega com 500 compromissos
# Testar: Scroll, busca com muitos dados, resposta UI
```

### 4️⃣ Teste de Stress (Dados Grandes)

```bash
npm run mock-data-large
npm start
# Aplicativo carrega com 5000 compromissos
# Testar: Limites da aplicação, performance crítica
# Monitorar: DevTools → Performance, Memory
```

### 5️⃣ Teste de Exportação/Download

```bash
npm start
# Após carregar dados mockados:
# 1. Meta Anual → Download
# 2. Compromissos → Download
# Testar: Arquivo CSV válido, dados completos, encoding UTF-8
```

---

## 📈 Casos de Teste Específicos

### ✅ Teste 1: Adicionar + Importar

**Setup**: Dados padrão carregados

**Passos**:
1. Aba Meta: Clique "Adicionar" (nova meta)
2. Aba Meta: Upload `dados_teste_meta.csv`
3. Verificar: Total de metas = 4 + 1 + 5 = 10

**Esperado**: ✅ 10 metas no total

### ✅ Teste 2: Copiar/Colar

**Setup**: Dados padrão, meta selecionada

**Passos**:
1. Selecione primeira meta
2. Clique "Copiar"
3. Clique "Colar"
4. Verificar duplicação

**Esperado**: ✅ Nova linha com mesmos dados

### ✅ Teste 3: Filtrar com Muitos Dados

**Setup**: `npm run mock-data` executado

**Passos**:
1. Aba Compromissos
2. Digite "João Silva" na busca
3. Medir tempo de resposta
4. Contar resultados

**Esperado**: ✅ Filtro < 500ms, ~50 resultados

### ✅ Teste 4: Download Lote

**Setup**: `npm run mock-data` executado

**Passos**:
1. Aba Compromissos: Download
2. Abrir arquivo CSV em Excel
3. Contar linhas
4. Validar encoding UTF-8

**Esperado**: ✅ 501 linhas (1 header + 500 dados)

### ✅ Teste 5: Validação de Tipo

**Setup**: Dados mockados carregados

**Passos**:
1. Aba Meta: Editar campo "Janeiro"
2. Tentar digitar "ABC" (não numérico)
3. Pressionar Tab ou Enter

**Esperado**: ✅ Campo rejeita, mostra erro ou limpa

---

## 🛠️ Troubleshooting

### ❌ Erro: "node: command not found"

**Solução**: Node.js não está instalado
```bash
# Instale de: https://nodejs.org/
node --version  # Verifique após instalar
```

### ❌ Erro: "generateMockData.js not found"

**Solução**: Verifique o diretório
```bash
cd c:\Users\Valdemir\projects\yclf_carga_dash_meta_compromisso\yclf-carga-meta-compromisso
ls -la generateMockData.js
```

### ❌ Geração muito lenta (20.000+ registros)

**Solução**: Normal, pode levar 15-20 segundos
```bash
# Monitore progresso no console
node generateMockData.js 20000 20
```

### ❌ Aplicativo lento após importação

**Solução**: 
1. Limpe browser cache (Ctrl+Shift+Delete)
2. Recarregue (F5)
3. Monitorar DevTools → Performance tab

---

## 📊 Estatísticas Geradas

Após executar `npm run mock-data`, você verá:

```
📈 Estatísticas:
   - Total de Compromissos: R$ 15.250.000,00
   - Total de Meta: R$ 2.500.000,00
   - Média por Compromisso: R$ 30.500,00
   - Compromissos Abertos: 250 (50.0%)
   - Compromissos Fechados: 250 (50.0%)
   - Vendedores únicos: 10
   - Clientes únicos: 25
```

---

## 🎯 Dados de Referência

### Vendedores Aleatórios (10 opções)
- João Silva
- Maria Santos
- Pedro Costa
- Ana Oliveira
- Carlos Mendes
- Fernanda Alves
- Roberto Gomes
- Juliana Costa
- Marcelo Souza
- Patricia Lima

### Produtos (9 opções)
- Produto 1, 2, 3, 4, 5
- Solução Enterprise
- Consultoria
- Integração
- Suporte Premium

### Status
- **Meta**: Ativo / Inativo
- **Compromisso**: Aberto / Fechado

### Observações (20 tipos)
- Acompanhando
- Enviado para análise
- Aprovado
- Aguardando resposta
- Implementado
- Proposta apresentada
- Contrato assinado
- ... e 13 mais

---

## 💡 Dicas Avançadas

### 📌 Gerar dados apenas para Compromissos

```javascript
// Editar generateMockData.js linha 234:
for (let i = 0; i < numMetas; i++) {
  metas.push(generateMeta(i + 1, baseYear + i));
}
// Comentar as linhas acima
```

### 📌 Modificar Intervalo de Datas

```javascript
// Editar linha ~113 randomDate():
// Altere de 60 dias para outro valor:
const daysAgo = randomInt(0, 120);  // 120 dias em vez de 60
```

### 📌 Aumentar Range de Valores

```javascript
// Editar linha ~95 generateMeta():
// Aumentar de 40k-150k para maior:
const valor = randomInt(50000, 200000);
```

---

## 📚 Recursos Relacionados

- [FEATURES.md](FEATURES.md) - Especificação técnica
- [GUIA_OPERACAO.md](GUIA_OPERACAO.md) - Manual do usuário
- [IMPLEMENTACAO.md](IMPLEMENTACAO.md) - Sumário de implementação
- [README.md](README.md) - Overview da aplicação

---

## ✅ Checklist Pré-Produção

- [ ] Testar com dados padrão (30 registros)
- [ ] Testar com dados médios (500 registros)
- [ ] Testar com dados grandes (5000 registros)
- [ ] Validar importação de CSV
- [ ] Validar exportação para CSV
- [ ] Testar clipboard em múltiplos browsers
- [ ] Verificar performance DevTools
- [ ] Testar em mobile (responsividade)
- [ ] Validar cálculos automáticos
- [ ] Testar filtros com dados reais

---

**Versão**: 1.0  
**Data**: 16/08/2024  
**Status**: ✅ Pronto para Teste
