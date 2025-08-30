#!/bin/bash

# 🚀 SCRIPT PARA INICIAR PROJETO LOCAL
# Execute: chmod +x start-local.sh && ./start-local.sh

echo "🚀 INICIANDO PROJETO RASPADINHA LOCAL"
echo "===================================="

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado"
    echo "Instale em: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js $(node --version) encontrado"

# Verificar se estamos na pasta correta
if [ ! -f "package.json" ]; then
    echo "❌ Execute este script na pasta raiz do projeto"
    exit 1
fi

# Instalar dependências do frontend
echo ""
echo "📦 Instalando dependências do frontend..."
npm install

# Instalar dependências do backend
echo ""
echo "📦 Instalando dependências do backend..."
cd backend
npm install
cd ..

echo ""
echo "🎯 COMO TESTAR:"
echo ""
echo "1️⃣ BACKEND (Terminal 1):"
echo "   cd backend && npm run dev"
echo ""
echo "2️⃣ FRONTEND (Terminal 2):"
echo "   npm run dev"
echo ""
echo "3️⃣ TESTE AUTOMÁTICO (Terminal 3):"
echo "   node test-local.js"
echo ""
echo "4️⃣ ABRIR NAVEGADOR:"
echo "   http://localhost:5173"
echo ""
echo "✅ Projeto pronto para teste local!"