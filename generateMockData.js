#!/usr/bin/env node

/**
 * generateMockData.js
 * Script para gerar dados mockados aleatórios para teste de performance
 * 
 * Uso:
 *   node generateMockData.js [numCompromissos] [numMetas]
 * 
 * Exemplo:
 *   node generateMockData.js 1000 10
 *   node generateMockData.js 5000 20
 */

const fs = require('fs');
const path = require('path');

// Configuração padrão
const DEFAULT_COMPROMISSOS = 500;
const DEFAULT_METAS = 5;

// Dados de referência
const VENDEDORES = [
  'João Silva',
  'Maria Santos',
  'Pedro Costa',
  'Ana Oliveira',
  'Carlos Mendes',
  'Fernanda Alves',
  'Roberto Gomes',
  'Juliana Costa',
  'Marcelo Souza',
  'Patricia Lima'
];

const CLIENTES = [
  'Cliente A', 'Cliente B', 'Cliente C', 'Cliente D', 'Cliente E',
  'Cliente F', 'Cliente G', 'Cliente H', 'Cliente I', 'Cliente J',
  'Cliente K', 'Cliente L', 'Cliente M', 'Cliente N', 'Cliente O',
  'Cliente P', 'Cliente Q', 'Cliente R', 'Cliente S', 'Cliente T',
  'Empresa 1', 'Empresa 2', 'Empresa 3', 'Corp Solutions', 'Tech Innovations'
];

const PRODUTOS = [
  'Produto 1', 'Produto 2', 'Produto 3', 'Produto 4', 'Produto 5',
  'Solução Enterprise', 'Consultoria', 'Integração', 'Suporte Premium'
];

const STATUS_COMPROMISSO = ['Aberto', 'Fechado'];
const STATUS_META = ['Ativo', 'Inativo'];

const OBSERVACOES = [
  'Acompanhando',
  'Enviado para análise',
  'Aprovado',
  'Aguardando resposta',
  'Implementado',
  'Proposta apresentada',
  'Contrato assinado',
  'Reunião agendada',
  'Negociação em andamento',
  'Liberado para implementação',
  'Documentação em andamento',
  'Proposta customizada',
  'Projeto concluído',
  'Comitê de aprovação',
  'Segunda rodada de negociação',
  'Contrato iniciado',
  'Ajustes finais',
  'Fase 1 concluída',
  'Aguardando POC',
  'Apresentação agendada'
];

/**
 * Retorna um elemento aleatório de um array
 */
