import React, { useEffect, useState } from 'react';
import { Trophy, Clock, ShieldCheck, Award, Star, Crown, Package, CheckCircle } from 'lucide-react';
import { User } from '../types';
import { PrizeRedemptionFlow } from './PrizeRedemptionFlow';

interface WinningScreenProps {
  user: User;
  onRedirect: () => void;
  onContinue: () => void;
}

export const WinningScreen: React.FC<WinningScreenProps> = ({ user, onRedirect, onContinue }) => {
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutos
  const [showCelebration, setShowCelebration] = useState(true);
  const [showRedemptionFlow, setShowRedemptionFlow] = useState(false);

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

  // Celebração inicial mais elegante
  useEffect(() => {
    const celebrationTimer = setTimeout(() => {
      setShowCelebration(false);
    }, 2500);
    
    return () => clearTimeout(celebrationTimer);
  }, []);

  // Vibração sutil
  useEffect(() => {
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]);
    }
  }, []);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartRedemption = () => {
    setShowRedemptionFlow(true);
  };

  // Se o fluxo de resgate estiver ativo, mostrar ele
  if (showRedemptionFlow) {
    return (
      <PrizeRedemptionFlow 
        user={user} 
        onClose={() => {
          setShowRedemptionFlow(false);
          onContinue();
        }} 
      />
    );
  }

  // Celebração inicial elegante
  if (showCelebration) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 overflow-hidden safe-area-top safe-area-bottom">
        {/* Confetti elegante */}
        <div className="fixed inset-0 pointer-events-none z-20">
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className={`absolute animate-confetti-elegant ${
                i % 4 === 0 ? 'w-3 h-3 bg-yellow-400 rounded-full' :
                i % 4 === 1 ? 'w-2 h-2 bg-purple-400 rounded-full' :
                i % 4 === 2 ? 'w-3 h-3 bg-pink-400 rounded-full' : 'w-2 h-2 bg-indigo-400 rounded-full'
              }`}
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random()}s`
              }}
            />
          ))}
        </div>

        {/* Celebração principal */}
        <div className="text-center z-30">
          <div className="text-6xl mb-4 animate-celebration-bounce">🎉</div>
          <div className="text-4xl font-bold text-white drop-shadow-2xl animate-text-glow mb-3">
            PARABÉNS!
          </div>
          <div className="text-xl text-indigo-200 animate-pulse drop-shadow-lg">
            Você ganhou o AirPods Pro!
          </div>
          <div className="flex justify-center gap-2 mt-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star 
                key={i} 
                className="w-5 h-5 text-yellow-300 fill-current animate-star-twinkle" 
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Tela principal do prêmio - Design profissional mobile-first
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 flex flex-col safe-area-top safe-area-bottom">
      {/* Background sutil */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-300/10 via-purple-500/5 to-transparent"></div>
      </div>

      {/* Header compacto com Timer */}
      <div className="relative z-10 glass-dark backdrop-blur-xl p-4 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center justify-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-modern">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-white font-bold text-lg">🏆 Prêmio Conquistado</h1>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-400 animate-pulse" />
                <span className="text-red-300 text-sm font-bold">
                  {formatTime(timeLeft)} para resgatar
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Área Principal - Foco na Imagem */}
      <div className="relative z-10 flex-1 flex flex-col justify-center p-4 overflow-y-auto">
        <div className="max-w-sm mx-auto w-full text-center">
          
          {/* Imagem do Prêmio - FOCO PRINCIPAL */}
          <div className="mb-6 animate-prize-entrance">
            <div className="relative inline-block">
              {/* Círculos de energia sutil */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-56 h-56 border border-purple-400/20 rounded-full animate-pulse"></div>
                <div className="absolute w-64 h-64 border border-indigo-400/10 rounded-full animate-ping"></div>
              </div>
              
              {/* Sparkles ao redor */}
              <div className="absolute inset-0 pointer-events-none">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-sparkle-rotate"
                    style={{
                      top: `${20 + Math.sin((i * Math.PI) / 4) * 60}%`,
                      left: `${50 + Math.cos((i * Math.PI) / 4) * 60}%`,
                      animationDelay: `${i * 0.2}s`
                    }}
                  />
                ))}
              </div>
              
              {/* Container da imagem */}
              <div className="relative w-48 h-48 mx-auto bg-gradient-to-br from-gray-900 to-black rounded-3xl p-6 shadow-2xl border-2 border-white/30 animate-prize-glow overflow-hidden">
                {/* Background sutil */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-600/10"></div>
                
                {/* Efeito de brilho sutil */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-shimmer"></div>
                
                {/* Imagem do produto */}
                <div className="relative h-full flex items-center justify-center">
                  <img 
                    src="/airpods-pro-2-hero-select-202409_FMT_WHH-Photoroom.png" 
                    alt="AirPods Pro" 
                    className="w-32 h-32 object-contain rounded-2xl shadow-lg animate-product-float"
                  />
                </div>
              </div>
              
              {/* Badge de valor */}
              <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-4 py-2 rounded-full text-lg font-bold shadow-modern animate-value-pulse">
                  R$ 1.899,00
                </div>
              </div>
            </div>

            {/* Título do prêmio */}
            <div className="mt-8">
              <h2 className="text-3xl font-bold text-white mb-2 animate-title-glow">
                AirPods Pro
              </h2>
              <p className="text-lg text-indigo-200 font-medium mb-3">
                2ª Geração - USB-C
              </p>
              
              {/* Estrelas de qualidade */}
              <div className="flex items-center justify-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star 
                    key={i} 
                    className="w-5 h-5 text-yellow-400 fill-current animate-star-elegant" 
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Certificado Compacto */}
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/20 shadow-modern mb-6 animate-certificate-slide">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Award className="w-5 h-5 text-yellow-400" />
              <span className="font-bold text-white text-base">Certificado de Prêmio</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <span className="text-gray-400 text-xs">Ganhador:</span>
                <p className="font-bold text-white text-sm truncate">{user.name}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <span className="text-gray-400 text-xs">Produto:</span>
                <p className="font-bold text-emerald-400 text-sm">AirPods Pro</p>
              </div>
            </div>
          </div>

          {/* Trust Seals */}
          <div className="flex justify-center gap-3 mb-6">
            <div className="flex items-center gap-2 text-sm text-white bg-emerald-500/20 px-3 py-2 rounded-full border border-emerald-400/30 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-medium">Verificado</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-white bg-indigo-500/20 px-3 py-2 rounded-full border border-indigo-400/30 backdrop-blur-sm">
              <CheckCircle className="w-4 h-4 text-indigo-400" />
              <span className="font-medium">Garantido</span>
            </div>
          </div>

          {/* Urgência Elegante */}
          <div className="bg-gradient-to-r from-red-500/15 to-orange-500/15 backdrop-blur-sm rounded-xl p-3 border border-red-400/30 mb-6 animate-urgency-subtle">
            <div className="text-center">
              <p className="text-red-200 font-bold text-base mb-1">
                ⚡ Oferta por Tempo Limitado
              </p>
              <p className="text-red-300 text-sm">
                Resgate em até {formatTime(timeLeft)} para garantir seu prêmio
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Botão de Resgate - Foco Principal */}
      <div className="relative z-10 flex-shrink-0 p-4 bg-gradient-to-t from-slate-900 via-slate-900/95 to-transparent backdrop-blur-xl border-t border-white/10 safe-area-bottom">
        <div className="max-w-sm mx-auto">
          <button
            onClick={handleStartRedemption}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-5 rounded-3xl hover:from-emerald-600 hover:to-teal-700 transition-all duration-300 active:scale-95 shadow-modern text-lg hover-lift relative overflow-hidden border border-white/20"
            style={{ touchAction: 'manipulation' }}
          >
            {/* Efeito de brilho sutil */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            
            <div className="relative flex items-center justify-center gap-3">
              <Package className="w-6 h-6" />
              <span>RESGATAR MEU AIRPODS</span>
              <Trophy className="w-6 h-6" />
            </div>
          </button>

          {/* Garantia de segurança */}
          <div className="mt-3 text-center">
            <div className="inline-flex items-center gap-2 text-sm text-gray-300 bg-white/5 px-4 py-2 rounded-full border border-white/20 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-medium">Resgate 100% Seguro</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};