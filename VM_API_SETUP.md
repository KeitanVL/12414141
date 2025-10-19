# 🔌 Guia de Configuração de APIs - VittaVerde VM

Este guia detalha todas as integrações de API disponíveis no sistema VittaVerde e como configurá-las na VM de produção.

---

## 📧 Microsoft 365 Email API (OBRIGATÓRIO)

### Descrição
Serviço de envio de emails transacionais usando Microsoft Graph API.

### Casos de Uso
- Email de verificação de conta (código de 6 dígitos)
- Email de boas-vindas
- Confirmação de pedidos
- Atualizações de processo ANVISA
- Notificações gerais ao usuário

### Configuração

#### 1. Criar App no Azure AD
```bash
1. Acesse: https://portal.azure.com
2. Azure Active Directory → App registrations → New registration
3. Nome: VittaVerde Email Service
4. Supported account types: Single tenant
5. Registrar
```

#### 2. Configurar Permissões
```bash
API Permissions → Add permission → Microsoft Graph → Application permissions:
- Mail.Send
- User.Read.All

Grant admin consent ✓
```

#### 3. Criar Client Secret
```bash
Certificates & secrets → New client secret
Description: VittaVerde Production
Expires: 24 months
**COPIAR O VALOR (só aparece uma vez!)**
```

#### 4. Variáveis de Ambiente (.env.production)
```bash
MICROSOFT_TENANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
MICROSOFT_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
MICROSOFT_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
MICROSOFT_EMAIL_FROM=contato@vittaverde.com
```

#### 5. Testar
```bash
node scripts/test-email.js
```

### Endpoints Afetados
- `POST /api/register` - Email de verificação
- `POST /api/resend-code` - Reenvio de código
- `POST /api/orders` - Confirmação de pedido
- `PUT /api/admin/anvisa-processes/:id` - Atualização ANVISA

