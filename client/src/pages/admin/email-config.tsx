import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Mail, Key, Send, CheckCircle, AlertCircle, ExternalLink, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const emailConfigSchema = z.object({
  provider: z.enum(['microsoft365', 'smtp']).default('microsoft365'),
  microsoftTenantId: z.string().optional(),
  microsoftClientId: z.string().optional(),
  microsoftClientSecret: z.string().optional(),
  emailFrom: z.string().email('Email inválido'),
  emailFromName: z.string().default('VittaVerde'),
  smtpHost: z.string().optional(),
  smtpPort: z.number().optional(),
  smtpUser: z.string().optional(),
  smtpPassword: z.string().optional(),
  smtpSecure: z.boolean().default(false),
  isActive: z.boolean().default(false),
  notes: z.string().optional(),
});

type EmailConfigForm = z.infer<typeof emailConfigSchema>;

export default function EmailConfigPage() {
  const { toast } = useToast();
  const [showSecrets, setShowSecrets] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [sendingTest, setSendingTest] = useState(false);

  // Get current config
  const { data: config, isLoading } = useQuery({
    queryKey: ['/api/admin/config/email'],
  });

  const form = useForm<EmailConfigForm>({
    resolver: zodResolver(emailConfigSchema),
    values: config || {
      provider: 'microsoft365',
      microsoftTenantId: '',
      microsoftClientId: '',
      microsoftClientSecret: '',
      emailFrom: '',
      emailFromName: 'VittaVerde',
      smtpHost: '',
      smtpPort: 587,
      smtpUser: '',
      smtpPassword: '',
      smtpSecure: false,
      isActive: false,
      notes: '',
    },
  });

  const provider = form.watch('provider');

  const updateMutation = useMutation({
    mutationFn: async (data: EmailConfigForm) => {
      const response = await apiRequest('/api/admin/config/email', 'PUT', data);
      if (!response.ok) throw new Error('Failed to update config');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/config/email'] });
      toast({
        title: "Configuração salva!",
        description: "As configurações de email foram atualizadas com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível atualizar as configurações.",
        variant: "destructive",
      });
    },
  });

  const testEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await apiRequest('/api/admin/config/email/test', 'POST', { testEmail: email });
      if (!response.ok) throw new Error('Failed to send test email');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Email enviado!",
        description: `Email de teste enviado para ${testEmail}. Verifique sua caixa de entrada.`,
      });
      setTestEmail('');
      setSendingTest(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao enviar",
        description: error.message || "Não foi possível enviar o email de teste.",
        variant: "destructive",
      });
      setSendingTest(false);
    },
  });

  const onSubmit = (data: EmailConfigForm) => {
    updateMutation.mutate(data);
  };

  const handleTestEmail = () => {
    if (!testEmail) {
      toast({
        title: "Email necessário",
        description: "Digite um email para enviar o teste.",
        variant: "destructive",
      });
      return;
    }
    setSendingTest(true);
    testEmailMutation.mutate(testEmail);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6 pt-24">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-emerald-100 rounded-lg">
              <Mail className="h-6 w-6 text-emerald-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Configuração de Email</h1>
          </div>
          <p className="text-gray-600">
            Configure o envio de emails transacionais usando Microsoft 365 ou SMTP
          </p>
        </div>

        {/* Setup Instructions Alert */}
        <Alert className="mb-6 border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-sm text-blue-900">
            <strong>Como configurar Microsoft 365:</strong>
            <ol className="list-decimal ml-4 mt-2 space-y-1">
              <li>Acesse <a href="https://portal.azure.com" target="_blank" rel="noopener noreferrer" className="underline font-medium">Azure Portal</a></li>
              <li>Azure Active Directory → App registrations → New registration</li>
              <li>Nome: "VittaVerde Email Service"</li>
              <li>API Permissions → Add → Microsoft Graph → Application permissions → <strong>Mail.Send</strong> e <strong>User.Read.All</strong></li>
              <li>Clique em <strong>"Grant admin consent"</strong> (escudo azul)</li>
              <li>Certificates & secrets → New client secret → <strong>Copie o Value</strong> (só aparece uma vez!)</li>
              <li>Configure os campos abaixo com Tenant ID, Client ID e Client Secret</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* Configuration Form */}
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 gap-6 mb-6">
            {/* Provider Selection */}
            <Card>
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-green-50">
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-emerald-600" />
                  Provedor de Email
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label htmlFor="provider">Tipo de Provedor</Label>
                  <Select
                    value={provider}
                    onValueChange={(value) => form.setValue('provider', value as 'microsoft365' | 'smtp')}
                  >
                    <SelectTrigger data-testid="select-provider">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="microsoft365">Microsoft 365 (Recomendado)</SelectItem>
                      <SelectItem value="smtp">SMTP Customizado</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    Microsoft 365 é mais seguro e confiável que SMTP
                  </p>
                </div>

                <div>
                  <Label htmlFor="emailFrom">Email Remetente *</Label>
                  <Input
                    id="emailFrom"
                    {...form.register('emailFrom')}
                    placeholder="contato@vittaverde.com"
                    data-testid="input-email-from"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    ⚠️ Este email DEVE existir na sua conta {provider === 'microsoft365' ? 'Microsoft 365' : 'SMTP'}
                  </p>
                </div>

                <div>
                  <Label htmlFor="emailFromName">Nome do Remetente</Label>
                  <Input
                    id="emailFromName"
                    {...form.register('emailFromName')}
                    placeholder="VittaVerde"
                    data-testid="input-email-from-name"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Microsoft 365 Configuration */}
            {provider === 'microsoft365' && (
              <Card>
                <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5 text-blue-600" />
                    Credenciais Microsoft 365
                  </CardTitle>
                  <CardDescription>
                    Configure as credenciais do Azure AD App Registration
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <Label htmlFor="microsoftTenantId">Tenant ID *</Label>
                    <Input
                      id="microsoftTenantId"
                      {...form.register('microsoftTenantId')}
                      placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                      data-testid="input-tenant-id"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Azure AD → App registrations → seu app → Directory (tenant) ID
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="microsoftClientId">Client ID *</Label>
                    <Input
                      id="microsoftClientId"
                      {...form.register('microsoftClientId')}
                      placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                      data-testid="input-client-id"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Azure AD → App registrations → seu app → Application (client) ID
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="microsoftClientSecret">Client Secret *</Label>
                    <Input
                      id="microsoftClientSecret"
                      type={showSecrets ? "text" : "password"}
                      {...form.register('microsoftClientSecret')}
                      placeholder="••••••••••••••••••••"
                      data-testid="input-client-secret"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Azure AD → Certificates & secrets → New client secret → Copie o <strong>Value</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={showSecrets}
                      onCheckedChange={setShowSecrets}
                      data-testid="toggle-show-secrets"
                    />
                    <Label className="cursor-pointer text-sm">Mostrar senhas</Label>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* SMTP Configuration */}
            {provider === 'smtp' && (
              <Card>
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5 text-purple-600" />
                    Configuração SMTP
                  </CardTitle>
                  <CardDescription>
                    Configure servidor SMTP customizado (Gmail, SendGrid, etc)
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="smtpHost">Servidor SMTP</Label>
                      <Input
                        id="smtpHost"
                        {...form.register('smtpHost')}
                        placeholder="smtp.gmail.com"
                        data-testid="input-smtp-host"
                      />
                    </div>

                    <div>
                      <Label htmlFor="smtpPort">Porta</Label>
                      <Input
                        id="smtpPort"
                        type="number"
                        {...form.register('smtpPort', { valueAsNumber: true })}
                        placeholder="587"
                        data-testid="input-smtp-port"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="smtpUser">Usuário SMTP</Label>
                    <Input
                      id="smtpUser"
                      {...form.register('smtpUser')}
                      placeholder="seu-email@dominio.com"
                      data-testid="input-smtp-user"
                    />
                  </div>

                  <div>
                    <Label htmlFor="smtpPassword">Senha SMTP</Label>
                    <Input
                      id="smtpPassword"
                      type={showSecrets ? "text" : "password"}
                      {...form.register('smtpPassword')}
                      placeholder="••••••••••••"
                      data-testid="input-smtp-password"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={form.watch('smtpSecure')}
                      onCheckedChange={(checked) => form.setValue('smtpSecure', checked)}
                      data-testid="toggle-smtp-secure"
                    />
                    <Label className="cursor-pointer text-sm">Usar TLS/SSL</Label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={showSecrets}
                      onCheckedChange={setShowSecrets}
                      data-testid="toggle-show-secrets"
                    />
                    <Label className="cursor-pointer text-sm">Mostrar senhas</Label>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Test Email */}
            <Card className="border-green-200">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-green-600" />
                  Testar Configuração
                </CardTitle>
                <CardDescription>
                  Envie um email de teste para verificar se está tudo funcionando
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="seu-email@exemplo.com"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    data-testid="input-test-email"
                  />
                  <Button
                    type="button"
                    onClick={handleTestEmail}
                    disabled={sendingTest || !testEmail}
                    className="bg-green-600 hover:bg-green-700"
                    data-testid="button-send-test"
                  >
                    {sendingTest ? "Enviando..." : "Enviar Teste"}
                  </Button>
                </div>
                <p className="text-xs text-gray-500">
                  💡 Salve as configurações antes de testar
                </p>
              </CardContent>
            </Card>

            {/* Status and Notes */}
            <Card>
              <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-gray-600" />
                  Status e Notas
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={form.watch('isActive')}
                    onCheckedChange={(checked) => form.setValue('isActive', checked)}
                    data-testid="toggle-is-active"
                  />
                  <Label className="cursor-pointer text-sm font-medium">
                    Ativar envio de emails
                  </Label>
                </div>
                <p className="text-xs text-gray-500">
                  Quando ativo, o sistema enviará emails de verificação, confirmação de pedidos, etc.
                </p>

                <div>
                  <Label htmlFor="notes">Notas Administrativas</Label>
                  <Textarea
                    id="notes"
                    {...form.register('notes')}
                    placeholder="Observações sobre a configuração..."
                    rows={3}
                    data-testid="textarea-notes"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <Button
              type="submit"
              size="lg"
              disabled={updateMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
              data-testid="button-save-config"
            >
              {updateMutation.isPending ? "Salvando..." : "Salvar Configuração"}
            </Button>
          </div>
        </form>

        {/* Current Status */}
        {config && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Status Atual</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Provedor:</span>
                  <span className="ml-2 font-medium">
                    {config.provider === 'microsoft365' ? 'Microsoft 365' : 'SMTP'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Status:</span>
                  <span className="ml-2 font-medium">
                    {config.isActive ? (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" /> Ativo
                      </span>
                    ) : (
                      <span className="text-gray-500 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" /> Inativo
                      </span>
                    )}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Email:</span>
                  <span className="ml-2 font-medium">{config.emailFrom || 'Não configurado'}</span>
                </div>
                <div>
                  <span className="text-gray-600">Nome:</span>
                  <span className="ml-2 font-medium">{config.emailFromName}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Footer />
    </div>
  );
}
