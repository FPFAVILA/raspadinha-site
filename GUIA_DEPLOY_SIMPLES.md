# 🚀 GUIA SUPER SIMPLES: Como Colocar Seu Site no Ar

## 📖 INTRODUÇÃO
Este guia vai te ensinar a colocar seu site de raspadinha funcionando na internet, passo a passo, de forma bem simples. Vamos usar dois serviços:
- **Hostinger**: Para mostrar o site (frontend)
- **Render**: Para processar os pagamentos (backend)

---

## 🎯 ANTES DE COMEÇAR

### ✅ O que você precisa ter:
1. **Computador** com internet
2. **Email** válido
3. **Cartão de crédito** (para Hostinger - cerca de R$ 10/mês)
4. **30 minutos** de tempo livre

### ✅ O que vamos fazer:
1. Testar se tudo funciona no seu computador
2. Colocar o "cérebro" (backend) no Render
3. Colocar o "site" (frontend) na Hostinger
4. Conectar tudo para funcionar

---

## 📝 PASSO 1: TESTAR NO SEU COMPUTADOR

### 1.1 Abrir o terminal/prompt
- **Windows**: Apertar `Windows + R`, digitar `cmd`, apertar Enter
- **Mac**: Apertar `Cmd + Espaço`, digitar `terminal`, apertar Enter

### 1.2 Ir para a pasta do projeto
```bash
# Digitar isso no terminal (substitua CAMINHO pela pasta onde está o projeto):
cd CAMINHO/DO/SEU/PROJETO
```

### 1.3 Instalar as "peças" do projeto
```bash
# Instalar peças do site
npm install

# Entrar na pasta do backend
cd backend

# Instalar peças do backend
npm install

# Voltar para pasta principal
cd ..
```

### 1.4 Testar se funciona
```bash
# Abrir 3 janelas do terminal e digitar em cada uma:

# Terminal 1 - Ligar o "cérebro"
cd backend
npm run dev

# Terminal 2 - Ligar o "site"
npm run dev

# Terminal 3 - Testar se tudo funciona
node test-local.js
```

### 1.5 Verificar no navegador
1. **Abrir navegador** (Chrome, Firefox, etc.)
2. **Ir para**: `http://localhost:5173`
3. **Cadastrar um usuário** de teste
4. **Clicar "Adicionar Saldo"**
5. **Inserir R$ 10,00**
6. **Clicar "Gerar PIX"**
7. **Ver se aparece o QR Code**

**🚨 SÓ CONTINUE SE TUDO FUNCIONAR AQUI!**

---

## 📝 PASSO 2: CRIAR CONTAS NECESSÁRIAS

### 2.1 Criar conta no GitHub (grátis)
1. **Ir para**: https://github.com
2. **Clicar "Sign up"**
3. **Preencher**:
   - Username: `seunomedeusuario`
   - Email: `seu@email.com`
   - Password: `suasenhasegura`
4. **Clicar "Create account"**
5. **Confirmar email** (verificar caixa de entrada)

### 2.2 Criar conta no Render (grátis)
1. **Ir para**: https://render.com
2. **Clicar "Get Started"**
3. **Clicar "GitHub"** (para conectar com sua conta GitHub)
4. **Autorizar** o Render a acessar seus repositórios

### 2.3 Criar conta na Hostinger (pago - R$ 10/mês)
1. **Ir para**: https://www.hostinger.com.br
2. **Clicar "Hospedagem Web"**
3. **Escolher plano "Premium"** (R$ 9,99/mês)
4. **Registrar domínio** `raspadinhafc.shop` (ou outro nome)
5. **Pagar** com cartão de crédito
6. **Aguardar email** de confirmação (até 30 minutos)

---

## 📝 PASSO 3: SUBIR CÓDIGO PARA GITHUB

### 3.1 Preparar o código
```bash
# No terminal, na pasta do projeto:
git init
git add .
git commit -m "Meu site de raspadinha pronto"
```

