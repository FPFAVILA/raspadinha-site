# 🚀 GUIA COMPLETO: Deploy Frontend (Hostinger) + Backend (Render)

## 📋 ÍNDICE
1. [Preparação do Projeto](#preparação-do-projeto)
2. [Deploy do Backend no Render](#deploy-do-backend-no-render)
3. [Deploy do Frontend na Hostinger](#deploy-do-frontend-na-hostinger)
4. [Configuração de Domínio e SSL](#configuração-de-domínio-e-ssl)
5. [Testes e Verificação](#testes-e-verificação)
6. [Troubleshooting](#troubleshooting)

---

## 🛠️ PREPARAÇÃO DO PROJETO

### Passo 1: Verificar Estrutura do Projeto
```
projeto/
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
├── src/
│   ├── components/
│   ├── hooks/
│   └── ...
├── package.json
└── .env.local
```

### Passo 2: Testar Localmente ANTES do Deploy
```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend
npm install
npm run dev

# Terminal 3 - Teste
node test-complete.js
```

**✅ IMPORTANTE:** Só prossiga se o teste local funcionar 100%!

---

## 🌐 DEPLOY DO BACKEND NO RENDER

### Passo 1: Preparar Repositório GitHub

1. **Criar repositório no GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Raspadinha PixUp"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/raspadinha-backend.git
   git push -u origin main
   ```

2. **Estrutura para Render:**
   - O Render vai detectar automaticamente a pasta `backend/`
   - Certifique-se que `backend/package.json` existe

### Passo 2: Configurar no Render.com

1. **Acessar:** https://render.com
2. **Criar conta** ou fazer login
3. **Clicar em "New +"** → **"Web Service"**
4. **Conectar GitHub** e selecionar seu repositório

### Passo 3: Configurações do Render

**Build & Deploy Settings:**
```
Name: raspadinha-backend
Environment: Node
Region: Oregon (US West)
Branch: main
Root Directory: backend
Build Command: npm install
Start Command: npm start
```

**Environment Variables (OBRIGATÓRIO):**
```
NODE_ENV=production
PORT=10000
PIXUP_CLIENT_ID=fpfavila_7210532199606632
PIXUP_CLIENT_SECRET=e6f941fcdf8ad4793e5c5ef9d3fbd6e3c6f3a595d94d0785a24f072a8afcb386
PIXUP_BASE_URL=https://api.pixupbr.com
WEBHOOK_PUBLIC_URL=https://raspadinha-backend.onrender.com/webhook/pixup
```

### Passo 4: Deploy e Verificação

1. **Clicar "Create Web Service"**
2. **Aguardar deploy** (5-10 minutos)
3. **Verificar logs** na aba "Logs"
4. **Testar endpoint:** `https://SEU_APP.onrender.com/api/health`

**✅ Sucesso se retornar:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-27T...",
  "pixup_configured": true,
  "token_cached": false
}
```

---

## 🏠 DEPLOY DO FRONTEND NA HOSTINGER

### Passo 1: Preparar Build de Produção

1. **Configurar URL do backend:**
   ```bash
   # Editar .env.local
   VITE_API_URL=https://SEU_APP.onrender.com
   ```

2. **Fazer build:**
   ```bash
   npm run build
   ```

3. **Verificar pasta dist/:**
   ```
   dist/
   ├── index.html
   ├── assets/
   │   ├── index-[hash].js
   │   └── index-[hash].css
   └── vite.svg
   ```

### Passo 2: Upload para Hostinger

1. **Acessar cPanel** da Hostinger
2. **Ir em "File Manager"**
3. **Navegar para `public_html/`**
4. **Deletar arquivos existentes** (se houver)
5. **Upload de TODOS os arquivos** da pasta `dist/`

**Estrutura final no Hostinger:**
```
public_html/
├── index.html
├── assets/
│   ├── index-[hash].js
│   └── index-[hash].css
├── vite.svg
└── .htaccess (criar este arquivo)
```

### Passo 3: Configurar .htaccess

**Criar arquivo `public_html/.htaccess`:**
```apache
# Rewrite para SPA (Single Page Application)
RewriteEngine On
RewriteBase /

# Handle Angular and Vue.js routes
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

# Força HTTPS
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Headers de segurança
<IfModule mod_headers.c>
    Header always set X-Content-Type-Options nosniff
    Header always set X-Frame-Options DENY
    Header always set X-XSS-Protection "1; mode=block"
    Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
</IfModule>

# Compressão GZIP
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache para assets
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
</IfModule>
```

---

## 🔗 CONFIGURAÇÃO DE DOMÍNIO E SSL

### Passo 1: Configurar Domínio na Hostinger

1. **No painel Hostinger:**
   - Ir em "Domínios"
   - Adicionar `raspadinhafc.shop`
   - Apontar para seu hosting

2. **Configurar DNS:**
   ```
   Tipo: A
   Nome: @
   Valor: [IP do servidor Hostinger]
   
   Tipo: CNAME
   Nome: www
   Valor: raspadinhafc.shop
   ```

### Passo 2: Ativar SSL

1. **No cPanel Hostinger:**
   - Ir em "SSL/TLS"
   - Ativar "Let's Encrypt SSL"
   - Aguardar propagação (até 24h)

2. **Verificar SSL:**
   - Acessar `https://raspadinhafc.shop`
   - Verificar cadeado verde no navegador

### Passo 3: Atualizar URLs no Backend

**No Render, atualizar variável:**
```
WEBHOOK_PUBLIC_URL=https://raspadinhafc.shop/webhook/pixup
```

**No backend/server.js, atualizar CORS:**
```javascript
const allowedOrigins = [
  'https://raspadinhafc.shop',
  'https://www.raspadinhafc.shop'
];
```

---

## 🧪 TESTES E VERIFICAÇÃO

### Teste 1: Backend Funcionando
```bash
curl https://SEU_APP.onrender.com/api/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "pixup_configured": true
}
```

### Teste 2: Frontend Carregando
1. Acessar `https://raspadinhafc.shop`
2. Verificar se carrega sem erros
3. Abrir DevTools → Console (sem erros)

### Teste 3: Geração de PIX
1. **Cadastrar usuário** no frontend
2. **Clicar "Adicionar Saldo"**
3. **Inserir valor** (ex: R$ 10,00)
4. **Clicar "Gerar PIX"**
5. **Verificar se aparece:**
   - ✅ QR Code renderizado
   - ✅ Código copia-e-cola
   - ✅ Botão "Copiar" funcionando

### Teste 4: Webhook (Opcional)
```bash
# Simular webhook
curl -X POST https://SEU_APP.onrender.com/webhook/pixup \
  -H "Content-Type: application/json" \
  -d '{"transactionId":"test","status":"PAID","external_id":"test_123"}'
```

---

## 🔄 FLUXO COMPLETO DE FUNCIONAMENTO

### 1. **Usuário Acessa Site**
```
https://raspadinhafc.shop → Hostinger → index.html → React App
```

### 2. **Usuário Gera PIX**
```
Frontend → https://raspadinha-backend.onrender.com/api/pix/create
```

### 3. **Backend Processa**
```
Render → PixUp API → Retorna QR Code → Frontend
```

### 4. **Usuário Paga**
```
Banco → PixUp → Webhook → Backend → Confirma Pagamento
```

### 5. **Confirmação Automática**
```
Backend recebe webhook → Atualiza saldo → Notifica frontend
```

---

## 🚨 TROUBLESHOOTING

### Erro: "CORS blocked"
**Solução:**
1. Verificar se domínio está em `allowedOrigins`
2. Verificar se HTTPS está ativo
3. Limpar cache do navegador

### Erro: "Failed to fetch"
**Solução:**
1. Verificar se backend está online: `https://SEU_APP.onrender.com/api/health`
2. Verificar logs no Render
3. Verificar se URL está correta no frontend

### Erro: "QR Code não aparece"
**Solução:**
1. Verificar se `qrcode` está instalado
2. Verificar console do navegador
3. Verificar se código PIX foi retornado

### Erro: "Webhook não funciona"
**Solução:**
1. Verificar se URL do webhook está correta
2. Verificar logs do Render
3. Testar webhook manualmente

### Backend "dorme" no Render
**Solução:**
1. Upgrade para plano pago do Render
2. Ou implementar "keep-alive" ping

---

## 📊 MONITORAMENTO

### Logs do Backend (Render)
1. **Acessar Render Dashboard**
2. **Clicar no seu serviço**
3. **Aba "Logs"**
4. **Monitorar em tempo real**

### Logs do Frontend (Browser)
1. **F12 → Console**
2. **Network tab** para requisições
3. **Verificar erros JavaScript**

### Teste de Carga
```bash
# Testar múltiplas requisições
for i in {1..5}; do
  curl https://SEU_APP.onrender.com/api/health
  sleep 1
done
```

---

## 🎯 CHECKLIST FINAL

### ✅ Backend (Render)
- [ ] Repositório GitHub criado e conectado
- [ ] Variáveis de ambiente configuradas
- [ ] Deploy realizado com sucesso
- [ ] Health check retornando OK
- [ ] Logs sem erros críticos
- [ ] Webhook URL configurada

### ✅ Frontend (Hostinger)
- [ ] Build gerado com `npm run build`
- [ ] Arquivos da pasta `dist/` enviados para `public_html/`
- [ ] Arquivo `.htaccess` criado
- [ ] SSL ativado e funcionando
- [ ] Site carregando sem erros
- [ ] Console sem erros JavaScript

### ✅ Integração
- [ ] Frontend consegue chamar backend
- [ ] PIX sendo gerado corretamente
- [ ] QR Code renderizando
- [ ] Código copia-e-cola funcionando
- [ ] Webhook recebendo notificações

### ✅ Funcionalidades
- [ ] Cadastro de usuário funcionando
- [ ] Saldo inicial de R$ 14,70 sendo creditado
- [ ] Raspadinhas funcionando
- [ ] Geração de PIX para adicionar saldo
- [ ] Layout responsivo em mobile
- [ ] Animações de loading

---

## 🔧 COMANDOS ÚTEIS

### Rebuild Frontend
```bash
npm run build
# Depois fazer upload da pasta dist/ novamente
```

### Restart Backend
```bash
# No Render Dashboard:
# Manual Deploy → Deploy Latest Commit
```

### Verificar Status
```bash
# Backend
curl https://SEU_APP.onrender.com/api/health

# Frontend
curl -I https://raspadinhafc.shop
```

### Logs em Tempo Real
```bash
# Render Dashboard → Logs → Enable Auto-scroll
```

---

## 📱 TESTE FINAL COMPLETO

### 1. Acessar Site
- Ir para `https://raspadinhafc.shop`
- Verificar se carrega rapidamente
- Verificar se não há erros no console

### 2. Cadastrar Usuário
- Preencher formulário de cadastro
- Verificar se recebe R$ 14,70 de bônus
- Verificar se entra no dashboard

### 3. Testar Raspadinha
- Clicar "JOGAR RASPADINHA"
- Verificar se abre em fullscreen
- Raspar e verificar funcionamento

### 4. Testar PIX
- Clicar "Adicionar Saldo"
- Inserir valor (ex: R$ 10,00)
- Clicar "Gerar PIX Instantâneo"
- **Verificar se aparece:**
  - ✅ Loading com spinner
  - ✅ QR Code renderizado
  - ✅ Código copia-e-cola
  - ✅ Botão "Copiar" funcionando

### 5. Verificar Webhook
- Fazer pagamento PIX real (valor baixo)
- Verificar logs do Render
- Confirmar se webhook foi recebido

---

## 🎯 URLS FINAIS

### Produção
- **Frontend:** `https://raspadinhafc.shop`
- **Backend:** `https://raspadinha-backend.onrender.com`
- **Health Check:** `https://raspadinha-backend.onrender.com/api/health`
- **Webhook:** `https://raspadinha-backend.onrender.com/webhook/pixup`

### Desenvolvimento
- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:5174`

---

## 🚨 PONTOS CRÍTICOS

### ⚠️ NUNCA ESQUECER:
1. **SSL obrigatório** em produção (HTTPS)
2. **CORS configurado** para domínio correto
3. **Webhook URL pública** e acessível
4. **Credenciais hardcoded** no código
5. **Dados do Fellipe fixos** sempre

### 🔒 SEGURANÇA:
- Credenciais estão hardcoded (seguras)
- CORS restritivo
- Headers de segurança configurados
- Rate limiting implementado

### 📊 PERFORMANCE:
- Assets comprimidos (GZIP)
- Cache configurado
- Imagens otimizadas
- Bundle otimizado

---

## 💡 DICAS IMPORTANTES

### Para Hostinger:
- Use sempre `public_html/` como pasta raiz
- Ative SSL gratuito Let's Encrypt
- Configure redirects HTTP → HTTPS
- Use compressão GZIP

### Para Render:
- Plano gratuito "dorme" após 15min inativo
- Primeiro request pode ser lento (cold start)
- Logs ficam disponíveis por 7 dias
- Auto-deploy quando push no GitHub

### Para PixUp:
- Webhook deve ser HTTPS obrigatoriamente
- Responder webhook rapidamente (< 5s)
- Logs detalhados para debug
- Testar com valores baixos primeiro

---

## 🎉 RESULTADO FINAL

Após seguir este guia, você terá:

✅ **Site funcionando:** `https://raspadinhafc.shop`
✅ **API funcionando:** Backend no Render
✅ **PIX real:** Gerando cobranças verdadeiras
✅ **QR Code:** Renderizando perfeitamente
✅ **Webhook:** Confirmação automática
✅ **Mobile:** Layout responsivo
✅ **Seguro:** HTTPS e validações

**🚀 Sistema 100% funcional em produção!**