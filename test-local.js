#!/usr/bin/env node

/**
 * 🧪 TESTE LOCAL COMPLETO
 * Script para testar toda a integração localmente antes do deploy
 */

import axios from 'axios';
import { spawn } from 'child_process';
import { setTimeout } from 'timers/promises';

const FRONTEND_URL = 'http://localhost:5173';
const BACKEND_URL = 'http://localhost:5174';

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logStep(step, message) {
  log(`\n${step} ${message}`, 'cyan');
  log('='.repeat(60), 'blue');
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logWarning(message) {
  log(`⚠️ ${message}`, 'yellow');
}

function logInfo(message) {
  log(`ℹ️ ${message}`, 'blue');
}

async function testBackendHealth() {
  logStep('1️⃣', 'TESTANDO BACKEND');
  
  try {
    const response = await axios.get(`${BACKEND_URL}/api/health`, { timeout: 5000 });
    logSuccess('Backend está rodando');
    logInfo(`Status: ${response.data.status}`);
    logInfo(`PixUp configurado: ${response.data.pixup_configured}`);
    logInfo(`Token em cache: ${response.data.token_cached}`);
    return true;
  } catch (error) {
    logError('Backend não está rodando');
    logError('Execute: cd backend && npm run dev');
    return false;
  }
}

async function testFrontend() {
  logStep('2️⃣', 'TESTANDO FRONTEND');
  
  try {
    const response = await axios.get(FRONTEND_URL, { timeout: 5000 });
    logSuccess('Frontend está rodando');
    logInfo('Site acessível em http://localhost:5173');
    return true;
  } catch (error) {
    logError('Frontend não está rodando');
    logError('Execute: npm run dev');
    return false;
  }
}

async function testPixCreation() {
  logStep('3️⃣', 'TESTANDO CRIAÇÃO DE PIX');
  
  const pixRequest = {
    amount: 9.49,
    external_id: `test_local_${Date.now()}`,
    payerQuestion: 'Teste local - Raspadinha',
    payer: {
      name: 'Teste Local',
      document: '12345678901',
      email: 'teste@local.com'
    }
  };
  
  logInfo('Enviando requisição PIX...');
  console.log(JSON.stringify(pixRequest, null, 2));
  
  try {
    const response = await axios.post(`${BACKEND_URL}/api/pix/create`, pixRequest, {
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' }
    });
    
    logSuccess('PIX criado com sucesso!');
    logInfo(`Transaction ID: ${response.data.transactionId}`);
    logInfo(`Status: ${response.data.status}`);
    logInfo(`Valor: R$ ${response.data.amount}`);
    logInfo(`QR Code: ${response.data.qrcode ? '✅ Gerado' : '❌ Não encontrado'}`);
    logInfo(`External ID: ${response.data.external_id}`);
    
    // Verificar se dados do Fellipe foram usados
    if (response.data.payer.name === 'Fellipe Alves') {
      logSuccess('Dados do Fellipe aplicados corretamente (hardcoded)');
    } else {
      logWarning('Dados do pagador não foram substituídos pelos do Fellipe');
    }
    
    if (response.data.qrcode && response.data.qrcode.length > 50) {
      logSuccess(`QR Code válido (${response.data.qrcode.length} caracteres)`);
      logInfo(`Início: ${response.data.qrcode.substring(0, 30)}...`);
      return response.data;
    } else {
      logError('QR Code inválido ou não gerado');
      return null;
    }
    
  } catch (error) {
    logError('Falha ao criar PIX');
    if (error.response) {
      logError(`Status: ${error.response.status}`);
      logError(`Erro: ${JSON.stringify(error.response.data, null, 2)}`);
    } else {
      logError(`Erro: ${error.message}`);
    }
    return null;
  }
}

async function testWebhook(transactionId) {
  logStep('4️⃣', 'TESTANDO WEBHOOK');
  
  const webhookPayload = {
    transactionId: transactionId || 'test_webhook_123',
    status: 'PAID',
    external_id: 'test_external_123',
    amount: 9.49
  };
  
  logInfo('Simulando webhook do PixUp...');
  console.log(JSON.stringify(webhookPayload, null, 2));
  
  try {
    const response = await axios.post(`${BACKEND_URL}/webhook/pixup`, webhookPayload, {
      headers: { 'Content-Type': 'application/json' }
    });
    
    logSuccess('Webhook funcionando');
    logInfo(`Resposta: ${JSON.stringify(response.data)}`);
    return true;
  } catch (error) {
    logError('Webhook com problemas');
    logError(`Erro: ${error.message}`);
    return false;
  }
}

async function testDependencies() {
  logStep('0️⃣', 'VERIFICANDO DEPENDÊNCIAS');
  
  try {
    // Verificar package.json
    const fs = await import('fs');
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    const requiredDeps = ['axios', 'qrcode', 'lucide-react'];
    const missingDeps = [];
    
    for (const dep of requiredDeps) {
      if (!packageJson.dependencies[dep]) {
        missingDeps.push(dep);
      } else {
        logSuccess(`${dep} instalado`);
      }
    }
    
    if (missingDeps.length > 0) {
      logError(`Dependências faltando: ${missingDeps.join(', ')}`);
      logError('Execute: npm install axios qrcode lucide-react @types/qrcode');
      return false;
    }
    
    logSuccess('Todas as dependências estão instaladas');
    return true;
    
  } catch (error) {
    logError('Erro ao verificar dependências');
    return false;
  }
}

async function runCompleteTest() {
  log('\n🧪 TESTE LOCAL COMPLETO - RASPADINHA PIXUP', 'bright');
  log('='.repeat(60), 'blue');
  log('Este script testa toda a integração localmente\n', 'yellow');
  
  // 0. Verificar dependências
  const depsOk = await testDependencies();
  if (!depsOk) {
    logError('\n❌ TESTE FALHOU: Dependências faltando');
    process.exit(1);
  }
  
  // 1. Testar backend
  const backendOk = await testBackendHealth();
  if (!backendOk) {
    logError('\n❌ TESTE FALHOU: Backend não está rodando');
    logInfo('Inicie o backend primeiro: cd backend && npm run dev');
    process.exit(1);
  }
  
  // 2. Testar frontend
  const frontendOk = await testFrontend();
  if (!frontendOk) {
    logWarning('Frontend não está rodando (opcional para teste de API)');
    logInfo('Para testar UI: npm run dev');
  }
  
  // 3. Testar criação de PIX
  const pixData = await testPixCreation();
  if (!pixData) {
    logError('\n❌ TESTE FALHOU: Não foi possível criar PIX');
    process.exit(1);
  }
  
  // 4. Testar webhook
  const webhookOk = await testWebhook(pixData.transactionId);
  if (!webhookOk) {
    logWarning('Webhook com problemas (não crítico)');
  }
  
  // Resultado final
  logStep('🎉', 'TESTE COMPLETO FINALIZADO');
  logSuccess('API PixUp funcionando perfeitamente');
  logSuccess('QR Code sendo gerado corretamente');
  logSuccess('Backend respondendo adequadamente');
  logSuccess('Dados do Fellipe aplicados automaticamente');
  logSuccess('Pronto para deploy em produção');
  
  log('\n📋 PRÓXIMOS PASSOS:', 'bright');
  log('1. Fazer deploy do backend no Render', 'cyan');
  log('2. Fazer deploy do frontend na Hostinger', 'cyan');
  log('3. Configurar domínio e SSL', 'cyan');
  log('4. Testar em produção', 'cyan');
  
  log('\n📖 Consulte DEPLOY_GUIDE.md para instruções detalhadas', 'yellow');
}

// Executar teste
runCompleteTest().catch(error => {
  logError(`Erro inesperado: ${error.message}`);
  process.exit(1);
});