### 3.2 Criar repositório no GitHub
1. **Ir para**: https://github.com
2. **Fazer login**
3. **Clicar "New"** (botão verde)
4. **Preencher**:
   - Repository name: `raspadinha-site`
   - Description: `Meu site de raspadinha`
   - Public ou Private: **Public**
5. **Clicar "Create repository"**

### 3.3 Enviar código
```bash
# Copiar os comandos que aparecem na tela do GitHub e colar no terminal
# Vai ser algo assim (substitua SEU_USUARIO pelo seu username):
git remote add origin https://github.com/SEU_USUARIO/raspadinha-site.git
git branch -M main
git push -u origin main
```

**✅ Agora seu código está no GitHub!**

---

## 📝 PASSO 4: COLOCAR O "CÉREBRO" NO RENDER

### 4.1 Criar serviço no Render
1. **Ir para**: https://render.com
2. **Fazer login**
3. **Clicar "New +"** (canto superior direito)
4. **Clicar "Web Service"**

### 4.2 Conectar seu código
1. **Procurar** seu repositório `raspadinha-site`
2. **Clicar "Connect"**

### 4.3 Configurar o serviço
**Preencher EXATAMENTE assim:**

```
Name: raspadinha-backend
Environment: Node
Region: Oregon (US West)
Branch: main
Root Directory: backend
Build Command: npm install
Start Command: npm start
```

### 4.4 Configurar "segredos" (Environment Variables)
**Clicar "Advanced" e adicionar estas variáveis:**

```
NODE_ENV=production
PORT=10000
PIXUP_CLIENT_ID=fpfavila_7210532199606632
PIXUP_CLIENT_SECRET=e6f941fcdf8ad4793e5c5ef9d3fbd6e3c6f3a595d94d0785a24f072a8afcb386
PIXUP_BASE_URL=https://api.pixupbr.com
```

### 4.5 Fazer o deploy
1. **Clicar "Create Web Service"**
2. **Aguardar 5-10 minutos** (vai aparecer logs na tela)
3. **Quando terminar**, vai aparecer uma URL como:
   ```
   https://raspadinha-backend-abc123.onrender.com
   ```
4. **COPIAR ESTA URL** - você vai precisar dela!

### 4.6 Testar se funcionou
1. **Abrir nova aba** no navegador
2. **Ir para**: `SUA_URL_DO_RENDER/api/health`
3. **Deve aparecer**:
   ```json
   {
     "status": "ok",
     "pixup_configured": true
   }
   ```

**✅ Se apareceu isso, o backend está funcionando!**

### 4.7 Configurar webhook
1. **Voltar para o Render**
2. **Clicar no seu serviço**
3. **Ir em "Environment"**
4. **Clicar "Add Environment Variable"**
5. **Adicionar**:
   ```
   WEBHOOK_PUBLIC_URL=SUA_URL_DO_RENDER/webhook/pixup
   ```
   (Substitua `SUA_URL_DO_RENDER` pela URL que você copiou)
6. **Clicar "Save Changes"**

---

## 📝 PASSO 5: PREPARAR O SITE PARA HOSTINGER

### 5.1 Configurar onde o site vai buscar o "cérebro"
```bash
# No terminal, na pasta do projeto, criar arquivo:
echo "VITE_API_URL=SUA_URL_DO_RENDER" > .env.local
```

**🚨 IMPORTANTE**: Substitua `SUA_URL_DO_RENDER` pela URL real que você copiou do Render!

**Exemplo:**
```bash
echo "VITE_API_URL=https://raspadinha-backend-abc123.onrender.com" > .env.local
```

### 5.2 "Empacotar" o site
```bash
# Criar versão final do site
npm run build
```

**Vai criar uma pasta chamada `dist/` com os arquivos finais.**

---

## 📝 PASSO 6: COLOCAR SITE NA HOSTINGER

