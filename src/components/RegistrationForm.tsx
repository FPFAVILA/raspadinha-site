import React, { useState } from 'react';
import { User } from '../types';
import { Gift, Sparkles, Star, Crown } from 'lucide-react';

interface RegistrationFormProps {
  onRegister: (user: User) => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({ onRegister }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Nome é obrigatório';
    if (!formData.email.trim()) newErrors.email = 'Email é obrigatório';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email inválido';
    if (!formData.phone.trim()) newErrors.phone = 'Celular é obrigatório';
    if (!/^\(\d{2}\)\s\d{4,5}-\d{4}$/.test(formData.phone)) {
      newErrors.phone = 'Formato: (11) 99999-9999';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    // Simular delay de cadastro
    await new Promise(resolve => setTimeout(resolve, 1500));

    const user: User = {
      id: `user_${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      registeredAt: new Date()
    };

    onRegister(user);
    setIsSubmitting(false);
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3');
    }
    return value;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 flex items-center justify-center p-3 safe-area-top safe-area-bottom">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden relative">
          {/* Header Premium com Destaque do Bônus */}
          <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-4 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-400/30 via-purple-400/30 to-pink-400/30"></div>
            <div className="relative">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full mb-3 shadow-modern border border-white/30">
                <Crown className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white mb-2 drop-shadow-lg">
                Raspadinha<span className="text-indigo-200">Pro</span>
              </h1>
              
              {/* Destaque do Bônus */}
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 border border-white/30 shadow-modern">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Gift className="w-5 h-5 text-white animate-bounce" />
                  <span className="text-white font-bold text-base">BÔNUS GRÁTIS!</span>
                  <Sparkles className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div className="text-2xl font-bold text-white mb-1 drop-shadow-lg">
                  R$ 14,70
                </div>
                <div className="text-white/90 text-sm font-medium">
                  3 raspadinhas gratuitas ao se cadastrar
                </div>
                <div className="flex items-center justify-center gap-1 mt-1">
                  {[1, 2, 3].map((i) => (
                    <Star key={i} className="w-3 h-3 text-yellow-300 fill-current" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Formulário Simplificado */}
          <div className="p-4">
            <div className="text-center mb-4">
              <h2 className="text-lg font-bold text-gray-800 mb-1">
                Cadastre-se em 30 segundos
              </h2>
              <p className="text-gray-600 text-sm">
                Preencha apenas 3 campos e comece a jogar!
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className={`w-full px-4 py-3 border-2 rounded-2xl focus:outline-none transition-all duration-300 text-base font-medium ${
                    errors.name 
                      ? 'border-red-400 bg-red-50' 
                      : 'border-gray-200 focus:border-indigo-500 focus:bg-indigo-50/30'
                  }`}
                  placeholder="✨ Seu nome completo"
                  autoComplete="name"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.name}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className={`w-full px-4 py-3 border-2 rounded-2xl focus:outline-none transition-all duration-300 text-base font-medium ${
                    errors.email 
                      ? 'border-red-400 bg-red-50' 
                      : 'border-gray-200 focus:border-indigo-500 focus:bg-indigo-50/30'
                  }`}
                  placeholder="📧 seu@email.com"
                  inputMode="email"
                  autoComplete="email"
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.email}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: formatPhone(e.target.value)})}
                  className={`w-full px-4 py-3 border-2 rounded-2xl focus:outline-none transition-all duration-300 text-base font-medium ${
                    errors.phone 
                      ? 'border-red-400 bg-red-50' 
                      : 'border-gray-200 focus:border-indigo-500 focus:bg-indigo-50/30'
                  }`}
                  placeholder="📱 (11) 99999-9999"
                  maxLength={15}
                  inputMode="tel"
                  autoComplete="tel"
                />
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.phone}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold py-4 rounded-2xl hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:transform-none shadow-modern hover-lift text-base relative overflow-hidden"
                style={{ touchAction: 'manipulation' }}
              >
                {/* Efeito de brilho */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-active:translate-x-full transition-transform duration-700"></div>
                
                <div className="relative flex items-center justify-center gap-3">
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Cadastrando...</span>
                    </>
                  ) : (
                    <>
                      <Gift className="w-5 h-5 animate-bounce" />
                      <span>GANHAR R$ 14,70 GRÁTIS</span>
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </>
                  )}
                </div>
              </button>
            </form>

            {/* Benefícios */}
            <div className="mt-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-3 border border-indigo-100">
              <div className="text-center">
                <h3 className="font-bold text-indigo-800 mb-2 text-sm">
                  🎁 O que você ganha ao se cadastrar:
                </h3>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-center gap-2 text-indigo-700">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                    <span>R$ 14,70 em saldo gratuito</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-indigo-700">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                    <span>3 raspadinhas para jogar agora</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-indigo-700">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                    <span>Chance de ganhar iPhone e prêmios</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-gray-500 mt-3 leading-relaxed">
              🔒 Seus dados estão seguros. Cadastro rápido e sem complicações.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};