# 🚀 VittaVerde - Pronto para Produção

## ✅ Status: PRODUCTION READY

Sistema completo e testado, incluindo:
- ✅ Sistema de verificação de email com código de 6 dígitos
- ✅ Integração Microsoft 365 (OAuth2 para dev, SMTP para VM)
- ✅ Validação de telefone internacional
- ✅ Admin bypass de verificação de email
- ✅ Redirecionamento inteligente pós-login
- ✅ Sistema de autenticação role-based completo
- ✅ Cascade delete em todas as foreign keys
- ✅ CRM com nomes completos dos pacientes
- ✅ Dashboard financeiro com identidade VittaVerde

---

## 📦 Arquivos de Deploy

### Banco de Dados
- **vittaverde-dump.sql** (513KB) - Dump completo do banco de dados
  - 2 leads válidos com informações completas
  - Estrutura completa de tabelas
  - Cascade deletes configurados (aplicar manualmente na VM)

### Configuração
- **.env.example** - Template completo de variáveis de ambiente
  - Microsoft 365 Email (obrigatório)
  - APIs opcionais (WhatsApp, Telemedicine, N8N, Payment Gateways)
  - Storage configuration
  - Monitoring & logging

### Documentação
- **VM_SETUP.md** - Guia completo de deploy na VM
  - Configuração Microsoft 365 passo a passo
  - Setup PostgreSQL
  - PM2 configuration
  - Nginx proxy reverso
  - SSL/HTTPS com Let's Encrypt
  - Troubleshooting completo

- **VM_API_SETUP.md** - Guia detalhado de todas as APIs
  - Microsoft 365 Email (obrigatório)
  - WhatsApp Business API
  - Telemedicine Platform
  - N8N Automation
  - Payment Gateways (Stripe, Asaas, etc.)
  - Object Storage (S3, MinIO)
  - Health check endpoints
  - Monitoring e troubleshooting

- **DEPLOY_CHECKLIST.md** - Checklist passo a passo
  - Pré-requisitos
  - Configuração obrigatória
  - Configurações opcionais
  - Testes e verificação

### Scripts
- **ecosystem.config.js** - Configuração PM2 para produção
  - Cluster mode com 2 instâncias
  - Auto-restart habilitado
  - Environment variables

- **scripts/test-email.js** - Script de teste de email
  - Valida configuração Microsoft 365
  - Envia email de teste

---

## 🔧 Deploy Rápido (5 passos)

### 1. Configurar Microsoft 365 (20 min)
```bash
# Siga VM_SETUP.md seção "Configuração de Email"
# Você precisará de:
# - Tenant ID
# - Client ID
# - Client Secret
# - Email remetente
```

### 2. Setup VM (10 min)
```bash
git clone [repositorio]
cd vittaverde
npm install
cp .env.example .env.production
nano .env.production  # Configure as variáveis obrigatórias
```

### 3. Setup PostgreSQL (5 min)
```bash
# Criar banco e importar dump
sudo -u postgres psql
CREATE DATABASE vittaverde;
CREATE USER vittaverde_user WITH PASSWORD 'senha';
GRANT ALL PRIVILEGES ON DATABASE vittaverde TO vittaverde_user;
\q

psql -U vittaverde_user -d vittaverde -f vittaverde-dump.sql
```

### 4. Build e Iniciar (5 min)
```bash
npm run build
npm install -g pm2
pm2 start ecosystem.config.js
pm2 startup
pm2 save
```

### 5. Testar (2 min)
```bash
node scripts/test-email.js  # Deve enviar email
curl http://localhost:5000/api/health  # Deve retornar "healthy"
```

**⏱️ Total: ~40 minutos para deploy completo**

---

## 🔑 Variáveis Obrigatórias

### Mínimo para Produção
```bash
DATABASE_URL=postgresql://user:password@localhost:5432/vittaverde
MICROSOFT_TENANT_ID=seu-tenant-id
MICROSOFT_CLIENT_ID=seu-client-id
MICROSOFT_CLIENT_SECRET=seu-client-secret
MICROSOFT_EMAIL_FROM=contato@vittaverde.com
SESSION_SECRET=gere-com-openssl-rand-base64-32
NODE_ENV=production
PORT=5000
```

### Gerar SESSION_SECRET
```bash
openssl rand -base64 32
```

---

## 🌟 Features Principais

### Autenticação
- ✅ Registro com validação de email (código de 6 dígitos)
- ✅ Login com email + senha
- ✅ Verificação obrigatória de email (exceto admin)
- ✅ Role-based access (patient, consultant, doctor, admin)
- ✅ Session management seguro

### Patient Journey
- ✅ Formulário de patologias (intake)
- ✅ Redirecionamento inteligente pós-login
- ✅ Dashboard de bem-estar
- ✅ Tracking de jornada completo
- ✅ Sistema de flags (prescription, ANVISA, etc.)

