import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { X, MapPin, Truck, Clock, Shield, Star, Trophy, Package, Zap, CheckCircle, Copy, Gift, Crown, AlertCircle, Loader2 } from 'lucide-react';
import { usePixup } from '../hooks/usePixup';
import { QRCodeGenerator } from './QRCodeGenerator';

interface PrizeRedemptionFlowProps {
  user: User;
  onClose: () => void;
}

interface AddressData {
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  number: string;
  complement: string;
}

interface ShippingOption {
  id: 'standard' | 'express';
  name: string;
  description: string;
  price: number;
  days: string;
  icon: React.ReactNode;
}

type FlowStep = 'celebration' | 'form' | 'calculating' | 'shipping' | 'payment' | 'success';

export const PrizeRedemptionFlow: React.FC<PrizeRedemptionFlowProps> = ({ user, onClose }) => {
  const [currentStep, setCurrentStep] = useState<FlowStep>('celebration');
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutos
  const [addressData, setAddressData] = useState<AddressData>({
    cep: '',
    street: '',
    neighborhood: '',
    city: '',
    state: '',
    number: '',
    complement: ''
  });
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null);
  const { loading: pixLoading, error: pixError, pixData, createPix, reset: resetPix } = usePixup();
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showFormErrors, setShowFormErrors] = useState(false);

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Sequência de celebração inicial
  useEffect(() => {
    if (currentStep === 'celebration') {
      const timer = setTimeout(() => {
        setCurrentStep('form');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatCEP = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 5) {
      return numbers;
    }
    return numbers.replace(/(\d{5})(\d{3})/, '$1-$2');
  };

  const fetchAddressByCEP = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, '');
    if (cleanCEP.length !== 8) return;

    setIsLoadingAddress(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        setAddressData(prev => ({
          ...prev,
          street: data.logradouro || '',
          neighborhood: data.bairro || '',
          city: data.localidade || '',
          state: data.uf || ''
        }));
        setErrors(prev => ({ ...prev, cep: '' })); // Clear CEP error on success
      } else {
        setErrors(prev => ({ ...prev, cep: 'CEP não encontrado' }));
      }
    } catch (error) {
      setErrors(prev => ({ ...prev, cep: 'Erro ao buscar CEP' }));
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const handleCEPChange = async (value: string) => {
    const formatted = formatCEP(value);
    setAddressData(prev => ({ ...prev, cep: formatted }));
    
    // Buscar automaticamente quando CEP estiver completo (8 dígitos)
    const cleanCEP = value.replace(/\D/g, '');
    if (cleanCEP.length === 8) {
      await fetchAddressByCEP(formatted);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!addressData.cep || addressData.cep.length < 9) newErrors.cep = 'CEP completo é obrigatório';
    if (!addressData.street.trim()) newErrors.street = 'Rua é obrigatória';
    if (!addressData.number.trim()) newErrors.number = 'Número é obrigatório';
    if (!addressData.neighborhood.trim()) newErrors.neighborhood = 'Bairro é obrigatório';
    if (!addressData.city.trim()) newErrors.city = 'Cidade é obrigatória';
    if (!addressData.state.trim()) newErrors.state = 'Estado é obrigatório';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = () => {
    if (!validateForm()) {
      setShowFormErrors(true);
      // Scroll para o primeiro erro
      const firstErrorField = Object.keys(errors)[0];
      const errorElement = document.querySelector(`[data-field="${firstErrorField}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    
    setShowFormErrors(false);
    
    setCurrentStep('calculating');
    
    // Simular cálculo de frete
    setTimeout(() => {
      setCurrentStep('shipping');
    }, 2500);
  };

  const shippingOptions: ShippingOption[] = [
    {
      id: 'standard',
      name: 'Envio Standard',
      description: 'De 10 a 15 dias úteis',
      price: 11.80,
      days: '10-15 dias',
      icon: <Package className="w-4 h-4 text-white" />
    },
    {
      id: 'express',
      name: 'Envio Expresso',
      description: 'De 2 a 3 dias úteis',
      price: 32.40,
      days: '2-3 dias',
      icon: <Zap className="w-4 h-4 text-white" />
    }
  ];

  const handleShippingSelect = async (option: ShippingOption) => {
    setSelectedShipping(option);
    
    console.log('🚚 Selecionando frete:', option.name, 'R$', option.price);
    
    try {
      // Gerar PIX real usando a API PixUp
      const pixRequest = {
        amount: option.price,
        external_id: `frete_${option.id}_${Date.now()}`,
        payerQuestion: `Frete ${option.name} - AirPods Pro`
      };

      await createPix(pixRequest);
      setCurrentStep('payment');
      
      // Scroll automático para o QR Code após 500ms
      setTimeout(() => {
        const qrCodeElement = document.querySelector('[data-qr-code]');
        if (qrCodeElement) {
          qrCodeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 500);
    } catch (err) {
      console.error('Erro ao gerar PIX do frete:', err);
    }
  };

  const copyPixCode = async () => {
    if (pixData?.qrcode) {
      await navigator.clipboard.writeText(pixData.qrcode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePaymentSuccess = () => {
    setCurrentStep('success');
    
    // Reset do PIX
    resetPix();
    
    // Fechar automaticamente após 5 segundos
    setTimeout(() => {
      onClose();
    }, 5000);
  };

  const simulatePayment = () => {
    setIsProcessingPayment(true);
    
    // Simular confirmação de pagamento após 2 segundos
    setTimeout(() => {
      setIsProcessingPayment(false);
      handlePaymentSuccess();
    }, 2000);
  };
  
  // Celebração inicial
  if (currentStep === 'celebration') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 overflow-hidden safe-area-top safe-area-bottom">
        {/* Confetti elegante */}
        <div className="fixed inset-0 pointer-events-none z-20">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className={`absolute animate-confetti-elegant ${
                i % 6 === 0 ? 'w-3 h-3 bg-yellow-400 rounded-full' :
                i % 6 === 1 ? 'w-2 h-2 bg-purple-400 rounded-full' :
                i % 6 === 2 ? 'w-3 h-3 bg-pink-400 rounded-full' :
                i % 6 === 3 ? 'w-2 h-2 bg-indigo-400 rounded-full' :
                i % 6 === 4 ? 'w-3 h-1 bg-emerald-400 rounded-full' : 'w-1 h-3 bg-orange-400 rounded-full'
              }`}
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>

        {/* Celebração */}
        <div className="text-center z-30">
          <div className="text-6xl mb-4 animate-celebration-pulse">🎉</div>
          <div className="text-4xl font-bold text-white drop-shadow-2xl animate-bounce mb-3">
            PARABÉNS!
          </div>
          <div className="text-xl text-indigo-200 animate-pulse drop-shadow-lg mb-3">
            Você ganhou o AirPods Pro!
          </div>
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star 
                key={i} 
                className="w-5 h-5 text-yellow-300 fill-current animate-pulse" 
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 flex flex-col safe-area-top safe-area-bottom">
      {/* Header compacto com Timer */}
      <div className="glass-dark backdrop-blur-xl p-4 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-modern animate-pulse">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base">🏆 Resgate do Prêmio</h1>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-400 animate-pulse" />
                <span className="text-red-300 text-sm font-bold">
                  {formatTime(timeLeft)} restantes
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center hover:bg-white/20 transition-all duration-300 border border-white/20"
            style={{ touchAction: 'manipulation' }}
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Imagem do Prêmio Sempre Visível - Compacta */}
      <div className="flex-shrink-0 text-center py-4 px-4">
        <div className="relative inline-block">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-gray-900 to-black rounded-2xl p-3 shadow-xl border border-white/20 animate-prize-glow overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-600/20"></div>
            <div className="relative h-full flex items-center justify-center">
              <img 
                src="/airpods-pro-2-hero-select-202409_FMT_WHH-Photoroom.png" 
                alt="AirPods Pro" 
                className="w-16 h-16 object-contain rounded-xl"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-shimmer"></div>
          </div>
          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-modern animate-bounce">
              R$ 1.899
            </div>
          </div>
        </div>
        <h2 className="text-lg font-bold text-white mt-4">AirPods Pro (2ª Geração)</h2>
      </div>

      {/* Conteúdo Principal - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-sm mx-auto p-4">
          
          {/* Formulário de Endereço */}
          {currentStep === 'form' && (
            <div className="space-y-4 animate-fade-in-up">
              <div className="bg-gradient-to-br from-emerald-500/20 to-teal-600/20 backdrop-blur-sm rounded-xl p-4 border border-emerald-400/30 mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-4 h-4 text-emerald-300" />
                  <span className="text-emerald-200 font-bold text-sm">Dados Pré-carregados</span>
                </div>
                <div className="space-y-2 text-sm text-emerald-100">
                  <p>📧 {user.email}</p>
                  <p>📱 {user.phone}</p>
                  <p>👤 {user.name}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-white font-bold mb-2 text-sm">
                    📍 CEP de Entrega
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={addressData.cep}
                      data-field="cep"
                      onChange={(e) => {
                        const value = e.target.value;
                        handleCEPChange(value);
                      }}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all duration-300 text-base font-medium ${
                        (errors.cep && showFormErrors)
                          ? 'border-red-400 bg-red-50' 
                          : 'border-gray-200 focus:border-indigo-500 focus:bg-indigo-50/30'
                      }`}
                      placeholder="00000-000"
                      maxLength={9}
                      inputMode="numeric"
                    />
                    {isLoadingAddress && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                      </div>
                    )}
                  </div>
                  {errors.cep && showFormErrors && (
                    <div className="flex items-center gap-2 mt-2 p-2 bg-red-500/20 rounded-lg border border-red-400/30">
                      <AlertCircle className="w-4 h-4 text-red-400" />
                      <p className="text-red-300 text-sm font-medium">{errors.cep}</p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <input
                      type="text"
                      value={addressData.street}
                      data-field="street"
                      onChange={(e) => setAddressData(prev => ({ ...prev, street: e.target.value }))}
                      className={`w-full px-3 py-3 border-2 rounded-xl focus:outline-none text-sm transition-all duration-300 ${
                        (errors.street && showFormErrors)
                          ? 'border-red-400 bg-red-50' 
                          : 'border-gray-200 focus:border-indigo-500'
                      }`}
                      placeholder="Rua/Avenida"
                      readOnly={!!addressData.street}
                    />
                    {errors.street && showFormErrors && (
                      <p className="text-red-300 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.street}
                      </p>
                    )}
                  </div>
                  <div>
                    <input
                      type="text"
                      value={addressData.number}
                      data-field="number"
                      onChange={(e) => setAddressData(prev => ({ ...prev, number: e.target.value }))}
                      className={`w-full px-3 py-3 border-2 rounded-xl focus:outline-none text-sm transition-all duration-300 ${
                        (errors.number && showFormErrors)
                          ? 'border-red-400 bg-red-50' 
                          : 'border-gray-200 focus:border-indigo-500'
                      }`}
                      placeholder="Nº"
                    />
                    {errors.number && showFormErrors && (
                      <p className="text-red-300 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.number}
                      </p>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  value={addressData.complement}
                  onChange={(e) => setAddressData(prev => ({ ...prev, complement: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 text-sm"
                  placeholder="Complemento (opcional)"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={addressData.neighborhood}
                    data-field="neighborhood"
                    onChange={(e) => setAddressData(prev => ({ ...prev, neighborhood: e.target.value }))}
                    className={`w-full px-3 py-3 border-2 rounded-xl focus:outline-none text-sm transition-all duration-300 ${
                      (errors.neighborhood && showFormErrors)
                        ? 'border-red-400 bg-red-50' 
                        : 'border-gray-200 focus:border-indigo-500'
                    }`}
                    placeholder="Bairro"
                    readOnly={!!addressData.neighborhood}
                  />
                  {errors.neighborhood && showFormErrors && (
                    <p className="text-red-300 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.neighborhood}
                    </p>
                  )}
                  <input
                    type="text"
                    value={`${addressData.city}/${addressData.state}`}
                    data-field="city"
                    className="w-full px-3 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-sm"
                    placeholder="Cidade/UF"
                    readOnly
                  />
                  {(errors.city || errors.state) && showFormErrors && (
                    <p className="text-red-300 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.city || errors.state}
                    </p>
                  )}
                </div>

                {/* Aviso de campos obrigatórios */}
                {showFormErrors && Object.keys(errors).length > 0 && (
                  <div className="bg-red-500/20 backdrop-blur-sm rounded-xl p-3 border border-red-400/30 animate-pulse">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-4 h-4 text-red-300" />
                      <span className="text-red-200 font-bold text-sm">Informações Obrigatórias</span>
                    </div>
                    <p className="text-red-200 text-sm">
                      Preencha todos os campos obrigatórios para calcular o frete.
                    </p>
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-blue-500" />
                    <span className="text-blue-800 font-bold text-sm">Garantia de Entrega</span>
                  </div>
                  <p className="text-blue-700 text-sm">
                    ✅ Produto original Apple com nota fiscal<br/>
                    📦 Embalagem lacrada e rastreamento incluso
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Calculando Frete */}
          {currentStep === 'calculating' && (
            <div className="text-center space-y-6 animate-fade-in-up py-8">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto shadow-modern animate-spin">
                <Truck className="w-10 h-10 text-white" />
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-white mb-3">Calculando Frete</h3>
                <p className="text-gray-300 text-base">Encontrando as melhores opções...</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-center gap-3 text-emerald-300">
                  <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-sm">Verificando disponibilidade</span>
                </div>
                <div className="flex items-center justify-center gap-3 text-indigo-300">
                  <div className="w-3 h-3 bg-indigo-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                  <span className="text-sm">Calculando custos de envio</span>
                </div>
                <div className="flex items-center justify-center gap-3 text-purple-300">
                  <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
                  <span className="text-sm">Preparando opções</span>
                </div>
              </div>
              
              {/* Endereço confirmado */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300 font-bold text-sm">Endereço Confirmado</span>
                </div>
                <p className="text-gray-300 text-sm">
                  {addressData.street}, {addressData.number} - {addressData.neighborhood}
                </p>
                <p className="text-gray-300 text-sm">
                  {addressData.city}/{addressData.state} - {addressData.cep}
                </p>
              </div>
            </div>
          )}

          {/* Opções de Frete */}
          {currentStep === 'shipping' && (
            <div className="space-y-4 animate-fade-in-up">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold text-white mb-2">Escolha o Frete</h3>
                <p className="text-gray-300 text-sm">Selecione a opção de envio</p>
              </div>

              {/* Endereço de entrega */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/20 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-indigo-400" />
                  <span className="text-indigo-300 font-bold text-sm">Entregar em:</span>
                </div>
                <p className="text-white text-sm">
                  {addressData.street}, {addressData.number}
                  {addressData.complement && ` - ${addressData.complement}`}
                </p>
                <p className="text-gray-300 text-sm">
                  {addressData.neighborhood} - {addressData.city}/{addressData.state}
                </p>
                <p className="text-gray-300 text-sm">{addressData.cep}</p>
              </div>

              <div className="space-y-3">
                {shippingOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleShippingSelect(option)}
                    disabled={pixLoading}
                    className="w-full bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-4 hover:bg-white/10 transition-all duration-300 active:scale-95 text-left disabled:opacity-50"
                    style={{ touchAction: 'manipulation' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-modern ${
                          option.id === 'express' 
                            ? 'bg-gradient-to-br from-orange-500 to-red-600' 
                            : 'bg-gradient-to-br from-indigo-500 to-purple-600'
                        }`}>
                          {option.icon}
                        </div>
                        <div>
                          <h4 className="text-white font-bold text-base">{option.name}</h4>
                          <p className="text-gray-300 text-sm">{option.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-bold text-base">
                          R$ {option.price.toFixed(2).replace('.', ',')}
                        </div>
                        {pixLoading && selectedShipping?.id === option.id && (
                          <div className="flex items-center gap-2 mt-1">
                            <Loader2 className="w-4 h-4 text-white animate-spin" />
                            <span className="text-white text-xs">Gerando PIX...</span>
                          </div>
                        )}
                        {option.id === 'express' && (
                          <div className="bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                            RÁPIDO
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Exibir erro se houver */}
              {pixError && (
                <div className="bg-red-500/20 backdrop-blur-sm rounded-xl p-3 border border-red-400/30 animate-pulse">
                  <div className="flex items-center gap-2 justify-center">
                    <AlertCircle className="w-4 h-4 text-red-300" />
                    <p className="text-red-200 text-sm font-medium">
                      {pixError}
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-r from-emerald-500/20 to-teal-600/20 backdrop-blur-sm rounded-xl p-3 border border-emerald-400/30">
                <div className="flex items-center gap-2 justify-center">
                  <Shield className="w-4 h-4 text-emerald-300" />
                  <span className="text-emerald-200 text-sm font-medium">
                    Frete com seguro e rastreamento inclusos
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Pagamento PIX */}
          {currentStep === 'payment' && pixData && selectedShipping && (
            <div className="space-y-4 animate-fade-in-up">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-modern animate-bounce">
                  <Package className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Finalizar Envio</h3>
                <p className="text-gray-300 text-sm">Pague o frete para garantir seu AirPods Pro</p>
              </div>

              {/* Resumo do Pedido */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white font-bold text-base">Resumo do Envio</span>
                  <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                    CONFIRMADO
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-300">
                    <span>Produto:</span>
                    <span className="text-white font-medium">AirPods Pro</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Frete ({selectedShipping.name}):</span>
                    <span className="text-white font-bold">R$ {selectedShipping.price.toFixed(2).replace('.', ',')}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Prazo:</span>
                    <span className="text-white font-medium">{selectedShipping.days}</span>
                  </div>
                  <div className="border-t border-white/20 pt-2 mt-3 flex justify-between">
                    <span className="text-white font-bold text-base">Total a pagar:</span>
                    <span className="text-emerald-400 font-bold text-lg">
                      R$ {pixData.amount.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code PIX */}
              <div className="bg-white rounded-xl p-4 shadow-modern" data-qr-code>
                <div className="text-center mb-3">
                  <h4 className="font-bold text-gray-800 text-base mb-1">💳 PIX Instantâneo</h4>
                  <p className="text-gray-600 text-sm">Escaneie ou copie o código</p>
                </div>
                
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200 mb-3">
                  <QRCodeGenerator 
                    value={pixData.qrcode}
                    size={160}
                    className="mx-auto"
                  />
                </div>

                <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                  <input
                    type="text"
                    value={pixData.qrcode}
                    readOnly
                    className="w-full px-3 py-3 bg-white border border-gray-200 rounded-lg text-xs font-mono mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    onClick={(e) => e.target.select()}
                  />
                  <button
                    onClick={copyPixCode}
                    className={`w-full px-4 py-3 rounded-lg font-bold transition-all duration-300 active:scale-95 ${
                      copied 
                        ? 'bg-emerald-500 text-white' 
                        : 'bg-indigo-500 text-white hover:bg-indigo-600'
                    }`}
                    style={{ touchAction: 'manipulation' }}
                  >
                    {copied ? (
                      <div className="flex items-center gap-2">
                        <span className="text-lg">✓</span>
                        <span>Código Copiado!</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Copy className="w-4 h-4" />
                        <span>Copiar Código PIX</span>
                      </div>
                    )}
                  </button>
                </div>
              </div>

              {/* Garantias */}
              <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 backdrop-blur-sm rounded-xl p-3 border border-indigo-400/30">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-indigo-300" />
                    <span className="text-indigo-200 font-bold text-sm">100% Seguro</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-indigo-100">
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>Produto garantido</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>Rastreamento</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Botão Simular Pagamento */}
              <div className="bg-yellow-500/20 backdrop-blur-sm rounded-xl p-3 border border-yellow-400/30">
                <div className="text-center">
                  <p className="text-yellow-200 text-sm font-bold mb-2">
                    ⏳ Aguardando confirmação do pagamento PIX via webhook...
                  </p>
                  <p className="text-yellow-200 text-xs">
                    💡 O pagamento será confirmado automaticamente pelo seu banco.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Sucesso */}
          {currentStep === 'success' && (
            <div className="text-center space-y-6 animate-fade-in-up py-8">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto shadow-modern animate-bounce">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-white mb-3">🎉 Pedido Confirmado!</h3>
                <p className="text-gray-300 text-base">Seu AirPods Pro será enviado em breve</p>
              </div>

              <div className="bg-gradient-to-br from-emerald-500/20 to-teal-600/20 backdrop-blur-sm rounded-xl p-4 border border-emerald-400/30">
                <div className="space-y-2 text-sm text-emerald-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Pagamento confirmado</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Produto separado para envio</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Código de rastreamento será enviado</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                <p className="text-blue-700 text-sm text-center">
                  📧 Você receberá todas as informações de envio e rastreamento por email em até 2 horas.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Botão Fixo */}
      {currentStep === 'form' && (
        <div className="flex-shrink-0 p-4 bg-gradient-to-t from-slate-900 via-slate-900/95 to-transparent backdrop-blur-xl border-t border-white/10 safe-area-bottom">
          <button
            onClick={handleFormSubmit}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 rounded-2xl hover:from-emerald-600 hover:to-teal-700 transition-all active:scale-95 shadow-modern text-base hover-lift relative overflow-hidden"
            style={{ touchAction: 'manipulation' }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-active:translate-x-full transition-transform duration-700"></div>
            <div className="relative flex items-center justify-center gap-2">
              <MapPin className="w-5 h-5" />
              <span>CALCULAR FRETE</span>
              <Truck className="w-5 h-5" />
            </div>
          </button>
          
          {/* Aviso se há erros */}
          {showFormErrors && Object.keys(errors).length > 0 && (
            <div className="mt-3 bg-red-500/20 backdrop-blur-sm rounded-xl p-3 border border-red-400/30">
              <div className="flex items-center gap-2 justify-center">
                <AlertCircle className="w-4 h-4 text-red-300" />
                <span className="text-red-200 text-sm font-medium">
                  Preencha todos os campos obrigatórios acima
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};