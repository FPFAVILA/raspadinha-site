# 🚀 GUIA COMPLETO: Implementação da API PixUp para Geração de PIX em React

## 📋 RESUMO EXECUTIVO
Este guia fornece instruções detalhadas para implementar a API PixUp de geração de PIX em um projeto React existente. A implementação inclui backend Node.js/Express, componentes React, hooks customizados, tratamento de erros e interface completa.

---

## 🔐 CREDENCIAIS E CONFIGURAÇÃO

### Credenciais PixUp (Testadas e Funcionais)
```env
PIXUP_CLIENT_ID=fpfavila_7210532199606632
PIXUP_CLIENT_SECRET=e6f941fcdf8ad4793e5c5ef9d3fbd6e3c6f3a595d94d0785a24f072a8afcb386
PIXUP_BASE_URL=https://api.pixupbr.com
WEBHOOK_PUBLIC_URL=https://raspadinhafc.shop/webhook/pixup
```

### Variáveis de Ambiente (.env)
```env
# PixUp API Credentials
PIXUP_CLIENT_ID=fpfavila_7210532199606632
PIXUP_CLIENT_SECRET=e6f941fcdf8ad4793e5c5ef9d3fbd6e3c6f3a595d94d0785a24f072a8afcb386
PIXUP_BASE_URL=https://api.pixupbr.com

# Webhook Configuration
WEBHOOK_PUBLIC_URL=https://raspadinhafc.shop/webhook/pixup

# Server Configuration
PORT=5174
ALLOWED_ORIGIN=http://localhost:3000

# React Environment Variables (criar .env.local no frontend)
REACT_APP_API_URL=http://localhost:5174
```

---

## 🛠️ BACKEND - IMPLEMENTAÇÃO COMPLETA

### 1. Dependências Necessárias
```json
{
  "dependencies": {
    "express": "^4.19.2",
    "axios": "^1.7.2",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "morgan": "^1.10.0",
    "uuid": "^9.0.1",
    "helmet": "^7.1.0"
  }
}
```

### 2. Servidor Express Completo (server.js)
```javascript
import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const app = express();

// Middlewares de segurança e configuração
app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('combined'));
app.use(cors({ 
  origin: process.env.ALLOWED_ORIGIN || 'http://localhost:3000',
  credentials: true 
}));

// Configurações da PixUp
const PIXUP_BASE_URL = process.env.PIXUP_BASE_URL || 'https://api.pixupbr.com';
const CLIENT_ID = process.env.PIXUP_CLIENT_ID;
const CLIENT_SECRET = process.env.PIXUP_CLIENT_SECRET;
const WEBHOOK_PUBLIC_URL = process.env.WEBHOOK_PUBLIC_URL;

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
 * Implementa padrão de cache com renovação automática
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
 * Aceita formatos: "9,49", "9.49", 9.49, "R$ 9,49"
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
    
    // Normaliza resposta (diferentes versões da API podem retornar estruturas diferentes)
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
      raw_response: pixupData // Para debug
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
    
    // Consulta status na PixUp (endpoint pode variar conforme documentação)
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
    
    // Aqui você deve:
    // 1. Validar assinatura do webhook (se PixUp fornecer)
    // 2. Atualizar status na sua base de dados
    // 3. Enviar notificações para o frontend (WebSocket/SSE)
    // 4. Executar ações de negócio (liberar produto, enviar email, etc.)
    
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
```

---

## ⚛️ FRONTEND REACT - IMPLEMENTAÇÃO COMPLETA

