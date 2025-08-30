# 🚀 GUIA COMPLETO: Deploy Frontend (Hostinger) + Backend (Render)

## 📋 ÍNDICE
1. [Preparação Inicial](#1-preparação-inicial)
2. [Deploy do Backend no Render](#2-deploy-do-backend-no-render)
3. [Deploy do Frontend na Hostinger](#3-deploy-do-frontend-na-hostinger)
4. [Configuração de Domínio](#4-configuração-de-domínio)
5. [Testes Finais](#5-testes-finais)
6. [Troubleshooting](#6-troubleshooting)

---

## 1. PREPARAÇÃO INICIAL

### 1.1 Verificar se tudo funciona localmente

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm run dev

# Terminal 3 - Teste
node test-local.js
```

**✅ SÓ CONTINUE SE TUDO FUNCIONAR LOCALMENTE!**

### 1.2 Criar conta no GitHub (se não tiver)

1. Acesse: https://github.com
2. Clique "Sign up"
3. Crie sua conta
4. Confirme email

### 1.3 Criar repositório no GitHub

1. **No GitHub, clique "New repository"**
2. **Nome:** `raspadinha-pixup`
3. **Descrição:** `Site de raspadinha com integração PixUp`
4. **Público ou Privado:** Sua escolha
5. **Clicar "Create repository"**

### 1.4 Subir código para GitHub

```bash
# Na pasta raiz do projeto
git init
git add .
git commit -m "Initial commit - Raspadinha PixUp completa"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/raspadinha-pixup.git
git push -u origin main
```

**Substitua `SEU_USUARIO` pelo seu username do GitHub!**

---

## 2. DEPLOY DO BACKEND NO RENDER

### 2.1 Criar conta no Render

1. **Acesse:** https://render.com
2. **Clique "Get Started"**
3. **Conecte com GitHub** (recomendado)
4. **Autorize o Render** a acessar seus repositórios

### 2.2 Criar Web Service

1. **No dashboard do Render, clique "New +"**
2. **Selecione "Web Service"**
3. **Conecte seu repositório** `raspadinha-pixup`
4. **Clique "Connect"**

### 2.3 Configurações do Render

**Preencha EXATAMENTE assim:**

```
Name: raspadinha-backend
Environment: Node
Region: Oregon (US West) 
Branch: main
Root Directory: backend
Build Command: npm install
Start Command: npm start
```

### 2.4 Variáveis de Ambiente (CRÍTICO!)

**Na seção "Environment Variables", adicione:**

```
NODE_ENV=production
PORT=10000
PIXUP_CLIENT_ID=fpfavila_7210532199606632
PIXUP_CLIENT_SECRET=e6f941fcdf8ad4793e5c5ef9d3fbd6e3c6f3a595d94d0785a24f072a8afcb386
PIXUP_BASE_URL=https://api.pixupbr.com
```

**⚠️ IMPORTANTE:** Deixe `WEBHOOK_PUBLIC_URL` em branco por enquanto!

### 2.5 Fazer Deploy

1. **Clique "Create Web Service"**
2. **Aguarde 5-10 minutos** (primeira vez demora)
3. **Acompanhe os logs** na aba "Logs"

### 2.6 Verificar se funcionou

**Quando deploy terminar, você verá uma URL como:**
```
https://raspadinha-backend-xxxx.onrender.com
```

**Teste se funciona:**
```bash
curl https://SUA_URL_DO_RENDER.onrender.com/api/health
```

**✅ Deve retornar:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-27T...",
  "pixup_configured": true,
  "token_cached": false
}
```

### 2.7 Configurar Webhook URL

1. **Copie sua URL do Render** (ex: `https://raspadinha-backend-xxxx.onrender.com`)
2. **No Render, vá em "Environment"**
3. **Adicione nova variável:**
   ```
   WEBHOOK_PUBLIC_URL=https://SUA_URL_DO_RENDER.onrender.com/webhook/pixup
   ```
4. **Clique "Save Changes"**
5. **Aguarde redeploy automático**

---

## 3. DEPLOY DO FRONTEND NA HOSTINGER

### 3.1 Preparar build de produção

**Primeiro, configure a URL do backend:**

```bash
# Criar arquivo .env.local na raiz do projeto
echo "VITE_API_URL=https://SUA_URL_DO_RENDER.onrender.com" > .env.local
```

**Substitua `SUA_URL_DO_RENDER.onrender.com` pela URL real do Render!**

### 3.2 Gerar build

```bash
npm run build
```

**Verificar se criou pasta `dist/`:**
```bash
ls -la dist/
# Deve mostrar:
# - index.html
# - assets/
# - vite.svg
```

### 3.3 Acessar Hostinger

1. **Login na Hostinger:** https://hpanel.hostinger.com
2. **Selecionar seu plano de hospedagem**
3. **Clicar "Gerenciar"**

### 3.4 Acessar File Manager

1. **No painel, clicar "File Manager"**
2. **Navegar para pasta `public_html/`**
3. **DELETAR TODOS os arquivos existentes** (se houver)

### 3.5 Upload dos arquivos

1. **Clicar "Upload Files"**
2. **Selecionar TODOS os arquivos** da pasta `dist/`
3. **Fazer upload**
4. **Aguardar conclusão**

**Estrutura final deve ficar:**
```
public_html/
├── index.html
├── assets/
│   ├── index-[hash].js
│   └── index-[hash].css
└── vite.svg
```

### 3.6 Criar arquivo .htaccess

**No File Manager, criar arquivo `.htaccess` em `public_html/`:**

```apache
# Rewrite para SPA (Single Page Application)
RewriteEngine On
RewriteBase /

# Handle React routes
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

## 4. CONFIGURAÇÃO DE DOMÍNIO

### 4.1 Configurar domínio na Hostinger

1. **No painel Hostinger, ir em "Domínios"**
2. **Clicar no seu domínio** (ex: `raspadinhafc.shop`)
3. **Ir em "DNS Zone"**

### 4.2 Configurar DNS

**Adicionar/editar registros:**

```
Tipo: A
Nome: @
Valor: [IP do servidor Hostinger - fornecido pela Hostinger]
TTL: 14400

Tipo: CNAME  
Nome: www
Valor: raspadinhafc.shop
TTL: 14400
```

### 4.3 Ativar SSL

1. **No painel Hostinger, ir em "SSL"**
2. **Ativar "Let's Encrypt SSL"**
3. **Aguardar até 24h** para propagação

### 4.4 Atualizar CORS no backend

**No Render, adicionar variável de ambiente:**

```
ALLOWED_ORIGIN=https://raspadinhafc.shop
```

**Ou editar múltiplos domínios no código:**

1. **No Render, ir em "Environment"**
2. **Adicionar:**
   ```
   ALLOWED_ORIGINS=https://raspadinhafc.shop,https://www.raspadinhafc.shop
   ```

---

## 5. TESTES FINAIS

### 5.1 Testar Backend

```bash
curl https://SUA_URL_DO_RENDER.onrender.com/api/health
```

**✅ Deve retornar:**
```json
{
  "status": "ok",
  "pixup_configured": true
}
```

### 5.2 Testar Frontend

1. **Acessar:** `https://raspadinhafc.shop`
2. **Verificar se carrega** sem erros
3. **Abrir DevTools (F12)** → Console
4. **Verificar se não há erros** JavaScript

### 5.3 Testar Integração Completa

1. **Cadastrar usuário**
2. **Clicar "Adicionar Saldo"**
3. **Inserir R$ 10,00**
4. **Clicar "Gerar PIX"**
5. **Verificar se:**
   - ✅ QR Code aparece
   - ✅ Código copia-e-cola funciona
   - ✅ Não há erros no console

### 5.4 Testar Fluxo de Resgate

1. **Jogar até ganhar AirPods** (6ª raspadinha)
2. **Clicar "RESGATAR MEU AIRPODS"**
3. **Preencher endereço**
4. **Escolher frete**
5. **Verificar se PIX é gerado**

---

## 6. TROUBLESHOOTING

### ❌ Backend não funciona

**Verificar logs no Render:**
1. Dashboard Render → Seu serviço → "Logs"
2. Procurar por erros
3. Verificar se todas as variáveis estão configuradas

### ❌ Frontend não carrega

**Verificar:**
1. Se arquivos foram enviados corretamente
2. Se `.htaccess` foi criado
3. Se SSL está ativo
4. Console do navegador (F12)

### ❌ CORS Error

**Solução:**
1. Verificar se `ALLOWED_ORIGIN` está correto no Render
2. Verificar se domínio está com HTTPS
3. Limpar cache do navegador

### ❌ PIX não é gerado

**Verificar:**
1. Se backend está online
2. Se URL do backend está correta no frontend
3. Logs do Render para erros da PixUp

---

## 📋 CHECKLIST COMPLETO

### ✅ Preparação:
- [ ] Projeto funciona 100% localmente
- [ ] Conta GitHub criada
- [ ] Repositório criado e código enviado
- [ ] Conta Render criada
- [ ] Conta Hostinger ativa

### ✅ Backend (Render):
- [ ] Web Service criado
- [ ] Configurações corretas (Node, pasta backend, etc.)
- [ ] Variáveis de ambiente configuradas
- [ ] Deploy realizado com sucesso
- [ ] Health check retorna OK
- [ ] Webhook URL configurada

### ✅ Frontend (Hostinger):
- [ ] Arquivo `.env.local` criado com URL do backend
- [ ] Build gerado (`npm run build`)
- [ ] Arquivos da pasta `dist/` enviados para `public_html/`
- [ ] Arquivo `.htaccess` criado
- [ ] SSL ativado
- [ ] Site carrega sem erros

### ✅ Domínio:
- [ ] DNS configurado (A e CNAME)
- [ ] SSL ativo (cadeado verde)
- [ ] CORS configurado no backend
- [ ] Redirecionamento HTTP → HTTPS funcionando

### ✅ Testes:
- [ ] Backend responde: `curl https://backend.onrender.com/api/health`
- [ ] Frontend carrega: `https://raspadinhafc.shop`
- [ ] Cadastro funciona
- [ ] PIX é gerado corretamente
- [ ] QR Code aparece
- [ ] Console sem erros

---

## 🎯 URLS FINAIS

### Produção:
- **Frontend:** `https://raspadinhafc.shop`
- **Backend:** `https://raspadinha-backend-xxxx.onrender.com`
- **Health Check:** `https://raspadinha-backend-xxxx.onrender.com/api/health`
- **Webhook:** `https://raspadinha-backend-xxxx.onrender.com/webhook/pixup`

### Desenvolvimento:
- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:5174`

---

## 🚨 PONTOS CRÍTICOS

### ⚠️ NUNCA ESQUECER:
1. **SSL obrigatório** em produção (HTTPS)
2. **CORS configurado** para domínio correto
3. **Webhook URL pública** e acessível
4. **Variáveis de ambiente** todas configuradas
5. **Build do frontend** sempre atualizado

### 🔒 SEGURANÇA:
- Credenciais PixUp hardcoded (seguras)
- CORS restritivo para domínio específico
- Headers de segurança configurados
- HTTPS obrigatório

### 📊 PERFORMANCE:
- Assets comprimidos (GZIP)
- Cache configurado para 1 ano
- Imagens otimizadas
- Bundle minificado

---

## 💡 DICAS IMPORTANTES

### Para Hostinger:
- **Sempre usar `public_html/`** como pasta raiz
- **Ativar SSL gratuito** Let's Encrypt
- **Configurar redirects** HTTP → HTTPS
- **Usar compressão GZIP**
- **Cache de assets** para performance

### Para Render:
- **Plano gratuito "dorme"** após 15min inativo
- **Primeiro request** pode ser lento (cold start)
- **Logs disponíveis** por 7 dias
- **Auto-deploy** quando push no GitHub
- **Variáveis de ambiente** são críticas

### Para PixUp:
- **Webhook deve ser HTTPS** obrigatoriamente
- **Responder webhook rapidamente** (< 5s)
- **Logs detalhados** para debug
- **Testar com valores baixos** primeiro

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
Backend recebe webhook → Logs confirmação → Sistema atualizado
```

---

## 📞 COMANDOS ÚTEIS

### Rebuild Frontend:
```bash
# Gerar novo build
npm run build

# Fazer upload da pasta dist/ novamente na Hostinger
```

### Restart Backend:
```bash
# No Render Dashboard:
# Manual Deploy → Deploy Latest Commit
```

### Verificar Status:
```bash
# Backend
curl https://SUA_URL.onrender.com/api/health

# Frontend
curl -I https://raspadinhafc.shop
```

### Logs em Tempo Real:
```bash
# Render Dashboard → Logs → Enable Auto-scroll
```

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
✅ **Profissional:** Pronto para usuários reais

**🚀 Sistema 100% funcional em produção!**

---

## 📱 TESTE FINAL COMPLETO

### Checklist de Teste em Produção:

1. **Acessar `https://raspadinhafc.shop`**
   - [ ] Site carrega rapidamente
   - [ ] Não há erros no console (F12)
   - [ ] Layout está perfeito

2. **Cadastrar usuário**
   - [ ] Formulário funciona
   - [ ] Recebe R$ 14,70 de bônus
   - [ ] Entra no dashboard

3. **Testar raspadinha**
   - [ ] Abre em fullscreen
   - [ ] Consegue raspar
   - [ ] Volta para dashboard

4. **Testar PIX**
   - [ ] Modal abre sem tela branca
   - [ ] Consegue inserir valor
   - [ ] PIX é gerado
   - [ ] QR Code aparece
   - [ ] Código copia-e-cola funciona

5. **Testar resgate de prêmio**
   - [ ] Jogar até 6ª raspadinha
   - [ ] Ganhar AirPods
   - [ ] Fluxo de resgate funciona
   - [ ] Endereço pode ser preenchido
   - [ ] Frete é calculado
   - [ ] PIX do frete é gerado

**🎯 Se todos os itens estão ✅, o sistema está 100% funcional!**