function random(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Gera um valor aleatório entre min e max
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Gera uma data aleatória dos últimos 60 dias
 */
function randomDate() {
  const today = new Date(2024, 7, 16); // 16/08/2024
  const daysAgo = randomInt(0, 60);
  const date = new Date(today);
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

/**
 * Gera um objeto Meta aleatório
 */
function generateMeta(id, ano) {
  const meses = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
                 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  
  let total = 0;
  const metaObj = { id: id.toString(), ano: ano, status: random(STATUS_META) };
  
  meses.forEach(mes => {
    const valor = randomInt(40000, 150000);
    metaObj[mes] = valor;
    total += valor;
  });
  
  metaObj.total = total;
  return metaObj;
}

/**
 * Gera um objeto Compromisso aleatório
 */
function generateCompromisso(id) {
  return {
    id: id.toString(),
    data: randomDate(),
    vendedor: random(VENDEDORES),
    cliente: random(CLIENTES),
    valor: randomInt(10000, 100000),
    produto: random(PRODUTOS),
    status: random(STATUS_COMPROMISSO),
    observacao: random(OBSERVACOES)
  };
}

/**
 * Salva dados em arquivo JSON
 */
function saveJson(filename, data) {
  const filepath = path.join(__dirname, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`✅ ${filename} gerado com sucesso (${filepath})`);
}

/**
 * Salva dados em arquivo CSV
 */
function saveCsv(filename, data, headers, getValue) {
  const filepath = path.join(__dirname, filename);
  
  // Headers
  let csv = headers.join(',') + '\n';
  
  // Data
  data.forEach(obj => {
    const values = getValue(obj).map(v => {
      // Escapar aspas em valores CSV
      if (typeof v === 'string' && v.includes(',')) {
        return `"${v}"`;
      }
      return v;
    });
    csv += values.join(',') + '\n';
  });
  
  fs.writeFileSync(filepath, csv, 'utf8');
  console.log(`✅ ${filename} gerado com sucesso (${filepath})`);
}

/**
 * Main
 */
function main() {
  const numCompromissos = parseInt(process.argv[2]) || DEFAULT_COMPROMISSOS;
  const numMetas = parseInt(process.argv[3]) || DEFAULT_METAS;
  
  console.log('🚀 Gerando dados mockados...\n');
  console.log(`📊 Configuração:`);
  console.log(`   - Compromissos: ${numCompromissos}`);
  console.log(`   - Metas: ${numMetas}\n`);
  
  // Gerar Metas
  console.log('📝 Gerando Metas...');
  const metas = [];
  const baseYear = 2020;
  for (let i = 0; i < numMetas; i++) {
    metas.push(generateMeta(i + 1, baseYear + i));
  }
  
  // Gerar Compromissos
  console.log(`📝 Gerando ${numCompromissos} Compromissos...`);
  const compromissos = [];
  for (let i = 0; i < numCompromissos; i++) {
    compromissos.push(generateCompromisso(i + 1));
    
    // Progress indicator a cada 100 registros
    if ((i + 1) % 100 === 0) {
      process.stdout.write(`   ${i + 1}/${numCompromissos}\r`);
    }
  }
  console.log(`   ${numCompromissos}/${numCompromissos} ✅\n`);
  
  // Salvar Meta JSON
  saveJson('webapp/model/metaModel.json', { meta: metas });
  
  // Salvar Compromisso JSON
  saveJson('webapp/model/compromissoModel.json', { compromisso: compromissos });
  
  // Salvar Meta CSV
  saveCsv('dados_teste_meta_grande.csv', metas,
    ['Ano', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
     'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro', 'Total', 'Status'],
    (m) => [m.ano, m.janeiro, m.fevereiro, m.marco, m.abril, m.maio, m.junho,
            m.julho, m.agosto, m.setembro, m.outubro, m.novembro, m.dezembro, m.total, m.status]
  );
  
  // Salvar Compromisso CSV
  saveCsv('dados_teste_compromisso_grande.csv', compromissos,
    ['Data', 'Vendedor', 'Cliente', 'Valor', 'Produto', 'Status', 'Observação'],
    (c) => [c.data, c.vendedor, c.cliente, c.valor, c.produto, c.status, c.observacao]
  );
  
  // Estatísticas
  console.log('\n📈 Estatísticas:');
  const totalCompromisso = compromissos.reduce((sum, c) => sum + c.valor, 0);
  const totalMeta = metas.reduce((sum, m) => sum + m.total, 0);
  console.log(`   - Total de Compromissos: R$ ${totalCompromisso.toLocaleString('pt-BR')}`);
  console.log(`   - Total de Meta: R$ ${totalMeta.toLocaleString('pt-BR')}`);
  console.log(`   - Média por Compromisso: R$ ${(totalCompromisso / numCompromissos).toLocaleString('pt-BR', {maximumFractionDigits: 2})}`);
  
  // Contar status
  const abertos = compromissos.filter(c => c.status === 'Aberto').length;
  const fechados = compromissos.filter(c => c.status === 'Fechado').length;
  console.log(`   - Compromissos Abertos: ${abertos} (${((abertos/numCompromissos)*100).toFixed(1)}%)`);
  console.log(`   - Compromissos Fechados: ${fechados} (${((fechados/numCompromissos)*100).toFixed(1)}%)`);
  
  // Contar vendedores únicos
  const vendedoresUnicos = new Set(compromissos.map(c => c.vendedor)).size;
  console.log(`   - Vendedores únicos: ${vendedoresUnicos}`);
  
  // Contar clientes únicos
  const clientesUnicos = new Set(compromissos.map(c => c.cliente)).size;
  console.log(`   - Clientes únicos: ${clientesUnicos}\n`);
  
  console.log('✨ Dados mockados gerados com sucesso!');
  console.log('\n📋 Próximos passos:');
  console.log('   1. npm start - Inicie o aplicativo');
  console.log('   2. Abra a aba "Meta Anual" ou "Compromissos"');
  console.log('   3. Use Upload para importar dados_teste_*_grande.csv');
}

// Executar
main();