### 1. Hook Customizado para PixUp (hooks/usePixup.js)
```javascript
import { useState, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5174';

export const usePixup = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pixData, setPixData] = useState(null);

  const createPix = useCallback(async (pixRequest) => {
    setLoading(true);
    setError(null);
    setPixData(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/pix/create`, pixRequest, {
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        setPixData(response.data);
        return response.data;
      } else {
        throw new Error(response.data.error || 'Erro ao criar PIX');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'Erro desconhecido';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const checkStatus = useCallback(async (transactionId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/pix/status/${transactionId}`);
      return response.data;
    } catch (err) {
      console.error('Erro ao consultar status:', err);
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setPixData(null);
  }, []);

  return {
    loading,
    error,
    pixData,
    createPix,
    checkStatus,
    reset
  };
};
```

### 2. Componente de Geração de QR Code (components/QRCodeGenerator.jsx)
```javascript
import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

const QRCodeGenerator = ({ value, size = 260, className = '' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (value && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'H'
      }).catch(err => {
        console.error('Erro ao gerar QR Code:', err);
      });
    }
  }, [value, size]);

  if (!value) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg ${className}`}
        style={{ width: size, height: size }}
      >
        <span className="text-gray-500 text-sm">QR Code aparecerá aqui</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <canvas 
        ref={canvasRef}
        className="border border-gray-200 rounded-lg shadow-sm"
      />
    </div>
  );
};

export default QRCodeGenerator;
```

### 3. Componente Principal PixUp (components/PixupGenerator.jsx)
```javascript
import React, { useState, useCallback } from 'react';
import { usePixup } from '../hooks/usePixup';
import QRCodeGenerator from './QRCodeGenerator';
import { Copy, Check, AlertCircle, Loader2, CreditCard } from 'lucide-react';

