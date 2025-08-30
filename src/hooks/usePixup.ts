import { useState, useCallback } from 'react';
import axios from 'axios';

// URL do backend - automaticamente detecta ambiente
const getApiUrl = () => {
  // Em produção (Hostinger), usar URL do Render
  if (window.location.protocol === 'https:' || 
      window.location.hostname !== 'localhost') {
    return import.meta.env.VITE_API_URL || 'https://raspadinha-backend.onrender.com';
  }
  
  // Em desenvolvimento, usar localhost
  return import.meta.env.VITE_API_URL || 'http://localhost:5174';
};

const API_BASE_URL = getApiUrl();

// Dados fixos do pagador (sempre usar estes dados)
const FIXED_PAYER_DATA = {
  name: 'Fellipe Alves',
  document: '03930975106',
  email: 'fpgtav@gmail.com'
};

interface PixRequest {
  amount: string | number;
  external_id?: string;
  payerQuestion?: string;
  payer: {
    name: string;
    document: string;
    email: string;
  };
  expirationMinutes?: number;
}

interface PixResponse {
  success: boolean;
  transactionId: string;
  status: string;
  amount: number;
  qrcode: string;
  external_id: string;
  created_at: string;
  expires_at: string;
  payer: {
    name: string;
    document: string;
    email: string;
  };
  payerQuestion: string;
  raw_response?: any;
}

export const usePixup = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pixData, setPixData] = useState<PixResponse | null>(null);

  const createPix = useCallback(async (pixRequest: PixRequest): Promise<PixResponse> => {
    setLoading(true);
    setError(null);
    setPixData(null);
    
    console.log('🔄 Iniciando criação de PIX...');
    console.log('🌐 URL da API:', API_BASE_URL);
    console.log('🔒 Usando dados fixos do Fellipe');

    try {
      // SEMPRE usar dados fixos do Fellipe (ignorar dados enviados)
      const requestWithFixedPayer = {
        ...pixRequest,
        payer: FIXED_PAYER_DATA
      };
      
      console.log('📤 Enviando requisição PIX:', {
        amount: requestWithFixedPayer.amount,
        external_id: requestWithFixedPayer.external_id,
        payerQuestion: requestWithFixedPayer.payerQuestion,
        payer: '*** DADOS FIXOS FELLIPE ***'
      });
      
      const response = await axios.post(`${API_BASE_URL}/api/pix/create`, requestWithFixedPayer, {
        timeout: 45000, // Aumentar timeout para produção
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      console.log('✅ Resposta recebida:', response.data);

      if (response.data.success) {
        setPixData(response.data);
        return response.data;
      } else {
        throw new Error(response.data.error || 'Erro ao criar PIX');
      }
    } catch (err: any) {
      console.error('❌ Erro no createPix:', err);
      
      let errorMessage = 'Erro desconhecido';
      
      if (err.code === 'ECONNREFUSED' || err.code === 'NETWORK_ERROR') {
        errorMessage = 'Erro de conexão com o servidor. Tente novamente.';
      } else if (err.response?.status === 500) {
        errorMessage = 'Erro interno do servidor. Tente novamente em alguns minutos.';
      } else if (err.response?.status === 400) {
        errorMessage = err.response?.data?.error || 'Dados inválidos enviados.';
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const checkStatus = useCallback(async (transactionId: string) => {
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