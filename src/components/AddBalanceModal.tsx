import React, { useState } from 'react';
import { X, Copy, QrCode, CreditCard, Smartphone, CheckCircle } from 'lucide-react';
import { usePixup } from '../hooks/usePixup';
import { QRCodeGenerator } from './QRCodeGenerator';

interface AddBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBalance: (amount: number) => void;
}

export const AddBalanceModal: React.FC<AddBalanceModalProps> = ({ 
  isOpen, 
  onClose, 
  onAddBalance 
}) => {
  const [amount, setAmount] = useState('');
  const { loading, error, pixData, createPix, reset } = usePixup();
  const [copied, setCopied] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Se modal não está aberto, não renderizar nada
  if (!isOpen) return null;

  const generatePix = async () => {
    const paymentAmount = parseFloat(amount.replace(',', '.'));
    if (paymentAmount < 5) return;
    
    console.log('💰 Gerando PIX para valor:', paymentAmount);

    try {
      const pixRequest = {
        amount: paymentAmount,
        external_id: `balance_${Date.now()}`,
        payerQuestion: `Adicionar saldo - R$ ${paymentAmount.toFixed(2).replace('.', ',')}`
      };

      await createPix(pixRequest);
    } catch (err) {
      console.error('Erro ao gerar PIX:', err);
    }
  };

  const copyPixCode = async () => {
    if (!pixData?.qrcode) return;
    
    try {
      await navigator.clipboard.writeText(pixData.qrcode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar:', err);
    }
  };

  const formatCurrency = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    const formatted = (parseFloat(numbers) / 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return formatted === '0,00' ? '' : formatted;
  };

  const simulatePayment = () => {
    setIsProcessingPayment(true);
    
    setTimeout(() => {
      if (pixData) {
        onAddBalance(pixData.amount);
        reset();
        setAmount('');
        setIsProcessingPayment(false);
        onClose();
      }
    }, 2000);
  };

  const handleClose = () => {
    reset();
    setAmount('');
    setCopied(false);
    setIsProcessingPayment(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto shadow-2xl">
        
        {/* Header */}
        <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-4 rounded-t-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20"></div>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Adicionar Saldo</h2>
                <p className="text-white/80 text-sm">Recarregue e continue jogando</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
              style={{ touchAction: 'manipulation' }}
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <div className="p-4">
          {/* Se não tem PIX gerado ainda, mostrar formulário */}
          {!pixData ? (
            <div className="space-y-4">
              
              {/* Input de Valor */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">
                  Valor a adicionar
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">
                    R$
                  </span>
                  <input
                    type="text"
                    value={amount}
                    onChange={(e) => setAmount(formatCurrency(e.target.value))}
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 text-xl font-bold text-center bg-gray-50 hover:bg-white transition-colors"
                    placeholder="0,00"
                    inputMode="numeric"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1 text-center">
                  Valor mínimo: R$ 5,00
                </p>
              </div>

              {/* Valores Sugeridos */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
                <h3 className="font-bold text-indigo-800 mb-3 flex items-center gap-2 text-sm">
                  <Smartphone className="w-4 h-4" />
                  Valores Populares
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: '14,70', games: '3 jogos', popular: false },
                    { value: '29,40', games: '6 jogos', popular: true },
                    { value: '49,00', games: '10 jogos', popular: false },
                    { value: '98,00', games: '20 jogos', popular: false }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setAmount(option.value)}
                      className={`relative bg-white border-2 rounded-lg p-3 hover:bg-purple-50 transition-all duration-200 active:scale-95 ${
                        option.popular 
                          ? 'border-indigo-500 shadow-modern' 
                          : 'border-indigo-200 hover:border-indigo-400'
                      }`}
                      style={{ touchAction: 'manipulation' }}
                    >
                      {option.popular && (
                        <div className="absolute -top-1 left-1/2 transform -translate-x-1/2">
                          <span className="bg-gradient-to-r from-pink-500 to-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                            POPULAR
                          </span>
                        </div>
                      )}
                      <div className="text-base font-bold text-indigo-700">
                        R$ {option.value}
                      </div>
                      <div className="text-xs text-indigo-500 mt-1">
                        {option.games}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Botão Gerar PIX */}
              <button
                onClick={generatePix}
                disabled={!amount || parseFloat(amount.replace(',', '.')) < 5 || loading}
                className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold py-4 rounded-xl hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-modern hover-lift active:scale-95 relative overflow-hidden"
                style={{ touchAction: 'manipulation' }}
              >
                {/* Animação de loading */}
                {loading && (
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-700 flex items-center justify-center">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Gerando PIX...</span>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-center gap-3">
                  <QrCode className="w-5 h-5" />
                  <span>Gerar PIX Instantâneo</span>
                </div>
              </button>

              {/* Exibir erro se houver */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                  <p className="text-red-700 text-sm text-center">
                    ❌ {error}
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Se PIX foi gerado, mostrar resultado */
            <div className="space-y-4">
              
              {/* Success Header */}
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-modern">
                  <QrCode className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">PIX Gerado!</h3>
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-full px-3 py-1 inline-block font-bold text-sm">
                  R$ {pixData.amount.toFixed(2).replace('.', ',')}
                </div>
              </div>

              {/* QR Code */}
              <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 text-center border border-gray-200 shadow-inner">
                <div className="bg-white rounded-lg p-4 shadow-lg inline-block border border-gray-100">
                  <QRCodeGenerator 
                    value={pixData.qrcode}
                    size={160}
                    className="mx-auto"
                  />
                </div>
                <p className="text-sm text-gray-600 mt-3 font-medium">
                  📱 Escaneie com o app do seu banco
                </p>
              </div>

              {/* Código Copia e Cola */}
              <div>
                <label className="block text-gray-700 font-bold mb-2 text-sm">
                  💳 Código PIX (Copia e Cola):
                </label>
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                  <input
                    type="text"
                    value={pixData.qrcode}
                    readOnly
                    className="w-full px-3 py-3 bg-white border border-gray-200 rounded-lg text-xs font-mono mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                  />
                  <button
                    onClick={copyPixCode}
                    className={`w-full px-4 py-3 rounded-lg font-bold transition-all duration-300 active:scale-95 ${
                      copied 
                        ? 'bg-emerald-500 text-white shadow-modern' 
                        : 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-modern'
                    }`}
                    style={{ touchAction: 'manipulation' }}
                  >
                    {copied ? (
                      <div className="flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>Código Copiado!</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <Copy className="w-4 h-4" />
                        <span>Copiar Código PIX</span>
                      </div>
                    )}
                  </button>
                </div>
              </div>

              {/* Instruções */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-xs">ℹ️</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-blue-800 mb-2 text-sm">Como pagar:</h4>
                    <ol className="text-blue-700 text-xs space-y-1 list-decimal list-inside">
                      <li>Abra seu app do banco</li>
                      <li>Escolha PIX e escaneie o código</li>
                      <li>Confirme o pagamento</li>
                      <li>Seu saldo será liberado automaticamente</li>
                    </ol>
                  </div>
                </div>
              </div>

              {/* Status de Aguardando */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center animate-pulse">
                    <span className="text-white text-sm">⏳</span>
                  </div>
                  <span className="text-yellow-800 font-bold text-sm">Aguardando Pagamento</span>
                </div>
                <p className="text-yellow-700 text-xs">
                  💡 O saldo será adicionado automaticamente após a confirmação do pagamento.
                </p>
              </div>
              {/* Botão para gerar novo PIX */}
              <button
                onClick={() => {
                  reset();
                  setAmount('');
                  setCopied(false);
                }}
                className="w-full bg-gray-500 text-white font-bold py-3 rounded-xl hover:bg-gray-600 transition-all duration-300 active:scale-95"
                style={{ touchAction: 'manipulation' }}
              >
                🔄 Gerar Novo PIX
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};