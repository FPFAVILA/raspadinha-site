# 🧪 GUIA COMPLETO: Como Testar o Projeto Localmente

## 📋 PASSO A PASSO PARA TESTAR

### 1️⃣ **PREPARAR O AMBIENTE**

#### Verificar se Node.js está instalado:
```bash
node --version
npm --version
```
*Deve mostrar versões (ex: v18.x.x)*

#### Verificar estrutura do projeto:
```bash
ls -la
# Deve mostrar:
# - backend/
# - src/
# - package.json
# - index.html
```

---

### 2️⃣ **INSTALAR DEPENDÊNCIAS**

#### Frontend (pasta raiz):
```bash
# Instalar dependências do frontend
npm install

# Verificar se instalou corretamente
npm list axios qrcode lucide-react
```

#### Backend:
```bash
# Entrar na pasta backend
cd backend

# Instalar dependências do backend
npm install

# Verificar se instalou corretamente
npm list express axios cors dotenv

# Voltar para pasta raiz
cd ..
```

---

### 3️⃣ **INICIAR O BACKEND**

```bash
# Abrir PRIMEIRO terminal
cd backend
npm run dev
```

**✅ Sucesso se aparecer:**
```
🚀 Servidor PixUp rodando em http://localhost:5174
📡 Webhook configurado para: https://raspadinhafc.shop/webhook/pixup
🔐 Client ID: fpfavila_7210532199606632
✅ Pronto para receber requisições!
```

**❌ Se der erro:**
- Verificar se porta 5174 está livre
- Verificar se dependências foram instaladas
- Verificar arquivo `backend/server.js`

---

### 4️⃣ **TESTAR O BACKEND**

```bash
# Abrir SEGUNDO terminal (deixar o primeiro rodando)
# Testar se backend está funcionando
curl http://localhost:5174/api/health
```

**✅ Resposta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-27T...",
  "pixup_configured": true,
  "token_cached": false
}
```

**❌ Se não funcionar:**
- Verificar se backend está rodando (terminal 1)
- Verificar se não há erros no console do backend

---

### 5️⃣ **INICIAR O FRONTEND**

```bash
# Abrir TERCEIRO terminal (deixar os outros rodando)
npm run dev
```

**✅ Sucesso se aparecer:**
```
  VITE v5.4.2  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**❌ Se der erro:**
- Verificar se dependências foram instaladas (`npm install`)
- Verificar se porta 5173 está livre
- Verificar erros no console

---

### 6️⃣ **TESTAR NO NAVEGADOR**

#### Abrir o site:
```
http://localhost:5173
```

#### Verificar se carrega:
- ✅ Página de cadastro aparece
- ✅ Não há erros no console (F12)
- ✅ Layout está bonito e responsivo

---

### 7️⃣ **TESTAR FLUXO COMPLETO**

#### Passo 1: Cadastrar usuário
1. **Preencher formulário:**
   - Nome: "João Silva"
   - Email: "joao@teste.com"
   - Celular: "(11) 99999-9999"

2. **Clicar "GANHAR R$ 14,70 GRÁTIS"**

3. **Verificar se:**
   - ✅ Mostra animação de boas-vindas
   - ✅ Entra no dashboard
   - ✅ Saldo mostra R$ 14,70

#### Passo 2: Testar raspadinha
1. **Clicar "JOGAR RASPADINHA"**
2. **Verificar se:**
   - ✅ Abre em fullscreen
   - ✅ Consegue raspar tocando/clicando
   - ✅ Símbolos aparecem
   - ✅ Volta para dashboard

#### Passo 3: Testar PIX (PRINCIPAL)
1. **Clicar "Adicionar Saldo"**
2. **Verificar se:**
   - ✅ Modal abre sem tela branca
   - ✅ Consegue digitar valor
   - ✅ Valores sugeridos funcionam

3. **Inserir valor:** R$ 10,00
4. **Clicar "Gerar PIX Instantâneo"**
5. **Verificar se:**
   - ✅ Mostra loading "Gerando PIX..."
   - ✅ QR Code aparece
   - ✅ Código copia-e-cola aparece
   - ✅ Botão "Copiar" funciona

---

### 8️⃣ **TESTAR COMUNICAÇÃO BACKEND**

#### Teste manual da API:
```bash
# Abrir QUARTO terminal
# Testar criação de PIX diretamente
curl -X POST http://localhost:5174/api/pix/create \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 10.50,
    "payerQuestion": "Teste local",
    "payer": {
      "name": "Teste Local",
      "document": "12345678901",
      "email": "teste@local.com"
    }
  }'
```

**✅ Resposta esperada:**
```json
{
  "success": true,
  "transactionId": "...",
  "status": "PENDING",
  "amount": 10.5,
  "qrcode": "00020126580014br.gov.bcb.pix...",
  "external_id": "pix_...",
  "created_at": "2025-01-27T...",
  "expires_at": "2025-01-27T...",
  "payer": {
    "name": "Fellipe Alves",
    "document": "03930975106",
    "email": "fpgtav@gmail.com"
  }
}
```

**🔍 Observar:**
- ✅ `success: true`
- ✅ `qrcode` com código longo
- ✅ `payer` sempre com dados do Fellipe (hardcoded)

---

### 9️⃣ **TESTAR WEBHOOK**

