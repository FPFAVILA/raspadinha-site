import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { v4 as uuidv4 } from 'uuid';

dotenv.config({ path: '../.env' });

const app = express();

// Middlewares de segurança e configuração
app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('combined'));

// CORS configurado para produção
const getAllowedOrigins = () => {
  const baseOrigins = [
    'http://localhost:5173',
    'http://localhost:3000', 
    'http://localhost:4173'
  ];
  
  // Em produção, usar variável de ambiente
  if (process.env.NODE_ENV === 'production') {
    const allowedOrigin = process.env.ALLOWED_ORIGIN || process.env.ALLOWED_ORIGINS;
    if (allowedOrigin) {
      return [...baseOrigins, ...allowedOrigin.split(',').map(origin => origin.trim())];
    }
  }
  
  return baseOrigins;
};

app.use(cors({
  origin: function (origin, callback) {
    const allowedOrigins = getAllowedOrigins();
    
    // Permitir requisições sem origin (mobile apps, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('❌ CORS bloqueado para origem:', origin);
      callback(new Error('Não permitido pelo CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// Configurações da PixUp
const PIXUP_BASE_URL = 'https://api.pixupbr.com';
const CLIENT_ID = 'fpfavila_7210532199606632';
const CLIENT_SECRET = 'e6f941fcdf8ad4793e5c5ef9d3fbd6e3c6f3a595d94d0785a24f072a8afcb386';
const WEBHOOK_PUBLIC_URL = 'https://raspadinhafc.shop/webhook/pixup';

// Dados fixos do pagador (sempre usar estes dados)
const FIXED_PAYER_DATA = {
  name: 'Fellipe Alves',
  document: '03930975106',
  email: 'fpgtav@gmail.com'
};

// Validação de credenciais obrigatórias
if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('❌ [ERRO CRÍTICO] PIXUP_CLIENT_ID e PIXUP_CLIENT_SECRET são obrigatórios');
  process.exit(1);
}

// Cache inteligente do token de acesso
let tokenCache = {
  accessToken: null,
  expiresAt: 0,
  isRefreshing: false,
  refreshPromise: null
};

/**
 * Função para obter token de acesso com cache inteligente
 */
async function getAccessToken() {
  const now = Date.now();
  const bufferTime = 5 * 60 * 1000; // 5 minutos de buffer
  
  // Se token ainda é válido, retorna do cache
  if (tokenCache.accessToken && tokenCache.expiresAt - bufferTime > now) {
    return tokenCache.accessToken;
  }
  
  // Se já está renovando, aguarda a renovação em andamento
  if (tokenCache.isRefreshing && tokenCache.refreshPromise) {
    return await tokenCache.refreshPromise;
  }
  
  // Inicia processo de renovação
  tokenCache.isRefreshing = true;
  tokenCache.refreshPromise = refreshToken();
  
  try {
    const token = await tokenCache.refreshPromise;
    return token;
  } finally {
    tokenCache.isRefreshing = false;
    tokenCache.refreshPromise = null;
  }
}

/**
 * Função interna para renovar o token
 */
async function refreshToken() {
  try {
    const basic = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
    const url = `${PIXUP_BASE_URL}/v2/oauth/token`;
    
    const response = await axios.post(url, 
      new URLSearchParams({ grant_type: 'client_credentials' }).toString(),
      {
        headers: {
          'Authorization': `Basic ${basic}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'PixUp-Integration/1.0'
        },
        timeout: 30000
      }
    );
    
    const { access_token, expires_in } = response.data;
    
    // Atualiza cache
    tokenCache.accessToken = access_token;
    tokenCache.expiresAt = Date.now() + (Number(expires_in || 3600) * 1000);
    
    console.log('✅ Token PixUp renovado com sucesso');
    return access_token;
    
  } catch (error) {
    console.error('❌ Erro ao renovar token PixUp:', error.response?.data || error.message);
    throw new Error('Falha na autenticação com PixUp');
  }
}

/**
 * Função para normalizar valores monetários
 */
function normalizeAmount(input) {
  if (typeof input === 'number') {
    if (isNaN(input) || input <= 0) throw new Error('Valor deve ser maior que zero');
    return Number(input.toFixed(2));
  }
  
  if (typeof input === 'string') {
    // Remove símbolos e espaços, mantém apenas números, vírgula e ponto
    const clean = input.replace(/[^\d.,]/g, '');
    
    // Se tem vírgula e ponto, assume formato brasileiro (1.234,56)
    if (clean.includes(',') && clean.includes('.')) {
      const parts = clean.split(',');
      const integerPart = parts[0].replace(/\./g, '');
      const decimalPart = parts[1];
      const normalized = `${integerPart}.${decimalPart}`;
      const value = parseFloat(normalized);
      if (isNaN(value) || value <= 0) throw new Error('Valor inválido');
      return Number(value.toFixed(2));
    }
    
    // Se tem apenas vírgula, assume como separador decimal
    if (clean.includes(',') && !clean.includes('.')) {
      const normalized = clean.replace(',', '.');
      const value = parseFloat(normalized);
      if (isNaN(value) || value <= 0) throw new Error('Valor inválido');
      return Number(value.toFixed(2));
    }
    
    // Se tem apenas ponto ou nenhum separador
    const value = parseFloat(clean);
    if (isNaN(value) || value <= 0) throw new Error('Valor inválido');
    return Number(value.toFixed(2));
  }
  
  throw new Error('Formato de valor não suportado');
}

/**
 * Função para validar dados do pagador
 */
function validatePayerData(payer) {
  const errors = [];
  
  if (!payer.name || payer.name.trim().length < 2) {
    errors.push('Nome deve ter pelo menos 2 caracteres');
  }
  
  if (!payer.document || !/^\d{11}$|^\d{14}$/.test(payer.document.replace(/\D/g, ''))) {
    errors.push('Documento deve ser CPF (11 dígitos) ou CNPJ (14 dígitos)');
  }
  
  if (!payer.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payer.email)) {
    errors.push('Email deve ter formato válido');
  }
  
  if (errors.length > 0) {
    throw new Error(`Dados inválidos: ${errors.join(', ')}`);
  }
  
  return {
    name: payer.name.trim(),
    document: payer.document.replace(/\D/g, ''),
    email: payer.email.trim().toLowerCase()
  };
}

// 🎯 ENDPOINT PRINCIPAL: Criar cobrança PIX
app.post('/api/pix/create', async (req, res) => {
  console.log('📨 Recebida requisição PIX:', {
    origin: req.get('origin'),
    userAgent: req.get('user-agent'),
    body: { ...req.body, payer: '***' } // Não logar dados sensíveis
  });
  
  try {
    const {
      amount,
      external_id,
      payerQuestion = 'Pagamento via PIX',
      payer,
      expirationMinutes = 30
    } = req.body;
    
    // Validações obrigatórias
    if (!amount) {
      return res.status(400).json({
        success: false,
        error: 'Campo "amount" é obrigatório'
      });
    }
    
    if (!payer) {
      return res.status(400).json({
        success: false,
        error: 'Campo "payer" é obrigatório'
      });
    }
    
    // Normaliza e valida dados
    const normalizedAmount = normalizeAmount(amount);
    const validatedPayer = validatePayerData(payer);
    const finalExternalId = external_id || `pix_${uuidv4()}`;
    
    // Obter token de acesso
    const accessToken = await getAccessToken();
    
    // Payload para PixUp
    const pixupPayload = {
      amount: normalizedAmount,
      external_id: finalExternalId,
      postbackUrl: WEBHOOK_PUBLIC_URL,
      payerQuestion: payerQuestion.trim(),
      payer: validatedPayer
    };
    
    console.log('📤 Enviando para PixUp:', JSON.stringify(pixupPayload, null, 2));
    
    // Chamada para API PixUp
    const pixupResponse = await axios.post(
      `${PIXUP_BASE_URL}/v2/pix/qrcode`,
      pixupPayload,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'User-Agent': 'PixUp-Integration/1.0'
        },
        timeout: 30000
      }
    );
    
    const pixupData = pixupResponse.data;
    console.log('📥 Resposta PixUp:', JSON.stringify(pixupData, null, 2));
    
    // Normaliza resposta
    const normalizedResponse = {
      success: true,
      transactionId: pixupData?.transactionId || pixupData?.data?.transactionId || pixupData?.id,
      status: pixupData?.status || pixupData?.data?.status || 'PENDING',
      amount: pixupData?.amount || pixupData?.data?.amount || normalizedAmount,
      qrcode: pixupData?.qrcode || pixupData?.data?.pixCode || pixupData?.data?.qrcode || pixupData?.pixCode,
      external_id: finalExternalId,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + (expirationMinutes * 60 * 1000)).toISOString(),
      payer: validatedPayer,
      payerQuestion,
      raw_response: pixupData
    };
    
    // Validação crítica: código PIX deve existir
    if (!normalizedResponse.qrcode) {
      console.error('❌ PixUp retornou resposta sem código PIX:', pixupData);
      return res.status(502).json({
        success: false,
        error: 'API PixUp não retornou código PIX válido',
        details: pixupData
      });
    }
    
    console.log(`✅ PIX criado: ${finalExternalId} - R$ ${normalizedAmount}`);
    
    // Log para debug em produção
    console.log('📤 Resposta enviada:', {
      success: true,
      transactionId: normalizedResponse.transactionId,
      amount: normalizedResponse.amount,
      hasQrCode: !!normalizedResponse.qrcode,
      qrCodeLength: normalizedResponse.qrcode?.length || 0
    });
    
    return res.json(normalizedResponse);
    
  } catch (error) {
    console.error('❌ Erro ao criar PIX:', error);
    
    // Tratamento específico de erros da PixUp
    if (error.response?.status === 401) {
      // Token inválido, limpa cache
      tokenCache.accessToken = null;
      tokenCache.expiresAt = 0;
      
      return res.status(401).json({
        success: false,
        error: 'Erro de autenticação com PixUp',
        code: 'AUTH_ERROR'
      });
    }
    
    if (error.response?.status === 400) {
      return res.status(400).json({
        success: false,
        error: 'Dados inválidos enviados para PixUp',
        details: error.response.data,
        code: 'VALIDATION_ERROR'
      });
    }
    
    if (error.response?.status >= 500) {
      return res.status(502).json({
        success: false,
        error: 'Erro interno da API PixUp',
        code: 'PIXUP_ERROR'
      });
    }
    
    // Erro genérico
    return res.status(500).json({
      success: false,
      error: error.message || 'Erro interno do servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

// 🔍 ENDPOINT: Consultar status de transação
app.get('/api/pix/status/:transactionId', async (req, res) => {
  try {
    const { transactionId } = req.params;
    
    if (!transactionId) {
      return res.status(400).json({
        success: false,
        error: 'Transaction ID é obrigatório'
      });
    }
    
    const accessToken = await getAccessToken();
    
    const response = await axios.get(
      `${PIXUP_BASE_URL}/v2/pix/status/${transactionId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'User-Agent': 'PixUp-Integration/1.0'
        },
        timeout: 15000
      }
    );
    
    return res.json({
      success: true,
      ...response.data
    });
    
  } catch (error) {
    console.error('❌ Erro ao consultar status:', error);
    
    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Erro ao consultar status da transação'
    });
  }
});

// 🎣 WEBHOOK: Receber confirmações de pagamento
app.post('/webhook/pixup', (req, res) => {
  try {
    const payload = req.body;
    
    console.log('📨 [WEBHOOK] PixUp payload recebido:', JSON.stringify(payload, null, 2));
    
    const { transactionId, status, external_id } = payload;
    
    if (status === 'PAID') {
      console.log(`💰 [WEBHOOK] Pagamento confirmado: ${transactionId} (${external_id})`);
      // Implementar lógica de pagamento confirmado
    } else if (status === 'EXPIRED') {
      console.log(`⏰ [WEBHOOK] Pagamento expirado: ${transactionId} (${external_id})`);
      // Implementar lógica de pagamento expirado
    }
    
    // SEMPRE responder 200 rapidamente
    res.status(200).json({ received: true });
    
  } catch (error) {
    console.error('❌ [WEBHOOK] Erro ao processar:', error);
    res.status(200).json({ received: true, error: true });
  }
});

// 🏥 ENDPOINT: Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    pixup_configured: !!(CLIENT_ID && CLIENT_SECRET),
    token_cached: !!tokenCache.accessToken
  });
});

// Middleware de erro global
app.use((error, req, res, next) => {
  console.error('❌ [ERROR GLOBAL]:', error);
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor'
  });
});

// Inicialização do servidor
const PORT = process.env.PORT || 5174;
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor PixUp rodando em http://localhost:${PORT}`);
  console.log(`📡 Webhook configurado para: ${WEBHOOK_PUBLIC_URL}`);
  console.log(`🔐 Client ID: ${CLIENT_ID}`);
  console.log(`✅ Pronto para receber requisições!\n`);
});