# ✅ Checklist de Deploy - VittaVerde VM

## 📋 Antes do Deploy

### 1. Preparação do Ambiente
- [ ] VM Linux configurada (Ubuntu/Debian)
- [ ] Node.js 20+ instalado
- [ ] PostgreSQL instalado e rodando
- [ ] PM2 instalado globalmente: `npm install -g pm2`
- [ ] Git configurado

### 2. Configuração Microsoft 365
- [ ] App registrado no Azure AD
- [ ] Permissões configuradas (Mail.Send, User.Read.All)
- [ ] Client Secret criado e salvo
- [ ] Admin consent concedido
- [ ] Credenciais anotadas:
  - [ ] MICROSOFT_CLIENT_ID
  - [ ] MICROSOFT_CLIENT_SECRET  
  - [ ] MICROSOFT_TENANT_ID
  - [ ] Email remetente (MICROSOFT_EMAIL_FROM)

### 3. Configuração do Banco de Dados
- [ ] PostgreSQL rodando: `systemctl status postgresql`
- [ ] Database criada: `createdb vittaverde`
- [ ] Usuário e senha configurados
- [ ] String de conexão pronta

---

## 🚀 Deploy Passo a Passo

### 1. Clone e Configuração
```bash
# Clone o repositório
git clone [seu-repo]
cd vittaverde

# Instale dependências
npm install
```

### 2. Configure Variáveis de Ambiente
Crie `.env.production`:
```bash
# Database
DATABASE_URL=postgresql://usuario:senha@localhost:5432/vittaverde

# Microsoft 365
MICROSOFT_TENANT_ID=seu-tenant-id
MICROSOFT_CLIENT_ID=seu-client-id
MICROSOFT_CLIENT_SECRET=seu-client-secret
MICROSOFT_EMAIL_FROM=contato@vittaverde.com

# Session (gere um secret forte)
SESSION_SECRET=sua-chave-secreta-aqui

# Environment
NODE_ENV=production
PORT=5000
```

### 3. Execute Migrações
```bash
npm run db:push
```

### 4. Build da Aplicação
```bash
npm run build
```

### 5. Inicie com PM2
```bash
# Inicie a aplicação
pm2 start ecosystem.config.js

# Configure para iniciar no boot
pm2 startup
pm2 save
```

---

## ✅ Verificações Finais

### 1. Status da Aplicação
```bash
pm2 status
pm2 logs
```
- [ ] Aplicação rodando sem erros
- [ ] Logs sem warnings críticos

### 2. Teste de Email
```bash
node scripts/test-email.js
```
- [ ] Email de teste recebido com sucesso

### 3. Acesso Web
- [ ] Página inicial carrega: `http://localhost:5000`
- [ ] Login funciona
- [ ] Registro funciona
- [ ] Email de verificação enviado

### 4. Funcionalidades Core
- [ ] Sistema de verificação de email (6 dígitos)
- [ ] Login com redirecionamento correto
- [ ] Admin bypass funcionando
- [ ] Validação de telefone internacional
- [ ] Formulário de patologias (pacientes)

---

## 🔒 Segurança

### 1. Permissões de Arquivo
```bash
chmod 600 .env.production
```
- [ ] .env.production com permissões restritas

### 2. Firewall
```bash
ufw allow 5000/tcp
ufw enable
```
- [ ] Porta 5000 aberta
- [ ] Firewall ativo

### 3. SSL/HTTPS (Nginx)
- [ ] Nginx instalado
- [ ] Certificado SSL configurado (Let's Encrypt)
- [ ] Proxy reverso configurado
- [ ] Redirecionamento HTTP → HTTPS ativo

---

## 📊 Monitoramento

### Comandos Úteis
```bash
# Ver logs em tempo real
pm2 logs

# Status
pm2 status

# Monitoramento
pm2 monit

# Reiniciar
pm2 restart vittaverde

# Parar
pm2 stop vittaverde
```

---

## 🆘 Troubleshooting

### Email não envia
1. Verifique credenciais no `.env.production`
2. Confirme permissões no Azure AD
3. Verifique consentimento de admin
4. Teste: `node scripts/test-email.js`

### Erro de banco de dados
1. `systemctl status postgresql`
2. Verifique string de conexão
3. Execute: `npm run db:push --force`

### Aplicação não inicia
1. `pm2 logs`
2. Verifique todas as variáveis de ambiente
3. Teste: `npm start`

---

## 🎯 Sistema Pronto para Produção

Quando tudo estiver ✅:

1. **Performance**: Aplicação rodando em cluster mode (PM2)
2. **Emails**: Sistema de verificação 6 dígitos funcionando
3. **Segurança**: SSL, firewall, permissões configuradas
4. **Banco**: PostgreSQL com migrações aplicadas
5. **Monitoramento**: PM2 logs e status ativos

---

**Data do Deploy**: _________________
**Responsável**: _________________
**URL de Produção**: _________________
