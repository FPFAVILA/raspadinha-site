# 💻 COMANDOS SIMPLES - COPIE E COLE

## 🚀 COMANDOS PARA COPIAR E COLAR

### 📝 PASSO 1: PREPARAR PROJETO

```bash
# 1. Instalar dependências do site
npm install

# 2. Entrar na pasta backend
cd backend

# 3. Instalar dependências do backend
npm install

# 4. Voltar para pasta principal
cd ..
```

### 📝 PASSO 2: TESTAR LOCALMENTE

**Abrir 3 terminais e executar um comando em cada:**

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

**Terminal 3 - Teste:**
```bash
node test-local.js
```

### 📝 PASSO 3: SUBIR PARA GITHUB

```bash
# 1. Inicializar git
git init

# 2. Adicionar todos os arquivos
git add .

# 3. Fazer primeiro commit
git commit -m "Site de raspadinha completo"

# 4. Conectar com GitHub (SUBSTITUA SEU_USUARIO)
git remote add origin https://github.com/SEU_USUARIO/raspadinha-site.git

# 5. Enviar código
git branch -M main
git push -u origin main
```

### 📝 PASSO 4: PREPARAR PARA HOSTINGER

```bash
# 1. Criar arquivo de configuração (SUBSTITUA SUA_URL_DO_RENDER)
echo "VITE_API_URL=https://SUA_URL_DO_RENDER.onrender.com" > .env.local

# 2. Gerar versão final do site
npm run build
```

### 📝 PASSO 5: VERIFICAR SE FUNCIONOU

```bash
# Testar backend (SUBSTITUA SUA_URL)
curl https://SUA_URL_DO_RENDER.onrender.com/api/health

# Deve retornar: {"status":"ok","pixup_configured":true}
```

---

## 🔧 CONFIGURAÇÕES PARA COPIAR

### 🌐 Configurações do Render:
```
Name: raspadinha-backend
Environment: Node
Region: Oregon (US West)
Branch: main
Root Directory: backend
Build Command: npm install
Start Command: npm start
```

### 🔐 Variáveis de Ambiente (Render):
```
NODE_ENV=production
PORT=10000
PIXUP_CLIENT_ID=fpfavila_7210532199606632
PIXUP_CLIENT_SECRET=e6f941fcdf8ad4793e5c5ef9d3fbd6e3c6f3a595d94d0785a24f072a8afcb386
PIXUP_BASE_URL=https://api.pixupbr.com
WEBHOOK_PUBLIC_URL=https://SUA_URL_DO_RENDER.onrender.com/webhook/pixup
ALLOWED_ORIGIN=https://seudominio.shop
```

### 📄 Arquivo .htaccess (Hostinger):
```apache
RewriteEngine On
RewriteBase /

RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

<IfModule mod_headers.c>
    Header always set X-Content-Type-Options nosniff
    Header always set X-Frame-Options DENY
    Header always set X-XSS-Protection "1; mode=block"
</IfModule>
```

---

## 🎯 URLS IMPORTANTES

### 🔗 Sites para acessar:
- **GitHub**: https://github.com
- **Render**: https://render.com
- **Hostinger**: https://hpanel.hostinger.com.br

### 🧪 Para testar:
- **Local Frontend**: http://localhost:5173
- **Local Backend**: http://localhost:5174/api/health
- **Produção**: https://seudominio.shop

---

## 📱 CHECKLIST RÁPIDO

### ✅ Preparação (5 min):
- [ ] `npm install` executado
- [ ] `cd backend && npm install` executado
- [ ] Teste local funcionando

### ✅ GitHub (10 min):
- [ ] Conta criada
- [ ] Repositório criado
- [ ] Código enviado

### ✅ Render (15 min):
- [ ] Conta criada
- [ ] Serviço configurado
- [ ] Deploy realizado
- [ ] URL copiada

### ✅ Hostinger (20 min):
- [ ] Conta criada e paga
- [ ] .env.local criado
- [ ] Build gerado
- [ ] Arquivos enviados
- [ ] .htaccess criado
- [ ] SSL ativado

### ✅ Teste final (5 min):
- [ ] Site carrega
- [ ] PIX é gerado
- [ ] Tudo funcionando

**⏱️ Total: ~1 hora**

---

## 🆘 COMANDOS DE EMERGÊNCIA

### Se algo der errado:

```bash
# Limpar tudo e recomeçar
rm -rf node_modules
rm -rf backend/node_modules
npm install
cd backend && npm install && cd ..

# Gerar build novamente
npm run build

# Testar novamente
node test-local.js
```

### Se site não carregar:

```bash
# Verificar se build foi gerado
ls -la dist/

# Deve mostrar:
# - index.html
# - assets/
# - vite.svg
```

**🎯 Com estes comandos, você consegue resolver 99% dos problemas!**