import React, { useState, useEffect } from 'react';
import { User, ScratchCard } from '../types';
import { useGameState } from '../hooks/useGameState';
import { BalanceDisplay } from './BalanceDisplay';
import { ScratchCard as ScratchCardComponent } from './ScratchCard';
import { AddBalanceModal } from './AddBalanceModal';
import { WinningScreen } from './WinningScreen';
import { SocialProofNotifications } from './SocialProofNotifications';
import { PrizesSection } from './PrizesSection';
import { WithdrawSection } from './WithdrawSection';
import { Trophy, Sparkles, Play, Gift, Star, Crown, Zap, Target } from 'lucide-react';

interface GameDashboardProps {
  user: User;
}

export const GameDashboard: React.FC<GameDashboardProps> = ({ user }) => {
  const { gameState, isNewUser, startNewCard, completeCard, addBalance } = useGameState();
  const [currentCard, setCurrentCard] = useState<ScratchCard | null>(null);
  const [showAddBalance, setShowAddBalance] = useState(false);
  const [showWinningScreen, setShowWinningScreen] = useState(gameState.hasWonAirpods);
  const [showPrizeModal, setShowPrizeModal] = useState(false);
  const [lastPrize, setLastPrize] = useState<{ type: 'money' | 'iphone'; amount?: number } | null>(null);

  // Mostrar aviso se usuário tentou criar nova conta
  useEffect(() => {
    if (!isNewUser && gameState.balance === 0 && gameState.scratchCardsUsed === 0) {
      alert('Você já possui uma conta neste dispositivo. O saldo gratuito é oferecido apenas uma vez por usuário.');
    }
  }, [isNewUser, gameState.balance, gameState.scratchCardsUsed]);

  // Verificar se ganhou iPhone
  useEffect(() => {
    if (gameState.hasWonAirpods) {
      setShowWinningScreen(true);
    }
  }, [gameState.hasWonAirpods]);

  const handleStartGame = () => {
    const card = startNewCard();
    if (card) {
      setCurrentCard(card);
    }
  };

  const handleCardComplete = (card: ScratchCard) => {
    completeCard(card);
    setCurrentCard(null);
    
    if (card.hasWon && card.prizeType !== 'airpods') {
      setLastPrize({
        type: card.prizeType!,
        amount: card.prizeAmount
      });
      setShowPrizeModal(true);
    }
  };

  const handleRedirectToWhatsApp = () => {
    const message = encodeURIComponent(
      `🎉 OLÁ! Acabei de GANHAR um AirPods Pro no site de raspadinhas!\n\n` +
      `👤 Nome: ${user.name}\n` +
      `📧 Email: ${user.email}\n` +
      `📱 Celular: ${user.phone}\n\n` +
      `🏆 PRÊMIO: AirPods Pro (2ª Geração)\n` +
      `💰 Valor: R$ 1.899,00\n\n` +
      `Gostaria de resgatar meu prêmio! Como proceder?`
    );
    
    window.open(`https://wa.me/5511999999999?text=${message}`, '_blank');
    setShowWinningScreen(false);
  };

  if (showWinningScreen) {
    return (
      <WinningScreen 
        user={user} 
        onRedirect={handleRedirectToWhatsApp} 
        onContinue={() => setShowWinningScreen(false)}
      />
    );
  }

  if (currentCard) {
    return <ScratchCardComponent card={currentCard} onComplete={handleCardComplete} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 relative overflow-hidden">
      {/* Background Effects Premium */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-grid-white/[0.02]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-300/20 via-purple-500/10 to-pink-600/20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-purple-400/10 via-transparent to-transparent"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col safe-area-top safe-area-bottom">
        {/* Header Premium */}
        <div className="glass-dark backdrop-blur-xl p-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-modern border border-white/20">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-white font-bold text-xl">
                  Olá, {user.name.split(' ')[0]}! 👋
                </h1>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                  <p className="text-gray-300 text-sm font-medium">
                    {gameState.scratchCardsUsed} raspadinhas jogadas
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-modern border border-emerald-400/30">
                🔥 ATIVO
              </div>
            </div>
          </div>
        </div>

        {/* Balance Display */}
        <BalanceDisplay 
          balance={gameState.balance} 
          onAddBalance={() => setShowAddBalance(true)} 
        />

        {/* Seções Expansíveis */}
        <PrizesSection />
        <WithdrawSection balance={gameState.balance} />

        {/* Main Game Area */}
        <div className="flex-1 px-4 pb-24">
          <div className="max-w-md mx-auto">
            {/* Game Stats Premium */}
            <div className="glass backdrop-blur-2xl rounded-3xl p-6 mb-6 shadow-modern border border-white/20 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-white font-bold text-lg flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-indigo-400" />
                    Suas Estatísticas
                  </h2>
                  <div className="bg-indigo-500/20 backdrop-blur-sm rounded-2xl px-3 py-1 border border-indigo-400/40">
                    <span className="text-indigo-300 text-xs font-bold">PREMIUM</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      <Play className="w-4 h-4 text-indigo-400" />
                      <span className="text-gray-300 text-sm font-medium">Jogadas</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{gameState.scratchCardsUsed}</p>
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      {gameState.hasWonAirpods ? (
                        <Crown className="w-4 h-4 text-yellow-400" />
                      ) : (
                        <Target className="w-4 h-4 text-emerald-400" />
                      )}
                      <span className="text-gray-300 text-sm font-medium">
                        {gameState.hasWonAirpods ? 'Status' : 'Próximo'}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-emerald-400">
                      {gameState.hasWonAirpods ? '👑' : '🎯'}
                    </p>
                  </div>
                </div>
                
                {/* Mostrar badge de vencedor do AirPods */}
                {gameState.hasWonAirpods && (
                  <div className="mt-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-3 border border-yellow-400/30">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Crown className="w-4 h-4 text-yellow-400" />
                        <span className="text-yellow-300 font-bold text-sm">GRANDE VENCEDOR</span>
                        <Crown className="w-4 h-4 text-yellow-400" />
                      </div>
                      <p className="text-yellow-200 text-xs">
                        🏆 Você já ganhou o AirPods Pro! Continue jogando para mais prêmios.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {gameState.balance < 4.9 && (
              <div className="mb-6 bg-gradient-to-r from-red-500/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-4 border border-red-400/30">
                <div className="text-center">
                  <p className="text-red-300 font-bold mb-2">
                    ⚠️ Saldo insuficiente para jogar
                  </p>
                  <p className="text-red-200 text-sm">
                    Adicione pelo menos R$ {(4.9 - gameState.balance).toFixed(2).replace('.', ',')} para continuar
                  </p>
                  {gameState.balance === 0 && (
                    <p className="text-red-200 text-xs mt-2">
                      💡 O saldo gratuito é oferecido apenas uma vez por usuário
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Botão Fixo na Parte Inferior */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-900 via-slate-900/95 to-transparent backdrop-blur-xl border-t border-white/10 safe-area-bottom z-20">
          <div className="max-w-md mx-auto">
            <button
              onClick={handleStartGame}
              disabled={gameState.balance < 4.9}
              className={`w-full py-5 rounded-3xl font-bold text-xl transition-all duration-300 shadow-modern hover-lift relative overflow-hidden border-2 ${
                gameState.balance >= 4.9
                  ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 active:scale-95 border-white/20'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed border-gray-600'
              }`}
              style={{ touchAction: 'manipulation' }}
            >
              {/* Efeito de brilho premium */}
              {gameState.balance >= 4.9 && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-active:translate-x-full transition-transform duration-700"></div>
              )}
              
              <div className="relative flex items-center justify-center gap-3">
                {gameState.balance >= 4.9 ? (
                  <>
                    <Zap className="w-7 h-7 animate-pulse" />
                    <span>🎯 JOGAR RASPADINHA</span>
                    <Sparkles className="w-7 h-7 animate-bounce" />
                  </>
                ) : (
                  <>
                    <span>💰 Saldo Insuficiente</span>
                  </>
                )}
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddBalanceModal
        isOpen={showAddBalance}
        onClose={() => setShowAddBalance(false)}
        onAddBalance={addBalance}
      />

      {/* Prize Modal */}
      {showPrizeModal && lastPrize && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/50 to-teal-500/50"></div>
              <div className="relative">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-3 animate-bounce">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">🎉 PARABÉNS! 🎉</h2>
                <p className="text-white/90 text-lg">Você ganhou!</p>
              </div>
            </div>
            
            <div className="p-6 text-center">
              {lastPrize.type === 'money' ? (
                <>
                  <div className="text-6xl mb-4">💰</div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    R$ {lastPrize.amount?.toFixed(2).replace('.', ',')}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    O valor foi adicionado ao seu saldo automaticamente!
                  </p>
                </>
              ) : (
                <>
                  <div className="text-6xl mb-4">🎧</div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">AirPods Pro</h3>
                  <p className="text-gray-600 mb-4">
                    Parabéns! Você ganhou o prêmio máximo!
                  </p>
                </>
              )}
              
              <button
                onClick={() => setShowPrizeModal(false)}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 rounded-2xl hover:from-emerald-600 hover:to-teal-700 transition-all active:scale-95 shadow-modern"
                style={{ touchAction: 'manipulation' }}
              >
                ✨ Continuar Jogando
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Social Proof */}
      <SocialProofNotifications />
    </div>
  );
};