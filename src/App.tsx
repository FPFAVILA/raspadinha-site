import React, { useState } from 'react';
import { User } from './types';
import { RegistrationForm } from './components/RegistrationForm';
import { GameDashboard } from './components/GameDashboard';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);

  const handleRegister = (newUser: User) => {
    setUser(newUser);
    setShowWelcome(true);
    
    // Mostrar animação de boas-vindas por 3 segundos
    setTimeout(() => {
      setShowWelcome(false);
    }, 3000);
  };

  if (showWelcome && user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="animate-bounce mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto shadow-modern">
              <span className="text-4xl">🎉</span>
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Bem-vindo, {user.name.split(' ')[0]}!
          </h1>
          
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-4 mb-6">
            <div className="text-indigo-600 font-bold text-lg mb-2">
              🎁 Parabéns! Você ganhou:
            </div>
            <div className="text-2xl font-bold text-indigo-700">
              R$ 14,70 em jogos grátis!
            </div>
            <div className="text-indigo-600 text-sm mt-1">
              (3 raspadinhas gratuitas)
            </div>
          </div>
          
          <div className="space-y-2 text-gray-600">
            <p>✨ Sua conta foi criada com sucesso</p>
            <p>🎮 3 raspadinhas já estão disponíveis</p>
            <p>🍀 Boa sorte e divirta-se!</p>
          </div>
          
          <div className="mt-6">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
            </div>
            <p className="text-sm text-gray-500 mt-2">Carregando seu painel...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <RegistrationForm onRegister={handleRegister} />;
  }

  return <GameDashboard user={user} />;
}

export default App;