### Documentação
- [Microsoft Graph API - Mail](https://docs.microsoft.com/graph/api/user-sendmail)
- [Azure AD App Registration](https://docs.microsoft.com/azure/active-directory/develop/quickstart-register-app)

---

## 💬 WhatsApp Business API (OPCIONAL)

### Descrição
Integração com WhatsApp Business para notificações e atendimento.

### Casos de Uso
- Notificação de novo pedido
- Lembrete de consulta telemedicina
- Atualização de status ANVISA
- Suporte ao cliente via chat

### Configuração

#### 1. Criar Conta WhatsApp Business
```bash
1. Acesse: https://business.whatsapp.com
2. Registre sua empresa
3. Verifique o número de telefone
```

#### 2. Configurar API
```bash
# Opção A: WhatsApp Cloud API (Meta)
https://developers.facebook.com/docs/whatsapp/cloud-api

# Opção B: Twilio WhatsApp
https://www.twilio.com/whatsapp
```

#### 3. Variáveis de Ambiente
```bash
# WhatsApp Cloud API (Meta)
WHATSAPP_NUMBER=+5511999999999
WHATSAPP_ACCESS_TOKEN=seu-access-token
WHATSAPP_PHONE_NUMBER_ID=seu-phone-number-id

# OU Twilio
TWILIO_ACCOUNT_SID=seu-account-sid
TWILIO_AUTH_TOKEN=seu-auth-token
TWILIO_WHATSAPP_NUMBER=whatsapp:+5511999999999
```

#### 4. Endpoints
```bash
GET /api/admin/config/whatsapp - Obter configuração
PUT /api/admin/config/whatsapp - Atualizar configuração
POST /api/whatsapp/send - Enviar mensagem
```

### Exemplo de Uso
```typescript
// Enviar notificação WhatsApp
const response = await fetch('/api/whatsapp/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: '+5511999999999',
    message: 'Seu pedido foi confirmado!'
  })
});
```

---

## 🏥 Telemedicine API (OPCIONAL)

### Descrição
Integração com plataforma de telemedicina para consultas online.

### Casos de Uso
- Agendar consultas
- Obter prescrições médicas
- Histórico de consultas
- Status de consulta

### Configuração

#### 1. Contratar Plataforma
Opções:
- Telemedicina.com
- MedRoom
- Saúde Online
- Etc.

#### 2. Obter Credenciais API
```bash
# Cada plataforma tem seu próprio processo
# Geralmente: API Key ou OAuth 2.0
```

#### 3. Variáveis de Ambiente
```bash
TELEMEDICINE_URL=https://api.telemedicina.com/v1
TELEMEDICINE_API_KEY=sua-api-key-aqui
TELEMEDICINE_WEBHOOK_SECRET=seu-webhook-secret
```

#### 4. Endpoints VittaVerde
```bash
GET /api/admin/config/telemedicine - Obter configuração
PUT /api/admin/config/telemedicine - Atualizar configuração
POST /api/telemedicine/consultations - Criar consulta
GET /api/telemedicine/consultations/:id - Obter consulta
```

### Webhook Configuration
```bash
# Configure webhook na plataforma de telemedicina
URL: https://vittaverde.com/api/webhooks/telemedicine
Method: POST
Events: consultation.completed, prescription.issued
```

---

## 🤖 N8N Automation API (OPCIONAL)

### Descrição
Integração com N8N para automação de workflows.

### Casos de Uso
- Sincronizar leads com CRM externo
- Automatizar follow-up de pacientes
- Integrar com sistemas terceiros
- Relatórios automatizados

### Configuração

#### 1. Instalar N8N
```bash
# Self-hosted
npm install n8n -g
n8n start

# OU Docker
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

#### 2. Criar API Key
```bash
1. Acesse N8N: http://localhost:5678
2. Settings → API → Generate API Key
3. Copie a API Key
```

#### 3. Variáveis de Ambiente
```bash
N8N_API_URL=https://n8n.vittaverde.com/api/v1
N8N_API_KEY=sua-n8n-api-key-aqui
```

#### 4. Endpoints VittaVerde
```bash
GET /api/admin/config/n8n - Obter configuração
PUT /api/admin/config/n8n - Atualizar configuração

# N8N acessa dados via:
GET /api/n8n/leads - Listar leads
GET /api/n8n/clients - Listar clientes
GET /api/n8n/orders - Listar pedidos
POST /api/n8n/leads - Criar lead
PUT /api/n8n/leads/:id - Atualizar lead
```

### Exemplo Workflow N8N
```json
{
  "name": "Sync Leads to External CRM",
  "nodes": [
    {
      "name": "VittaVerde Webhook",
      "type": "n8n-nodes-base.webhook",
      "webhookUrl": "https://vittaverde.com/api/webhooks/n8n"
    },
    {
      "name": "Get Lead Data",
      "type": "n8n-nodes-base.httpRequest",
      "url": "https://vittaverde.com/api/n8n/leads/{{$json.leadId}}"
    },
    {
      "name": "Send to External CRM",
      "type": "n8n-nodes-base.httpRequest"
    }
  ]
}
```

---

## 💳 Payment Gateways (OPCIONAL)

### Stripe

#### Configuração
```bash
# 1. Criar conta: https://stripe.com
# 2. Obter API Keys: Dashboard → Developers → API keys

STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

#### Webhook
```bash
URL: https://vittaverde.com/api/webhooks/stripe
Events: payment_intent.succeeded, payment_intent.failed
```

### Asaas

#### Configuração
```bash
# 1. Criar conta: https://www.asaas.com
# 2. API → Gerar token

ASAAS_API_KEY=sua-asaas-api-key
ASAAS_WALLET_ID=seu-wallet-id
```

### PagSeguro

#### Configuração
```bash
# 1. Criar conta: https://pagseguro.uol.com.br
# 2. Integração → Gerar token

PAGSEGURO_EMAIL=contato@vittaverde.com
PAGSEGURO_TOKEN=seu-token-pagseguro
```

### Mercado Pago

#### Configuração
```bash
# 1. Criar conta: https://www.mercadopago.com.br
# 2. Credenciais → Access Token

MERCADOPAGO_ACCESS_TOKEN=APP_USR-...
MERCADOPAGO_PUBLIC_KEY=APP_USR-...
```

---

## 📦 Object Storage (OPCIONAL)

### AWS S3

#### Configuração
```bash
# 1. Criar bucket S3
# 2. Configurar IAM User com permissões S3

AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=vittaverde-files
```

### MinIO (Self-hosted)

#### Configuração
```bash
# Instalação
docker run -p 9000:9000 -p 9001:9001 \
  -e "MINIO_ROOT_USER=admin" \
  -e "MINIO_ROOT_PASSWORD=password" \
  minio/minio server /data --console-address ":9001"

# Variáveis
MINIO_ENDPOINT=http://localhost:9000
MINIO_ACCESS_KEY=admin
MINIO_SECRET_KEY=password
MINIO_BUCKET=vittaverde
```

---

## 🔐 ANVISA API (FUTURO)

### Descrição
Integração direta com sistemas ANVISA para processos automatizados.

### Status
⚠️ **EM PLANEJAMENTO** - ANVISA não possui API pública oficial ainda.

### Alternativas Atuais
- Upload manual de documentos
- Tracking manual de processos
- Integração via RPA (Robotic Process Automation)

### Quando Disponível
```bash
ANVISA_API_URL=https://anvisa.gov.br/api
ANVISA_API_KEY=sua-anvisa-api-key
ANVISA_CERT_PATH=/path/to/cert.pem
```

---

## 🛡️ Segurança de APIs

### Best Practices

1. **Nunca commite secrets no Git**
```bash
# .gitignore
.env
.env.production
.env.local
```

2. **Use variáveis de ambiente**
```bash
# Nunca hardcode:
const apiKey = "abc123"; // ❌

# Use:
const apiKey = process.env.API_KEY; // ✅
```

3. **Rotacione secrets regularmente**
```bash
# A cada 90 dias:
- Client Secrets
- API Keys
- Access Tokens
```

4. **Limite permissões**
```bash
# Princípio do menor privilégio
- Conceda apenas permissões necessárias
- Use scopes específicos
- Evite permissões de admin
```

5. **Monitor logs de API**
```bash
# Use ferramentas de monitoramento
- Sentry para erros
- Datadog para métricas
- Logs do PM2
```

---

## 🧪 Teste de APIs

### Script de Teste Completo
```bash
# Criar script: scripts/test-all-apis.sh
chmod +x scripts/test-all-apis.sh
./scripts/test-all-apis.sh
```

### Teste Individual
```bash
# Microsoft 365
node scripts/test-email.js

# WhatsApp
node scripts/test-whatsapp.js

# Telemedicine
node scripts/test-telemedicine.js

# N8N
node scripts/test-n8n.js
```

---

## 📊 Monitoramento de APIs

### Health Check Endpoint
```bash
GET /api/health

Response:
{
  "status": "healthy",
  "services": {
    "database": "connected",
    "email": "configured",
    "whatsapp": "not_configured",
    "telemedicine": "not_configured",
    "n8n": "configured"
  }
}
```

### Logs
```bash
# PM2 Logs
pm2 logs --lines 100

# Filtrar por serviço
pm2 logs | grep "EMAIL"
pm2 logs | grep "WHATSAPP"
```

---

## 🆘 Troubleshooting

### Email não envia
```bash
1. Verificar credenciais Microsoft 365
2. Confirmar permissões no Azure AD
3. Testar com: node scripts/test-email.js
4. Checar logs: pm2 logs --err
```

### API retorna 401 Unauthorized
```bash
1. Verificar API Key
2. Confirmar formato do header
3. Checar expiração do token
4. Renovar credentials
```

### Webhook não recebe eventos
```bash
1. Verificar URL está acessível
2. Confirmar HTTPS (não HTTP)
3. Checar firewall/proxy
4. Testar com ngrok local
```

---

## 📚 Documentação de Referência

- [Microsoft Graph API](https://docs.microsoft.com/graph)
- [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [N8N Documentation](https://docs.n8n.io)
- [Stripe API](https://stripe.com/docs/api)
- [AWS S3 API](https://docs.aws.amazon.com/s3)

---

## ✅ Checklist de Configuração

### Produção Mínima (MVP)
- [ ] Microsoft 365 Email - **OBRIGATÓRIO**
- [ ] Database PostgreSQL - **OBRIGATÓRIO**
- [ ] Session Secret - **OBRIGATÓRIO**

### Produção Completa
- [ ] WhatsApp Business
- [ ] Telemedicine Platform
- [ ] N8N Automation
- [ ] Payment Gateway (Stripe/Asaas)
- [ ] Object Storage (S3/MinIO)
- [ ] SSL/HTTPS
- [ ] Monitoring (Sentry)

### Verificação Final
```bash
# Testar todos os serviços
npm run test:apis

# Verificar health
curl https://vittaverde.com/api/health

# Checar logs
pm2 logs
```

---

**🎯 Sistema pronto para produção quando todos os itens "OBRIGATÓRIO" estiverem configurados!**