```bash
# Simular webhook do PixUp
curl -X POST http://localhost:5174/webhook/pixup \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "test_123",
    "status": "PAID",
    "external_id": "test_external",
    "amount": 10.50
  }'
```

**✅ Verificar logs do backend:**
```
📨 [WEBHOOK] PixUp payload recebido: {
  "transactionId": "test_123",
  "status": "PAID",
  "external_id": "test_external",
  "amount": 10.5
}
💰 [WEBHOOK] Pagamento confirmado: test_123 (test_external)
```

---

### 🔟 **TESTE COMPLETO AUTOMATIZADO**

```bash
# Rodar teste automatizado
node test-complete.js
```

**✅ Saída esperada:**
```
🧪 TESTE COMPLETO DA INTEGRAÇÃO PIXUP

==================================================

1️⃣ Testando conexão com backend...
✅ Backend conectado: { status: 'ok', ... }

2️⃣ Testando criação de PIX...
📤 Enviando requisição: {
  "amount": 9.49,
  "external_id": "test_1706...",
  "payerQuestion": "Teste de integração - Raspadinha"
}

✅ PIX CRIADO COM SUCESSO!
📥 Resposta recebida:
   Transaction ID: ...
   Status: PENDING
   Valor: R$ 9.49
   QR Code: ✅ Gerado
   External ID: test_...

🎉 TESTE COMPLETO FINALIZADO!
==================================================
✅ API PixUp funcionando perfeitamente
✅ QR Code sendo gerado corretamente
✅ Backend respondendo adequadamente
✅ Pronto para deploy em produção
```

---

## 🚨 TROUBLESHOOTING

### ❌ Backend não inicia
```bash
# Verificar se porta está ocupada
lsof -i :5174

# Se estiver ocupada, matar processo
kill -9 PID_DO_PROCESSO

# Ou usar porta diferente
PORT=5175 npm run dev
```

### ❌ Frontend não conecta com backend
1. **Verificar URL no console:**
   - F12 → Console
   - Procurar por "🌐 URL da API: http://localhost:5174"

2. **Verificar CORS:**
   - Logs do backend devem mostrar requisições
   - Se aparecer erro CORS, verificar `allowedOrigins`

### ❌ PIX não é gerado
1. **Verificar logs do backend** (terminal 1)
2. **Verificar console do frontend** (F12)
3. **Testar API diretamente** com curl

### ❌ QR Code não aparece
1. **Verificar se `qrcode` está instalado:**
   ```bash
   npm list qrcode
   ```

2. **Verificar console do navegador:**
   - F12 → Console
   - Procurar erros relacionados a QR Code

### ❌ Tela branca
1. **Verificar console do navegador** (F12)
2. **Verificar se todos os imports estão corretos**
3. **Verificar se não há erros de sintaxe**

---

## 📊 MONITORAMENTO DURANTE TESTES

### Terminal 1 (Backend):
```
🚀 Servidor PixUp rodando em http://localhost:5174
📨 Recebida requisição PIX: { origin: 'http://localhost:5173', ... }
📤 Enviando para PixUp: { amount: 10.5, ... }
📥 Resposta PixUp: { transactionId: '...', qrcode: '...' }
✅ PIX criado: pix_... - R$ 10.5
```

### Terminal 2 (Frontend):
```
  VITE v5.4.2  ready in 1234 ms
  ➜  Local:   http://localhost:5173/
```

### Console do Navegador (F12):
```
🔄 Iniciando criação de PIX...
🌐 URL da API: http://localhost:5174
📤 Enviando requisição PIX: { amount: 10, ... }
✅ Resposta recebida: { success: true, qrcode: '...', ... }
```

---

## ✅ CHECKLIST DE TESTE LOCAL

### Preparação:
- [ ] Node.js instalado
- [ ] Dependências frontend instaladas (`npm install`)
- [ ] Dependências backend instaladas (`cd backend && npm install`)

### Backend:
- [ ] Backend iniciado (`cd backend && npm run dev`)
- [ ] Health check funcionando (`curl http://localhost:5174/api/health`)
- [ ] Logs aparecendo sem erros
- [ ] Porta 5174 livre

### Frontend:
- [ ] Frontend iniciado (`npm run dev`)
- [ ] Site abre em `http://localhost:5173`
- [ ] Console sem erros (F12)
- [ ] Layout carregando corretamente

### Funcionalidades:
- [ ] Cadastro de usuário funciona
- [ ] Dashboard carrega com R$ 14,70
- [ ] Modal "Adicionar Saldo" abre
- [ ] Geração de PIX funciona
- [ ] QR Code aparece
- [ ] Código copia-e-cola funciona
- [ ] Botão "Copiar" funciona

### API:
- [ ] Teste automatizado passa (`node test-complete.js`)
- [ ] Curl manual funciona
- [ ] Webhook responde (`curl webhook`)
- [ ] Dados do Fellipe sempre usados

---

## 🎯 COMANDOS RÁPIDOS

### Iniciar tudo:
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2  
npm run dev

# Terminal 3
node test-complete.js
```

### Verificar status:
```bash
# Backend funcionando?
curl http://localhost:5174/api/health

# Frontend funcionando?
curl http://localhost:5173
```

### Limpar e reiniciar:
```bash
# Parar tudo (Ctrl+C nos terminais)
# Limpar cache
npm run build
# Reiniciar
```

---

**🚀 Após todos os testes passarem, o projeto estará pronto para deploy em produção!**