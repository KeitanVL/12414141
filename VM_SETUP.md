# 🚀 Guia de Deploy Manual - VittaVerde na VM

## 📋 Pré-requisitos

- VM Linux (Ubuntu/Debian recomendado)
- Node.js 20+ instalado
- PostgreSQL instalado
- Conta Microsoft 365 da VittaVerde
- Git instalado

---

## 🗂️ Arquivos Importantes

Antes de começar, certifique-se de ter estes arquivos:

- ✅ `vittaverde-dump.sql` - Dump do banco de dados (513KB)
- ✅ `.env.example` - Template de variáveis de ambiente
- ✅ `VM_SETUP.md` - Este guia
- ✅ `VM_API_SETUP.md` - Guia completo de APIs
- ✅ `DEPLOY_CHECKLIST.md` - Checklist de deploy
- ✅ `ecosystem.config.js` - Configuração PM2
- ✅ `scripts/test-email.js` - Script de teste de email

---

## 📧 Configuração de Email - Microsoft 365

### 1️⃣ Registrar App no Azure AD

1. Acesse: https://portal.azure.com
2. Vá em **Azure Active Directory** → **App registrations** → **New registration**
3. Configure:
   - **Nome**: VittaVerde Email Service
   - **Supported account types**: Single tenant
   - **Redirect URI**: Deixe em branco por enquanto
4. Clique em **Register**

### 2️⃣ Configurar Permissões

1. No app criado, vá em **API permissions**
2. Clique em **Add a permission** → **Microsoft Graph** → **Application permissions**
3. Adicione as permissões:
   - `Mail.Send` (enviar emails)
   - `User.Read.All` (ler informações do usuário)
4. Clique em **Grant admin consent** (conceder consentimento) ✅

### 3️⃣ Criar Client Secret

1. Vá em **Certificates & secrets**
2. Clique em **New client secret**
3. Configure:
   - **Description**: VittaVerde Production
   - **Expires**: 24 months (ou conforme política da empresa)
4. **⚠️ COPIE O VALOR DO SECRET** (só aparece uma vez!)

### 4️⃣ Anotar Credenciais

Você precisará de:
- **Client ID** (Application ID) - encontra em "Overview"
- **Client Secret** - o valor que você copiou
- **Tenant ID** - encontra em "Overview"
- **Email Remetente** - ex: contato@vittaverde.com

**📝 IMPORTANTE**: Guarde essas credenciais em local seguro!

---

## 🔧 Configuração na VM

### 1️⃣ Clonar o Projeto

```bash
# Clone o repositório
git clone [seu-repositorio]
cd vittaverde

# Instale as dependências
npm install
```

### 2️⃣ Configurar Variáveis de Ambiente

Crie o arquivo `.env.production` (copie do .env.example):

```bash
cp .env.example .env.production
nano .env.production
```

**Configuração mínima obrigatória:**

```bash
# ========================================
# OBRIGATÓRIO - Database
# ========================================
DATABASE_URL=postgresql://usuario:senha@localhost:5432/vittaverde

# ========================================
# OBRIGATÓRIO - Microsoft 365 Email
# ========================================
MICROSOFT_TENANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
MICROSOFT_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
MICROSOFT_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
MICROSOFT_EMAIL_FROM=contato@vittaverde.com

# ========================================
# OBRIGATÓRIO - Session
# ========================================
SESSION_SECRET=gere-um-secret-forte-aqui-com-openssl

# ========================================
# OBRIGATÓRIO - Node Environment
# ========================================
NODE_ENV=production
PORT=5000
```

**Gerar SESSION_SECRET:**
```bash
openssl rand -base64 32
```

### 3️⃣ Configurar PostgreSQL

```bash
# Criar banco de dados
sudo -u postgres psql
CREATE DATABASE vittaverde;
CREATE USER vittaverde_user WITH ENCRYPTED PASSWORD 'sua-senha-aqui';
GRANT ALL PRIVILEGES ON DATABASE vittaverde TO vittaverde_user;
\q

# Importar dump SQL
psql -U vittaverde_user -d vittaverde -f vittaverde-dump.sql
```

### 4️⃣ Build da Aplicação

```bash
# Compilar TypeScript e gerar bundle do frontend
npm run build
```

### 5️⃣ Aplicar Cascade Deletes (IMPORTANTE!)

```bash
# Conecte ao banco de dados
psql -U vittaverde_user -d vittaverde

# Execute os comandos de ALTER TABLE para adicionar CASCADE
# (veja DEPLOY_CHECKLIST.md para lista completa)
```

---

## 🔄 Iniciar Aplicação

### Opção 1: Manualmente (Teste)
```bash
npm start
```

### Opção 2: Com PM2 (Recomendado para Produção)