const PixupGenerator = ({ 
  defaultAmount = '9.49',
  defaultDescription = 'Pagamento via PIX',
  onPixCreated,
  onPaymentConfirmed 
}) => {
  const { loading, error, pixData, createPix, reset } = usePixup();
  
  const [formData, setFormData] = useState({
    amount: defaultAmount,
    payerQuestion: defaultDescription,
    payer: {
      name: 'Fellipe Alves',
      document: '03930975106',
      email: 'fpgtav@gmail.com'
    },
    external_id: ''
  });
  
  const [copied, setCopied] = useState(false);

  const handleInputChange = useCallback((field, value) => {
    if (field.includes('.')) {
      // Campo aninhado (payer.name, payer.email, etc.)
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    try {
      const result = await createPix(formData);
      
      if (onPixCreated) {
        onPixCreated(result);
      }
      
      console.log('PIX criado com sucesso:', result);
    } catch (err) {
      console.error('Erro ao criar PIX:', err);
    }
  }, [formData, createPix, onPixCreated]);

  const copyToClipboard = useCallback(async () => {
    if (!pixData?.qrcode) return;
    
    try {
      await navigator.clipboard.writeText(pixData.qrcode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea');
      textArea.value = pixData.qrcode;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [pixData?.qrcode]);

  const formatCurrency = useCallback((value) => {
    const numValue = parseFloat(value) || 0;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(numValue);
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <CreditCard className="w-8 h-8 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Gerador de PIX</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Dados da Transação */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor (R$)
            </label>
            <input
              type="text"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              placeholder="9,49"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição
            </label>
            <input
              type="text"
              value={formData.payerQuestion}
              onChange={(e) => handleInputChange('payerQuestion', e.target.value)}
              placeholder="Descrição do pagamento"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        {/* Dados do Pagador */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Dados do Pagador</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome Completo
              </label>
              <input
                type="text"
                value={formData.payer.name}
                onChange={(e) => handleInputChange('payer.name', e.target.value)}
                placeholder="Nome completo"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CPF/CNPJ
              </label>
              <input
                type="text"
                value={formData.payer.document}
                onChange={(e) => handleInputChange('payer.document', e.target.value.replace(/\D/g, ''))}
                placeholder="00000000000"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.payer.email}
                onChange={(e) => handleInputChange('payer.email', e.target.value)}
                placeholder="email@exemplo.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ID Externo (Opcional)
              </label>
              <input
                type="text"
                value={formData.external_id}
                onChange={(e) => handleInputChange('external_id', e.target.value)}
                placeholder="Deixe vazio para gerar automaticamente"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Gerando PIX...
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5" />
                Gerar PIX
              </>
            )}
          </button>
          
          {pixData && (
            <button
              type="button"
              onClick={reset}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Novo PIX
            </button>
          )}
        </div>
      </form>

      {/* Exibição de Erro */}
      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-800 font-medium">Erro ao gerar PIX</span>
          </div>
          <p className="text-red-700 mt-1">{error}</p>
        </div>
      )}

      {/* Resultado do PIX */}
      {pixData && (
        <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 mb-4">
            <Check className="w-6 h-6 text-green-600" />
            <h3 className="text-lg font-semibold text-green-800">PIX Gerado com Sucesso!</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* QR Code */}
            <div className="flex flex-col items-center">
              <h4 className="text-md font-medium text-gray-700 mb-3">QR Code</h4>
              <QRCodeGenerator 
                value={pixData.qrcode} 
                size={260}
                className="mb-3"
              />
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Valor:</span> {formatCurrency(pixData.amount)}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Status:</span> 
                  <span className="ml-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                    {pixData.status}
                  </span>
                </p>
              </div>
            </div>
            
            {/* Código Copia e Cola */}
            <div>
              <h4 className="text-md font-medium text-gray-700 mb-3">Código Copia e Cola</h4>
              <div className="relative">
                <textarea
                  value={pixData.qrcode}
                  readOnly
                  rows={8}
                  className="w-full p-3 border border-gray-300 rounded-md bg-gray-50 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={copyToClipboard}
                  className="absolute top-2 right-2 p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  title="Copiar código"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              
              {copied && (
                <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  Código copiado para a área de transferência!
                </p>
              )}
              
              {/* Informações Adicionais */}
              <div className="mt-4 p-3 bg-blue-50 rounded-md">
                <h5 className="font-medium text-blue-800 mb-2">Informações da Transação</h5>
                <div className="text-sm text-blue-700 space-y-1">
                  <p><span className="font-medium">ID:</span> {pixData.transactionId}</p>
                  <p><span className="font-medium">ID Externo:</span> {pixData.external_id}</p>
                  <p><span className="font-medium">Criado em:</span> {new Date(pixData.created_at).toLocaleString('pt-BR')}</p>
                  {pixData.expires_at && (
                    <p><span className="font-medium">Expira em:</span> {new Date(pixData.expires_at).toLocaleString('pt-BR')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PixupGenerator;
```

### 4. Dependências Necessárias para React
```bash
# Instalar dependências
npm install axios qrcode lucide-react

# Se usando TypeScript
npm install @types/qrcode --save-dev
```

### 5. Exemplo de Uso no App Principal (App.jsx)
```javascript
import React from 'react';
import PixupGenerator from './components/PixupGenerator';
import './App.css';

function App() {
  const handlePixCreated = (pixData) => {
    console.log('PIX criado:', pixData);
    // Aqui você pode:
    // - Salvar na base de dados local
    // - Redirecionar para página de pagamento
    // - Enviar analytics
    // - Etc.
  };

  const handlePaymentConfirmed = (paymentData) => {
    console.log('Pagamento confirmado:', paymentData);
    // Aqui você pode:
    // - Mostrar tela de sucesso
    // - Liberar produto/serviço
    // - Enviar email de confirmação
    // - Etc.
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <PixupGenerator
          defaultAmount="9.49"
          defaultDescription="Pagamento via PIX"
          onPixCreated={handlePixCreated}
          onPaymentConfirmed={handlePaymentConfirmed}
        />
      </div>
    </div>
  );
}

export default App;
```

---

## 🚀 INSTRUÇÕES DE IMPLEMENTAÇÃO PASSO A PASSO

### Passo 1: Configuração do Backend
1. **Instale as dependências** listadas no package.json
2. **Crie o arquivo .env** com as credenciais fornecidas
3. **Implemente o server.js** exatamente como mostrado
4. **Teste o servidor** rodando `npm start`
5. **Verifique o health check** em `http://localhost:5174/api/health`

### Passo 2: Configuração do Frontend React
1. **Instale as dependências React** (`axios`, `qrcode`, `lucide-react`)
2. **Crie o arquivo .env.local** no projeto React com `REACT_APP_API_URL=http://localhost:5174`
3. **Implemente o hook usePixup** em `src/hooks/usePixup.js`
4. **Implemente o componente QRCodeGenerator** em `src/components/QRCodeGenerator.jsx`
5. **Implemente o componente PixupGenerator** em `src/components/PixupGenerator.jsx`
6. **Integre no seu App.jsx** conforme exemplo

### Passo 3: Testes e Validação
1. **Teste com valores pequenos** (R$ 0,01) primeiro
2. **Verifique se o QR Code é gerado** corretamente
3. **Teste o código copia-e-cola** em um app de banco
4. **Monitore os logs** do servidor para debug
5. **Teste o webhook** (se possível) com ngrok ou similar

### Passo 4: Customização e Integração
1. **Adapte o design** aos padrões do seu projeto
2. **Integre com sua base de dados** para salvar transações
3. **Implemente notificações** em tempo real (WebSocket/SSE)
4. **Configure monitoramento** e alertas
5. **Implemente testes automatizados**

---

## 🔧 CONFIGURAÇÕES AVANÇADAS

### WebSocket para Notificações em Tempo Real
```javascript
// No servidor (server.js)
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

// No webhook
app.post('/webhook/pixup', (req, res) => {
  const payload = req.body;
  
  // Notificar todos os clientes conectados
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'payment_update',
        data: payload
      }));
    }
  });
  
  res.status(200).json({ received: true });
});
```

### Middleware de Rate Limiting
```javascript
import rateLimit from 'express-rate-limit';

const pixRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // máximo 10 PIX por IP por janela
  message: {
    success: false,
    error: 'Muitas tentativas. Tente novamente em 15 minutos.'
  }
});

app.use('/api/pix', pixRateLimit);
```

### Validação com Joi
```javascript
import Joi from 'joi';

const pixSchema = Joi.object({
  amount: Joi.alternatives().try(
    Joi.number().positive().max(10000),
    Joi.string().pattern(/^\d+[,.]?\d{0,2}$/)
  ).required(),
  
  payer: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    document: Joi.string().pattern(/^\d{11}$|^\d{14}$/).required(),
    email: Joi.string().email().required()
  }).required(),
  
  payerQuestion: Joi.string().max(200).default('Pagamento via PIX'),
  external_id: Joi.string().max(50).optional()
});
```

---

## 📊 MONITORAMENTO E LOGS

### Estrutura de Logs Recomendada
```javascript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/pixup.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Usar nos endpoints
logger.info('PIX criado', { 
  transactionId: result.transactionId, 
  amount: result.amount,
  external_id: result.external_id 
});
```

---

## 🛡️ SEGURANÇA E BOAS PRÁTICAS

### 1. Validação de Webhook
```javascript
import crypto from 'crypto';

function validateWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
    
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
}
```

### 2. Sanitização de Dados
```javascript
import DOMPurify from 'isomorphic-dompurify';

function sanitizeInput(input) {
  if (typeof input === 'string') {
    return DOMPurify.sanitize(input.trim());
  }
  return input;
}
```

### 3. Rate Limiting por Usuário
```javascript
const userRateLimit = rateLimit({
  keyGenerator: (req) => req.body.payer?.email || req.ip,
  windowMs: 60 * 1000, // 1 minuto
  max: 3, // máximo 3 PIX por usuário por minuto
});
```

---

## 🧪 TESTES AUTOMATIZADOS

### Teste do Hook usePixup
```javascript
import { renderHook, act } from '@testing-library/react';
import { usePixup } from '../hooks/usePixup';

test('should create PIX successfully', async () => {
  const { result } = renderHook(() => usePixup());
  
  const pixRequest = {
    amount: '10.00',
    payer: {
      name: 'Test User',
      document: '12345678901',
      email: 'test@example.com'
    },
    payerQuestion: 'Test payment'
  };
  
  await act(async () => {
    const response = await result.current.createPix(pixRequest);
    expect(response.success).toBe(true);
    expect(response.qrcode).toBeDefined();
  });
});
```

### Teste do Endpoint Backend
```javascript
import request from 'supertest';
import app from '../server.js';

describe('POST /api/pix/create', () => {
  test('should create PIX with valid data', async () => {
    const response = await request(app)
      .post('/api/pix/create')
      .send({
        amount: '10.00',
        payer: {
          name: 'Test User',
          document: '12345678901',
          email: 'test@example.com'
        }
      });
      
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.qrcode).toBeDefined();
  });
});
```

---

## 📱 RESPONSIVIDADE E UX

### CSS Adicional para Mobile
```css
/* Adicionar ao seu CSS global */
@media (max-width: 768px) {
  .pixup-container {
    padding: 1rem;
    margin: 0.5rem;
  }
  
  .qr-code-container {
    max-width: 100%;
    overflow-x: auto;
  }
  
  .pix-code-textarea {
    font-size: 12px;
    height: 120px;
  }
}

/* Loading states */
.loading-shimmer {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

---

## 🚀 DEPLOY E PRODUÇÃO

### Variáveis de Ambiente para Produção
```env
# Produção
NODE_ENV=production
PIXUP_CLIENT_ID=fpfavila_7210532199606632
PIXUP_CLIENT_SECRET=e6f941fcdf8ad4793e5c5ef9d3fbd6e3c6f3a595d94d0785a24f072a8afcb386
PIXUP_BASE_URL=https://api.pixupbr.com
WEBHOOK_PUBLIC_URL=https://seudominio.com/webhook/pixup
PORT=5174
ALLOWED_ORIGIN=https://seudominio.com

# Database (se usar)
DATABASE_URL=postgresql://user:pass@host:port/db

# Logs
LOG_LEVEL=info
LOG_FILE=logs/pixup.log

# Security
JWT_SECRET=seu-jwt-secret-super-seguro
WEBHOOK_SECRET=seu-webhook-secret
```

### Docker Configuration
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5174

CMD ["node", "server.js"]
```

---

## 📋 CHECKLIST FINAL

### ✅ Backend
- [ ] Credenciais PixUp configuradas
- [ ] Endpoints implementados (`/api/pix/create`, `/webhook/pixup`)
- [ ] Cache de token funcionando
- [ ] Validação de dados implementada
- [ ] Tratamento de erros robusto
- [ ] Logs estruturados
- [ ] Rate limiting configurado
- [ ] CORS configurado corretamente

### ✅ Frontend React
- [ ] Hook usePixup implementado
- [ ] Componente QRCodeGenerator funcionando
- [ ] Componente PixupGenerator completo
- [ ] Validação de formulário
- [ ] Estados de loading/error
- [ ] Responsividade mobile
- [ ] Acessibilidade básica

### ✅ Integração
- [ ] Comunicação backend/frontend funcionando
- [ ] QR Code sendo gerado corretamente
- [ ] Código copia-e-cola funcionando
- [ ] Webhook recebendo notificações
- [ ] Testes básicos realizados

### ✅ Produção
- [ ] Variáveis de ambiente configuradas
- [ ] HTTPS configurado
- [ ] Domínio do webhook público
- [ ] Monitoramento implementado
- [ ] Backup e recovery planejados

---

## 🆘 TROUBLESHOOTING COMUM

### Erro: "QRious is not defined"
**Solução:** Instalar `qrcode` em vez de usar CDN
```bash
npm install qrcode
```

### Erro: "Token expired"
**Solução:** Verificar cache de token e renovação automática

### Erro: "CORS blocked"
**Solução:** Configurar ALLOWED_ORIGIN corretamente

### Erro: "Webhook not receiving"
**Solução:** Verificar se URL é pública e HTTPS

### QR Code não aparece
**Solução:** Verificar se canvas está sendo renderizado corretamente

---

## 📞 SUPORTE E DOCUMENTAÇÃO

- **Documentação PixUp:** [Consultar documentação oficial]
- **Logs do Sistema:** Verificar `logs/pixup.log`
- **Health Check:** `GET /api/health`
- **Status da API:** Monitorar endpoints regularmente

---

**🎯 RESULTADO ESPERADO:**
Após seguir este guia, você terá uma implementação completa e robusta da API PixUp integrada ao seu projeto React, com interface amigável, tratamento de erros, validações e todas as funcionalidades necessárias para gerar e gerenciar pagamentos PIX de forma profissional.