### CRM
- ✅ Kanban drag & drop
- ✅ Lead assignment
- ✅ Stage history timeline
- ✅ Inline editing
- ✅ Document viewer
- ✅ Smart currency parser
- ✅ Nomes completos via JOIN (leads → clients → users)

### Admin
- ✅ Gerenciamento de usuários
- ✅ Gerenciamento de produtos
- ✅ Gerenciamento de pedidos
- ✅ Dashboard financeiro (identidade VittaVerde)
- ✅ Medical analytics
- ✅ Configuration pages (WhatsApp, Telemedicine, N8N)

### Database
- ✅ Cascade delete em todas as foreign keys
- ✅ Automatic cleanup quando paciente é deletado
- ✅ PostgreSQL com Drizzle ORM
- ✅ Backup-ready (dump SQL disponível)

---

## 📊 Dados Atuais

### Banco de Dados
- **Leads**: 2 válidos com informações completas
  - Felipe Barroso (anvisa_enviada)
  - Felipe Lacerda (receita_validada)
- **Users**: Estrutura completa com roles
- **Products**: Catálogo de produtos CBD
- **Orders**: Sistema de pedidos
- **Prescriptions**: Gerenciamento de receitas
- **ANVISA Processes**: Tracking de autorizações

---

## 🔐 Segurança

### Implementado
- ✅ Password hashing (bcryptjs)
- ✅ Session management (express-session)
- ✅ Email verification obrigatória
- ✅ Role-based access control
- ✅ Environment variables para secrets
- ✅ HTTPS ready (Nginx + Let's Encrypt)

### Recomendações
- 🔒 Ativar firewall (UFW)
- 🔒 Configurar Nginx como proxy reverso
- 🔒 Obter certificado SSL (Let's Encrypt)
- 🔒 Rotacionar secrets a cada 90 dias
- 🔒 Backup diário do banco de dados

---

## 📱 Mobile & Responsividade

- ✅ Mobile-first design
- ✅ PWA ready
- ✅ Responsive em todos os breakpoints
- ✅ Touch-friendly UI
- ✅ Fast load times

---

## 🆘 Suporte

### Documentação
1. **VM_SETUP.md** - Setup completo da VM
2. **VM_API_SETUP.md** - Configuração de todas as APIs
3. **DEPLOY_CHECKLIST.md** - Checklist passo a passo
4. **.env.example** - Template de variáveis

### Troubleshooting
Consulte VM_SETUP.md seção "Troubleshooting" para:
- Email não envia
- Erro de conexão com banco
- Aplicação não inicia
- Erro 502 Bad Gateway
- SSL/HTTPS não funciona

### Logs
```bash
# Logs da aplicação
pm2 logs vittaverde

# Logs de erro
pm2 logs vittaverde --err

# Logs Nginx
tail -f /var/log/nginx/error.log
```

---

## 🎯 Próximos Passos

### Após Deploy
1. **Configurar DNS**: Apontar domínio para servidor
2. **SSL/HTTPS**: Configurar Let's Encrypt
3. **Monitoring**: Configurar Sentry ou similar
4. **Backups**: Automatizar backup diário do banco
5. **APIs Opcionais**: WhatsApp, Telemedicine, Payment Gateways

### Integrações Recomendadas
- 💬 WhatsApp Business - Notificações e atendimento
- 🏥 Telemedicine - Consultas online
- 💳 Payment Gateway - Stripe ou Asaas
- 📦 Object Storage - AWS S3 ou MinIO
- 🤖 N8N - Automação de workflows

Ver **VM_API_SETUP.md** para guias completos de cada integração.

---

## ✅ Checklist Final

### Antes de Produção
- [ ] Microsoft 365 configurado e testado
- [ ] Database importado e validado
- [ ] .env.production com todas as variáveis obrigatórias
- [ ] PM2 rodando em cluster mode
- [ ] Nginx configurado como proxy
- [ ] SSL/HTTPS ativo
- [ ] Firewall configurado
- [ ] Backup automático configurado
- [ ] Health endpoint respondendo
- [ ] Email de teste enviado com sucesso
- [ ] Login funciona
- [ ] CRM acessível

### Após Produção
- [ ] Monitorar logs (PM2)
- [ ] Verificar emails sendo enviados
- [ ] Testar fluxo completo de usuário
- [ ] Configurar monitoramento de uptime
- [ ] Documentar credenciais em local seguro

---

## 🚀 Deploy Pronto!

**Sistema 100% funcional e pronto para produção.**

Para iniciar o deploy, siga **VM_SETUP.md** passo a passo.

**🎯 Tempo estimado de deploy: 40-60 minutos**

**📞 Suporte**: Consulte a documentação ou logs da aplicação para troubleshooting.

---

**Desenvolvido com 💚 pela equipe VittaVerde**
