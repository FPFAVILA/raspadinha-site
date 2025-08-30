import React from 'react';
import { Wallet, Plus, TrendingUp, Sparkles, Coins } from 'lucide-react';

interface BalanceDisplayProps {
  balance: number;
  onAddBalance: () => void;
}

export const BalanceDisplay: React.FC<BalanceDisplayProps> = ({ balance, onAddBalance }) => {
  return (
    <div className="mx-4 mb-6">
      <div className="glass backdrop-blur-2xl rounded-3xl shadow-modern p-5 relative overflow-hidden">
        {/* Background Effects Premium */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-modern border border-white/20">
                <Coins className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-lg border border-white">
                <TrendingUp className="w-3 h-3 text-white" />
              </div>
            </div>
            
            <div>
              <p className="text-gray-300 text-sm font-semibold mb-1 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Saldo Disponível
              </p>
              <div className="flex items-baseline gap-3">
                <p className="text-3xl font-bold bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
                  R$ {balance.toFixed(2).replace('.', ',')}
                </p>
                <div className="bg-emerald-500/20 backdrop-blur-sm rounded-2xl px-3 py-1 border border-emerald-400/40 shadow-lg">
                  <span className="text-emerald-300 text-xs font-bold">ATIVO</span>
                </div>
              </div>
            </div>
          </div>
          
          <button
            onClick={onAddBalance}
            className="group bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white px-5 py-4 rounded-2xl flex items-center gap-3 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 transition-all duration-300 active:scale-95 shadow-modern hover-lift relative overflow-hidden border border-white/20"
            style={{ touchAction: 'manipulation' }}
          >
            {/* Efeito de brilho premium */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-active:translate-x-full transition-transform duration-500"></div>
            
            <div className="relative flex items-center gap-2">
              <div className="w-7 h-7 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30">
                <Plus className="w-4 h-4" />
              </div>
              <span className="font-bold">Adicionar</span>
            </div>
          </button>
        </div>
        
        <div className="relative z-10 mt-5 pt-4 border-t border-white/20">
          <div className="flex items-center justify-between text-sm mb-3">
            <div className="flex items-center gap-2 text-gray-300">
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
              <span className="font-medium">Cada raspadinha: R$ 4,90</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300">
              <span className="font-medium">Jogos possíveis:</span>
              <span className="font-bold text-white text-lg">
                {Math.floor(balance / 4.9)}
              </span>
            </div>
          </div>
          
          {/* Barra de progresso premium para próximo jogo */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-300">
              <span className="font-medium">Progresso para próximo jogo</span>
              <span className="font-bold">{Math.min(100, Math.floor((balance % 4.9) / 4.9 * 100))}%</span>
            </div>
            <div className="w-full bg-gray-700/40 rounded-full h-2.5 overflow-hidden shadow-inner border border-gray-600/30">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500 shadow-lg relative overflow-hidden"
                style={{ width: `${Math.min(100, (balance % 4.9) / 4.9 * 100)}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};