```bash
# Instale PM2 globalmente
npm install -g pm2

# Inicie a aplicação usando o arquivo de configuração
pm2 start ecosystem.config.js

# Configure para iniciar automaticamente no boot
pm2 startup
pm2 save

# Verificar status
pm2 status
pm2 logs
```

**ecosystem.config.js já está configurado com:**
- Nome: vittaverde
- Script: npm start
- Instances: 2 (cluster mode)
- Auto-restart: true
- Environment variables: carregadas do .env.production

---

## ✅ Verificação

### 1. Testar Email

```bash
node scripts/test-email.js
```

**Resultado esperado:**
```
✅ Email de teste enviado com sucesso!
Verifique sua caixa de entrada em contato@vittaverde.com
```

### 2. Verificar Aplicação

```bash
# Acesse no navegador
http://seu-servidor:5000

# Ou via curl
curl http://localhost:5000/api/health
```

### 3. Verificar Logs

```bash
# Logs em tempo real
pm2 logs

# Logs de erro apenas
pm2 logs --err

# Logs específicos
pm2 logs vittaverde
```

---

## 🔐 Segurança

### 1. Permissões de Arquivo

```bash
# Proteger arquivo .env.production
chmod 600 .env.production
chown root:root .env.production

# Verificar
ls -la .env.production
# Deve mostrar: -rw------- 1 root root
```

### 2. Firewall

```bash
# Instalar UFW (se não instalado)
sudo apt install ufw

# Permitir SSH primeiro (IMPORTANTE!)
sudo ufw allow ssh

# Permitir porta da aplicação
sudo ufw allow 5000/tcp

# Habilitar firewall
sudo ufw enable

# Verificar status
sudo ufw status
```

### 3. Configurar Nginx como Proxy Reverso

```bash
# Instalar Nginx
sudo apt install nginx

# Criar configuração
sudo nano /etc/nginx/sites-available/vittaverde
```

**Configuração Nginx:**

```nginx
# HTTP - Redirect para HTTPS
server {
    listen 80;
    server_name vittaverde.com www.vittaverde.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS
server {
    listen 443 ssl http2;
    server_name vittaverde.com www.vittaverde.com;

    # SSL Certificates (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/vittaverde.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/vittaverde.com/privkey.pem;
    
    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;

    # Proxy para Node.js
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

**Ativar site e obter SSL:**

```bash
# Habilitar site
sudo ln -s /etc/nginx/sites-available/vittaverde /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Instalar Certbot para SSL
sudo apt install certbot python3-certbot-nginx

# Obter certificado SSL
sudo certbot --nginx -d vittaverde.com -d www.vittaverde.com

# Renovação automática
sudo systemctl enable certbot.timer
```

---

## 🌐 APIs Opcionais

Para configurar integrações adicionais, consulte **VM_API_SETUP.md**:

- 💬 WhatsApp Business API
- 🏥 Telemedicine Platform
- 🤖 N8N Automation
- 💳 Payment Gateways (Stripe, Asaas, etc.)
- 📦 Object Storage (AWS S3, MinIO)

---

## 📊 Monitoramento

### 1. PM2 Monitoring

```bash
# Dashboard interativo
pm2 monit

# Status resumido
pm2 status

# CPU e Memória
pm2 list
```

### 2. Logs da Aplicação

```bash
# Logs completos
pm2 logs

# Últimas 100 linhas
pm2 logs --lines 100

# Seguir logs em tempo real
pm2 logs --raw
```

### 3. Health Check Endpoint

```bash
# Verificar saúde da aplicação
curl http://localhost:5000/api/health

# Resposta esperada:
{
  "status": "healthy",
  "services": {
    "database": "connected",
    "email": "configured"
  }
}
```

---

## 🆘 Troubleshooting

### ❌ Emails não estão sendo enviados

**Sintomas:** Erro ao enviar email de verificação

**Soluções:**
1. Verificar credenciais Microsoft 365 no `.env.production`
2. Confirmar que as permissões foram concedidas no Azure AD
3. Verificar se admin consent foi dado (botão verde ✅)
4. Testar com: `node scripts/test-email.js`
5. Checar logs: `pm2 logs --err | grep "EMAIL"`

**Comandos úteis:**
```bash
# Ver configuração atual
cat .env.production | grep MICROSOFT

# Testar manualmente
node scripts/test-email.js
```

---

### ❌ Erro de conexão com banco de dados

**Sintomas:** "Connection refused" ou "authentication failed"

**Soluções:**
1. Verificar se PostgreSQL está rodando: `systemctl status postgresql`
2. Confirmar credenciais no `.env.production`
3. Testar conexão: `psql -U vittaverde_user -d vittaverde`
4. Verificar pg_hba.conf permite conexões locais

**Comandos úteis:**
```bash
# Status PostgreSQL
sudo systemctl status postgresql