### 6.1 Acessar painel da Hostinger
1. **Ir para**: https://hpanel.hostinger.com.br
2. **Fazer login** com sua conta
3. **Clicar** no seu plano de hospedagem

### 6.2 Abrir gerenciador de arquivos
1. **Procurar "File Manager"** ou "Gerenciador de Arquivos"
2. **Clicar** nele
3. **Vai abrir** uma tela como Windows Explorer

### 6.3 Limpar pasta do site
1. **Clicar** na pasta `public_html`
2. **Selecionar TODOS** os arquivos que estão lá
3. **Clicar "Delete"** ou "Excluir"
4. **Confirmar** exclusão

### 6.4 Enviar arquivos do seu site
1. **Clicar "Upload"** ou "Enviar Arquivos"
2. **Selecionar TODOS** os arquivos da pasta `dist/` do seu computador
3. **Aguardar upload** terminar (pode demorar alguns minutos)

### 6.5 Criar arquivo especial (.htaccess)
1. **No File Manager, clicar "New File"** ou "Novo Arquivo"
2. **Nome do arquivo**: `.htaccess`
3. **Colar este conteúdo**:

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

4. **Salvar** o arquivo

---

## 📝 PASSO 7: CONFIGURAR DOMÍNIO

### 7.1 Ativar SSL (cadeado verde)
1. **No painel Hostinger, procurar "SSL"**
2. **Clicar** em SSL
3. **Ativar "Let's Encrypt SSL"**
4. **Aguardar** até 2 horas para ativar

### 7.2 Configurar DNS (se necessário)
1. **No painel Hostinger, ir em "Domínios"**
2. **Clicar** no seu domínio
3. **Ir em "DNS Zone"** ou "Zona DNS"
4. **Verificar se tem**:
   ```
   Tipo: A
   Nome: @
   Valor: [IP que a Hostinger fornece]
   
   Tipo: CNAME
   Nome: www
   Valor: seudominio.shop
   ```

---

## 📝 PASSO 8: CONECTAR TUDO

### 8.1 Atualizar backend para aceitar seu domínio
1. **Voltar para o Render**
2. **Clicar** no seu serviço backend
3. **Ir em "Environment"**
4. **Adicionar nova variável**:
   ```
   ALLOWED_ORIGIN=https://seudominio.shop
   ```
   (Substitua `seudominio.shop` pelo seu domínio real)
5. **Clicar "Save Changes"**

---

## 📝 PASSO 9: TESTAR SE TUDO FUNCIONA

### 9.1 Testar o "cérebro" (backend)
1. **Abrir navegador**
2. **Ir para**: `SUA_URL_DO_RENDER/api/health`
3. **Deve aparecer**: `{"status":"ok","pixup_configured":true}`

### 9.2 Testar o site
1. **Ir para**: `https://seudominio.shop`
2. **Ver se carrega** sem erros
3. **Apertar F12** → **Console** → **Ver se não tem erros vermelhos**

### 9.3 Testar fluxo completo
1. **Cadastrar usuário** no site
2. **Clicar "Adicionar Saldo"**
3. **Inserir R$ 10,00**
4. **Clicar "Gerar PIX"**
5. **Ver se aparece**:
   - ✅ QR Code
   - ✅ Código para copiar
   - ✅ Botão "Copiar" funciona

**🎉 Se tudo isso funcionar, seu site está no ar!**

---

## 🚨 SE ALGO DER ERRADO

### ❌ Site não carrega
**Possíveis causas:**
1. **SSL não ativou ainda** - Aguardar mais tempo
2. **Arquivos não foram enviados** - Verificar File Manager
3. **Domínio não propagou** - Aguardar até 24h

**Como resolver:**
1. **Aguardar** algumas horas
2. **Verificar** se todos os arquivos estão em `public_html`
3. **Tentar** acessar sem `www`: `https://seudominio.shop`

