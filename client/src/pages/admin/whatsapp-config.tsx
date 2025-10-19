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
import { MessageSquare, Key, Phone, Webhook, CheckCircle, AlertCircle, Copy, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const whatsappConfigSchema = z.object({
  businessAccountId: z.string().optional(),
  phoneNumberId: z.string().optional(),
  phoneNumber: z.string().optional(),
  accessToken: z.string().optional(),
  verifyToken: z.string().optional(),
  appId: z.string().optional(),
  appSecret: z.string().optional(),
  webhookUrl: z.string().url().optional().or(z.literal('')),
  isActive: z.boolean().default(false),
  notes: z.string().optional(),
});

type WhatsappConfigForm = z.infer<typeof whatsappConfigSchema>;

export default function WhatsappConfigPage() {
  const { toast } = useToast();
  const [showSecrets, setShowSecrets] = useState(false);

  // Get current config
  const { data: config, isLoading } = useQuery({
    queryKey: ['/api/admin/whatsapp-config'],
  });

  const form = useForm<WhatsappConfigForm>({
    resolver: zodResolver(whatsappConfigSchema),
    values: config || {
      businessAccountId: '',
      phoneNumberId: '',
      phoneNumber: '',
      accessToken: '',
      verifyToken: '',
      appId: '',
      appSecret: '',
      webhookUrl: '',
      isActive: false,
      notes: '',
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: WhatsappConfigForm) => {
      const response = await apiRequest('/api/admin/whatsapp-config', 'POST', data);
      if (!response.ok) throw new Error('Failed to update config');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/whatsapp-config'] });
      toast({
        title: "Configuração salva!",
        description: "As configurações do WhatsApp foram atualizadas com sucesso.",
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

  const onSubmit = (data: WhatsappConfigForm) => {
    updateMutation.mutate(data);
  };

  const copyWebhookUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({
      title: "Copiado!",
      description: "URL copiada para a área de transferência",
    });
  };

  const webhookVerifyUrl = `${window.location.origin}/api/n8n/whatsapp/verify`;
  const webhookIncomingUrl = `${window.location.origin}/api/n8n/whatsapp/incoming`;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6 pt-24">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-green-100 rounded-lg">
              <MessageSquare className="h-6 w-6 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Configuração WhatsApp Business</h1>
          </div>
          <p className="text-gray-600">
            Configure a integração com WhatsApp Business API e N8N para chatbot automatizado
          </p>
        </div>

        {/* Setup Instructions Alert */}
        <Alert className="mb-6 border-blue-200 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-sm text-blue-900">
            <strong>Como configurar:</strong>
            <ol className="list-decimal ml-4 mt-2 space-y-1">
              <li>Crie um app no <a href="https://developers.facebook.com" target="_blank" rel="noopener noreferrer" className="underline">Meta for Developers</a></li>
              <li>Adicione o produto WhatsApp Business</li>
              <li>Gere um <strong>Token de Acesso Permanente</strong></li>
              <li>Configure o webhook do Meta apontando para a URL abaixo</li>
              <li>Configure seu workflow N8N para receber mensagens</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* Webhook URLs Card */}
        <Card className="mb-6 border-purple-200">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50">
            <CardTitle className="flex items-center gap-2">
              <Webhook className="h-5 w-5 text-purple-600" />
              URLs de Webhook
            </CardTitle>
            <CardDescription>URLs para configurar no Meta e no N8N</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div>
              <Label className="text-sm font-medium text-gray-700">Webhook de Verificação (Meta)</Label>
              <div className="flex gap-2 mt-1">
                <Input value={webhookVerifyUrl} readOnly className="font-mono text-sm" />
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => copyWebhookUrl(webhookVerifyUrl)}
                  data-testid="button-copy-verify-url"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">Use esta URL no campo "Callback URL" do Meta Dashboard</p>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Webhook de Mensagens (N8N)</Label>
              <div className="flex gap-2 mt-1">
                <Input value={webhookIncomingUrl} readOnly className="font-mono text-sm" />
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => copyWebhookUrl(webhookIncomingUrl)}
                  data-testid="button-copy-incoming-url"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">Configure seu N8N para enviar mensagens para esta URL</p>
            </div>
          </CardContent>
        </Card>

        {/* Configuration Form */}
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Meta App Credentials */}
            <Card>
              <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-blue-600" />
                  Credenciais Meta App
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label htmlFor="appId">App ID</Label>
                  <Input
                    id="appId"
                    {...form.register('appId')}
                    placeholder="123456789012345"
                    data-testid="input-app-id"
                  />
                </div>

                <div>
                  <Label htmlFor="appSecret">App Secret</Label>
                  <Input
                    id="appSecret"
                    type={showSecrets ? "text" : "password"}
                    {...form.register('appSecret')}
                    placeholder="••••••••••••••••"
                    data-testid="input-app-secret"
                  />
                </div>

                <div>
                  <Label htmlFor="verifyToken">Verify Token</Label>
                  <Input
                    id="verifyToken"
                    type={showSecrets ? "text" : "password"}
                    {...form.register('verifyToken')}
                    placeholder="seu_token_de_verificacao"
                    data-testid="input-verify-token"
                  />
                  <p className="text-xs text-gray-500 mt-1">Token customizado para verificação do webhook</p>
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

            {/* WhatsApp Business Info */}
            <Card>
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-green-600" />
                  WhatsApp Business
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label htmlFor="businessAccountId">Business Account ID</Label>
                  <Input
                    id="businessAccountId"
                    {...form.register('businessAccountId')}
                    placeholder="123456789012345"
                    data-testid="input-business-account-id"
                  />
                </div>

                <div>
                  <Label htmlFor="phoneNumberId">Phone Number ID</Label>
                  <Input
                    id="phoneNumberId"
                    {...form.register('phoneNumberId')}
                    placeholder="123456789012345"
                    data-testid="input-phone-number-id"
                  />
                </div>

                <div>
                  <Label htmlFor="phoneNumber">Número WhatsApp</Label>
                  <Input
                    id="phoneNumber"
                    {...form.register('phoneNumber')}
                    placeholder="+55 11 98765-4321"
                    data-testid="input-phone-number"
                  />
                </div>

                <div>
                  <Label htmlFor="accessToken">Access Token (Permanente)</Label>
                  <Input
                    id="accessToken"
                    type={showSecrets ? "text" : "password"}
                    {...form.register('accessToken')}
                    placeholder="EAAxxxxxxxxxxxxxxxxx"
                    data-testid="input-access-token"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* N8N Configuration */}
          <Card className="mt-6">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
              <CardTitle className="flex items-center gap-2">
                <Webhook className="h-5 w-5 text-indigo-600" />
                Configuração N8N
              </CardTitle>
              <CardDescription>Configure a URL do webhook do seu workflow N8N</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label htmlFor="webhookUrl">Webhook URL do N8N</Label>
                <Input
                  id="webhookUrl"
                  {...form.register('webhookUrl')}
                  placeholder="https://seu-n8n.com/webhook/whatsapp"
                  data-testid="input-webhook-url"
                />
                <p className="text-xs text-gray-500 mt-1">
                  URL do webhook do seu workflow N8N que processará as mensagens
                </p>
              </div>

              <div>
                <Label htmlFor="notes">Notas (opcional)</Label>
                <Textarea
                  id="notes"
                  {...form.register('notes')}
                  placeholder="Anotações sobre a configuração..."
                  rows={3}
                  data-testid="textarea-notes"
                />
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Switch
                  checked={form.watch('isActive')}
                  onCheckedChange={(checked) => form.setValue('isActive', checked)}
                  data-testid="toggle-is-active"
                />
                <div>
                  <Label className="cursor-pointer font-medium">Ativar Integração</Label>
                  <p className="text-xs text-gray-500">Habilitar webhook e processamento de mensagens</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-4 mt-6">
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-save-config"
            >
              {updateMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Salvar Configuração
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => window.open('https://developers.facebook.com', '_blank')}
              data-testid="button-meta-dashboard"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Abrir Meta Dashboard
            </Button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
}