# Reiniciar PostgreSQL
sudo systemctl restart postgresql

# Testar conexão
psql -U vittaverde_user -d vittaverde -c "SELECT 1"
```

---

### ❌ Aplicação não inicia

**Sintomas:** PM2 mostra status "errored"

**Soluções:**
1. Verificar logs detalhados: `pm2 logs vittaverde --err`
2. Confirmar que TODAS as variáveis obrigatórias estão definidas
3. Testar manualmente: `npm start`
4. Verificar sintaxe do `.env.production`
5. Rebuild: `npm run build`

**Comandos úteis:**
```bash
# Ver erro completo
pm2 logs vittaverde --err --lines 50

# Deletar processo e reiniciar
pm2 delete vittaverde
pm2 start ecosystem.config.js

# Testar manualmente
NODE_ENV=production npm start
```

---

### ❌ Erro 502 Bad Gateway (Nginx)

**Sintomas:** Nginx retorna 502

**Soluções:**
1. Verificar se aplicação Node.js está rodando: `pm2 status`
2. Confirmar porta correta no Nginx (5000)
3. Verificar logs Nginx: `tail -f /var/log/nginx/error.log`
4. Reiniciar Nginx: `sudo systemctl restart nginx`

---

### ❌ SSL/HTTPS não funciona

**Sintomas:** Certificado inválido ou conexão insegura

**Soluções:**
1. Verificar certificados: `sudo certbot certificates`
2. Renovar certificado: `sudo certbot renew`
3. Verificar configuração Nginx: `sudo nginx -t`
4. Verificar domínio aponta para servidor (DNS)

---

## 🔄 Atualizações e Manutenção

### Atualizar Código

```bash
# Ir para diretório do projeto
cd /path/to/vittaverde

# Puxar atualizações
git pull origin main

# Reinstalar dependências (se necessário)
npm install

# Rebuild
npm run build

# Reiniciar aplicação
pm2 restart vittaverde

# Verificar logs
pm2 logs vittaverde --lines 50
```

### Backup do Banco de Dados

```bash
# Criar backup
pg_dump -U vittaverde_user vittaverde > backup-$(date +%Y%m%d).sql

# Restaurar backup
psql -U vittaverde_user vittaverde < backup-20251016.sql

# Backup automático (cron)
crontab -e
# Adicionar: 0 2 * * * pg_dump -U vittaverde_user vittaverde > /backups/vittaverde-$(date +\%Y\%m\%d).sql
```

### Monitorar Uso de Recursos

```bash
# Uso de CPU e Memória
htop

# Espaço em disco
df -h

# Processos Node.js
pm2 list

# Logs do sistema
journalctl -u vittaverde -f
```

---

## 📞 Suporte e Documentação

### Documentação Completa

- **VM_API_SETUP.md** - Configuração completa de todas as APIs
- **DEPLOY_CHECKLIST.md** - Checklist passo a passo de deploy
- **.env.example** - Template com todas as variáveis disponíveis

### Documentação Externa

- [Microsoft Graph API](https://docs.microsoft.com/graph)
- [PM2 Documentation](https://pm2.keymetrics.io)
- [PostgreSQL Docs](https://www.postgresql.org/docs)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [Let's Encrypt](https://letsencrypt.org/docs/)

---

## ✅ Checklist Final

Antes de colocar em produção, verifique:

### Configuração
- [ ] .env.production criado com todas as variáveis obrigatórias
- [ ] Microsoft 365 configurado e testado
- [ ] DATABASE_URL correto e testado
- [ ] SESSION_SECRET gerado com openssl
- [ ] Cascade deletes aplicados no banco

### Segurança
- [ ] Permissões .env.production corretas (600)
- [ ] Firewall configurado (UFW)
- [ ] Nginx instalado como proxy reverso
- [ ] SSL/HTTPS configurado (Let's Encrypt)
- [ ] Security headers configurados

### Aplicação
- [ ] npm install executado
- [ ] npm run build executado com sucesso
- [ ] PM2 instalado e configurado
- [ ] Aplicação iniciando sem erros
- [ ] Health endpoint respondendo

### Testes
- [ ] Email de teste enviado com sucesso
- [ ] Login funciona
- [ ] Registro de usuário funciona
- [ ] Verificação de email funciona
- [ ] CRM acessível

### Monitoramento
- [ ] PM2 logs funcionando
- [ ] Nginx logs acessíveis
- [ ] Health check configurado
- [ ] Backup automático configurado

---

**🎯 Sistema pronto para produção quando todos os itens estiverem marcados!**

**🚀 Para suporte adicional, consulte VM_API_SETUP.md para configurações avançadas.**
