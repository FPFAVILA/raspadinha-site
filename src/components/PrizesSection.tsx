import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Trophy, Smartphone, Watch, Headphones, DollarSign, Gift } from 'lucide-react';

interface Prize {
  id: string;
  name: string;
  value: string;
  image: string;
  type: 'apple' | 'money';
  icon: React.ReactNode;
  description: string;
}

const prizes: Prize[] = [
  {
    id: 'iphone15',
    name: 'iPhone 15',
    value: 'R$ 7.299',
    image: '/71kZfQA-Y7L._AC_SL1500_.jpg',
    type: 'apple',
    icon: <Smartphone className="w-5 h-5" />,
    description: '128GB - Todas as cores'
  },
  {
    id: 'iphone14',
    name: 'iPhone 14',
    value: 'R$ 5.999',
    image: '/618Bb+QzCmL._AC_SL1500_.jpg',
    type: 'apple',
    icon: <Smartphone className="w-5 h-5" />,
    description: '128GB - Preto/Branco'
  },
  {
    id: 'iphone11',
    name: 'iPhone 11',
    value: 'R$ 2.499',
    image: '/D_NQ_NP_2X_601439-MLU77142158844_062024-F copy copy copy.jpg',
    type: 'apple',
    icon: <Smartphone className="w-5 h-5" />,
    description: '128GB - Várias cores'
  },
  {
    id: 'applewatch',
    name: 'Apple Watch',
    value: 'R$ 2.899',
    image: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=400',
    type: 'apple',
    icon: <Watch className="w-5 h-5" />,
    description: 'Series 9 - 45mm'
  },
  {
    id: 'airpods',
    name: 'AirPods Pro',
    value: 'R$ 1.899',
    image: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&w=400',
    type: 'apple',
    icon: <Headphones className="w-5 h-5" />,
    description: '2ª Geração - USB-C'
  },
  {
    id: 'money500',
    name: 'R$ 500',
    value: 'R$ 500',
    image: 'https://images.pexels.com/photos/259027/pexels-photo-259027.jpeg?auto=compress&cs=tinysrgb&w=400',
    type: 'money',
    icon: <DollarSign className="w-5 h-5" />,
    description: 'Dinheiro via PIX'
  },
  {
    id: 'money200',
    name: 'R$ 200',
    value: 'R$ 200',
    image: 'https://images.pexels.com/photos/259027/pexels-photo-259027.jpeg?auto=compress&cs=tinysrgb&w=400',
    type: 'money',
    icon: <DollarSign className="w-5 h-5" />,
    description: 'Dinheiro via PIX'
  },
  {
    id: 'money100',
    name: 'R$ 100',
    value: 'R$ 100',
    image: 'https://images.pexels.com/photos/259027/pexels-photo-259027.jpeg?auto=compress&cs=tinysrgb&w=400',
    type: 'money',
    icon: <DollarSign className="w-5 h-5" />,
    description: 'Dinheiro via PIX'
  },
  {
    id: 'money50',
    name: 'R$ 50',
    value: 'R$ 50',
    image: 'https://images.pexels.com/photos/259027/pexels-photo-259027.jpeg?auto=compress&cs=tinysrgb&w=400',
    type: 'money',
    icon: <DollarSign className="w-5 h-5" />,
    description: 'Dinheiro via PIX'
  },
  {
    id: 'money20',
    name: 'R$ 20',
    value: 'R$ 20',
    image: 'https://images.pexels.com/photos/259027/pexels-photo-259027.jpeg?auto=compress&cs=tinysrgb&w=400',
    type: 'money',
    icon: <DollarSign className="w-5 h-5" />,
    description: 'Dinheiro via PIX'
  },
  {
    id: 'money10',
    name: 'R$ 10',
    value: 'R$ 10',
    image: 'https://images.pexels.com/photos/259027/pexels-photo-259027.jpeg?auto=compress&cs=tinysrgb&w=400',
    type: 'money',
    icon: <DollarSign className="w-5 h-5" />,
    description: 'Dinheiro via PIX'
  }
];

export const PrizesSection: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  const applePrizes = prizes.filter(p => p.type === 'apple');
  const moneyPrizes = prizes.filter(p => p.type === 'money');

  return (
    <div className="mx-4 mb-4">
      <div className="glass backdrop-blur-2xl rounded-3xl shadow-modern border border-white/20 overflow-hidden">
        {/* Header Clicável */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full p-5 flex items-center justify-between hover:bg-white/5 transition-all duration-300 active:scale-[0.99]"
          style={{ touchAction: 'manipulation' }}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-modern border border-white/20">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h3 className="text-white font-bold text-lg">Prêmios Disponíveis</h3>
              <p className="text-gray-300 text-sm">
                {prizes.length} prêmios incríveis te esperando
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-3 py-1.5 rounded-full text-xs font-bold">
              🔥 ATIVO
            </div>
            {isExpanded ? (
              <ChevronUp className="w-6 h-6 text-white" />
            ) : (
              <ChevronDown className="w-6 h-6 text-white" />
            )}
          </div>
        </button>

        {/* Conteúdo Expansível */}
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${
          isExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="px-5 pb-5">
            <div className="border-t border-white/20 pt-5">
              
              {/* Produtos Apple */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-gray-800 to-black rounded-xl flex items-center justify-center">
                    <span className="text-white text-lg">🍎</span>
                  </div>
                  <h4 className="text-white font-bold text-base">Produtos Apple</h4>
                </div>
                
                <div className="space-y-3 max-h-48 overflow-y-auto scrollbar-thin">
                  {applePrizes.map((prize) => (
                    <div key={prize.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-300">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center shadow-lg overflow-hidden">
                          <img 
                            src={prize.image} 
                            alt={prize.name}
                            className="w-full h-full object-cover rounded-xl"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {prize.icon}
                            <h5 className="text-white font-bold text-sm truncate">{prize.name}</h5>
                          </div>
                          <p className="text-gray-300 text-xs mb-1">{prize.description}</p>
                          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-2 py-1 rounded-full text-xs font-bold inline-block">
                            {prize.value}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prêmios em Dinheiro */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="text-white font-bold text-base">Prêmios em Dinheiro</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto scrollbar-thin">
                  {moneyPrizes.map((prize) => (
                    <div key={prize.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-3 border border-white/10 hover:bg-white/10 transition-all duration-300">
                      <div className="text-center">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-lg">
                          <span className="text-white text-lg">💰</span>
                        </div>
                        <h5 className="text-white font-bold text-sm mb-1">{prize.name}</h5>
                        <p className="text-gray-300 text-xs mb-2">{prize.description}</p>
                        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-2 py-1 rounded-full text-xs font-bold">
                          PIX Instantâneo
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer da Seção */}
              <div className="mt-5 pt-4 border-t border-white/20">
                <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 backdrop-blur-sm rounded-2xl p-3 border border-indigo-400/30">
                  <div className="flex items-center justify-center gap-2">
                    <Gift className="w-4 h-4 text-indigo-300" />
                    <span className="text-indigo-200 text-sm font-medium">
                      Todos os prêmios são reais e verificados
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};