### ❌ PIX não é gerado
**Possíveis causas:**
1. **Backend não está funcionando**
2. **URL do backend está errada**
3. **CORS bloqueando**

**Como resolver:**
1. **Testar backend**: Ir para `SUA_URL_DO_RENDER/api/health`
2. **Verificar arquivo `.env.local`** - Deve ter a URL correta
3. **Refazer build**: `npm run build` e enviar arquivos novamente

### ❌ Tela branca
**Possíveis causas:**
1. **Erro no JavaScript**
2. **Arquivo `.htaccess` não foi criado**

**Como resolver:**
1. **Apertar F12** → **Console** → **Ver erros**
2. **Verificar** se arquivo `.htaccess` existe
3. **Reenviar** todos os arquivos

---

## 📞 ONDE PEDIR AJUDA

### 🆘 Se precisar de ajuda:
1. **Hostinger**: Chat no site (24h)
2. **Render**: Documentação em render.com
3. **GitHub**: Comunidade no GitHub

### 📱 Como saber se está funcionando:
- **Site carrega** sem erros
- **Consegue cadastrar** usuário
- **PIX é gerado** quando clica "Adicionar Saldo"
- **QR Code aparece** na tela

---

## 🎯 RESUMO SUPER SIMPLES

### O que você vai fazer:
1. **Testar** no seu computador ✅
2. **Criar contas** (GitHub, Render, Hostinger) ✅
3. **Subir código** para GitHub ✅
4. **Configurar backend** no Render ✅
5. **Configurar site** na Hostinger ✅
6. **Conectar tudo** ✅
7. **Testar** se funciona ✅

### Tempo necessário:
- **Preparação**: 30 minutos
- **Deploy**: 1 hora
- **Testes**: 15 minutos
- **Total**: ~2 horas

### Custo:
- **GitHub**: Grátis
- **Render**: Grátis
- **Hostinger**: ~R$ 10/mês

**🚀 Resultado: Seu site funcionando 24h na internet!**

---

## 📋 CHECKLIST SIMPLES

### ✅ Antes de começar:
- [ ] Projeto funciona no meu computador
- [ ] Tenho email válido
- [ ] Tenho cartão de crédito
- [ ] Tenho 2 horas livres

### ✅ Contas criadas:
- [ ] GitHub criado e confirmado
- [ ] Render criado e conectado ao GitHub
- [ ] Hostinger comprado e confirmado

### ✅ Backend (Render):
- [ ] Repositório conectado
- [ ] Configurações preenchidas
- [ ] Deploy realizado
- [ ] URL copiada
- [ ] Health check funcionando

### ✅ Frontend (Hostinger):
- [ ] Arquivo .env.local criado
- [ ] Build gerado (npm run build)
- [ ] Arquivos enviados para public_html
- [ ] Arquivo .htaccess criado
- [ ] SSL ativado

### ✅ Testes finais:
- [ ] Site carrega: https://meudominio.shop
- [ ] Cadastro funciona
- [ ] PIX é gerado
- [ ] QR Code aparece
- [ ] Sem erros no console (F12)

**🎉 Se todos os ✅ estão marcados, seu site está funcionando!**

---

## 💡 DICAS IMPORTANTES

### 🔥 Para não dar erro:
1. **SEMPRE** testar no computador primeiro
2. **COPIAR** URLs exatamente como aparecem
3. **AGUARDAR** SSL ativar (até 2h)
4. **NÃO MUDAR** nada que não está no guia

### 🚀 Para ficar mais rápido:
1. **Ter** todas as contas criadas antes
2. **Preparar** cartão de crédito
3. **Usar** Chrome ou Firefox
4. **Ter** boa conexão de internet

### 🛡️ Para ficar seguro:
1. **Usar** senhas fortes
2. **Ativar** autenticação de 2 fatores
3. **NÃO COMPARTILHAR** credenciais
4. **FAZER** backup do código

**🎯 Seguindo este guia, até uma criança consegue colocar o site no ar!**