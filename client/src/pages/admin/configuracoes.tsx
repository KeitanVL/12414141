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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { 
  MessageSquare, Key, Phone, Webhook, CheckCircle, AlertCircle, 
  Copy, Zap, Code, Database, ShoppingCart, 
  Users, FileText, Activity, Package, Video, Link as LinkIcon, Mail
} from "lucide-react";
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

const telemedicineConfigSchema = z.object({
  integrationType: z.enum(['redirect', 'api']).default('redirect'),
  redirectUrl: z.string().url().optional().or(z.literal('')),
  apiEndpoint: z.string().url().optional().or(z.literal('')),
  apiKey: z.string().optional(),
  apiConfig: z.record(z.any()).optional(),
  isActive: z.boolean().default(false),
  notes: z.string().optional(),
});

type WhatsappConfigForm = z.infer<typeof whatsappConfigSchema>;
type TelemedicineConfigForm = z.infer<typeof telemedicineConfigSchema>;

export default function ConfiguracoesPage() {
  const { toast } = useToast();
  const [showSecrets, setShowSecrets] = useState(false);
  const [activeTab, setActiveTab] = useState("whatsapp");

  const { data: whatsappConfig } = useQuery({ queryKey: ['/api/admin/whatsapp-config'] });
  const { data: telemedicineConfig } = useQuery({ queryKey: ['/api/admin/telemedicine-config'] });

  const whatsappForm = useForm<WhatsappConfigForm>({
    resolver: zodResolver(whatsappConfigSchema),
    values: whatsappConfig || {
      businessAccountId: '', phoneNumberId: '', phoneNumber: '', accessToken: '',
      verifyToken: '', appId: '', appSecret: '', webhookUrl: '', isActive: false, notes: ''
    },
  });

  const telemedicineForm = useForm<TelemedicineConfigForm>({
    resolver: zodResolver(telemedicineConfigSchema),
    values: telemedicineConfig || {
      integrationType: 'redirect', redirectUrl: '', apiEndpoint: '',
      apiKey: '', apiConfig: {}, isActive: false, notes: ''
    },
  });

  const updateWhatsappMutation = useMutation({
    mutationFn: async (data: WhatsappConfigForm) => {
      const response = await apiRequest('/api/admin/whatsapp-config', 'POST', data);
      if (!response.ok) throw new Error('Failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/whatsapp-config'] });
      toast({ title: "Salvo!", description: "Configurações do WhatsApp atualizadas." });
    },
  });

  const updateTelemedicineMutation = useMutation({
    mutationFn: async (data: TelemedicineConfigForm) => {
      const response = await apiRequest('/api/admin/telemedicine-config', 'POST', data);
      if (!response.ok) throw new Error('Failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/telemedicine-config'] });
      toast({ title: "Salvo!", description: "Configurações de Telemedicina atualizadas." });
    },
  });

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copiado!", description: `${label} copiado` });
  };

  const baseUrl = window.location.origin;
  const integrationType = telemedicineForm.watch('integrationType');

  const n8nEndpoints = [
    { method: "GET", path: "/api/n8n/clients", description: "Listar clientes", icon: Users, color: "text-blue-600" },
    { method: "GET", path: "/api/n8n/client/:id", description: "Cliente por ID", icon: Users, color: "text-blue-600" },
    { method: "GET", path: "/api/n8n/client-by-phone/:phone", description: "Cliente por telefone", icon: Phone, color: "text-green-600" },
    { method: "GET", path: "/api/n8n/leads", description: "Listar leads", icon: FileText, color: "text-indigo-600" },
    { method: "POST", path: "/api/n8n/create-lead", description: "Criar lead", icon: FileText, color: "text-indigo-600" },
    { method: "PATCH", path: "/api/n8n/update-lead/:id", description: "Atualizar lead", icon: FileText, color: "text-indigo-600" },
    { method: "GET", path: "/api/n8n/orders", description: "Listar pedidos", icon: ShoppingCart, color: "text-purple-600" },
    { method: "GET", path: "/api/n8n/order/:id", description: "Pedido por ID", icon: ShoppingCart, color: "text-purple-600" },
    { method: "GET", path: "/api/n8n/products", description: "Listar produtos", icon: Package, color: "text-orange-600" },
    { method: "GET", path: "/api/n8n/prescriptions/:clientId", description: "Prescrições", icon: Activity, color: "text-teal-600" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6 pt-24">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-3">
            <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Configurações
              </h1>
              <p className="text-gray-600 text-lg">WhatsApp, Telemedicina, N8N</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white/80 backdrop-blur-sm p-2 rounded-2xl shadow-lg">
            <TabsTrigger value="whatsapp" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-600 data-[state=active]:text-white rounded-xl">
              <MessageSquare className="h-4 w-4 mr-2" />WhatsApp
            </TabsTrigger>
            <TabsTrigger value="email" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-green-600 data-[state=active]:text-white rounded-xl">
              <Mail className="h-4 w-4 mr-2" />Email
            </TabsTrigger>
            <TabsTrigger value="telemedicina" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-600 data-[state=active]:text-white rounded-xl">
              <Video className="h-4 w-4 mr-2" />Telemedicina
            </TabsTrigger>
            <TabsTrigger value="api-docs" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white rounded-xl">
              <Code className="h-4 w-4 mr-2" />API N8N
            </TabsTrigger>
          </TabsList>

          <TabsContent value="whatsapp" className="space-y-6">
            <Alert className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
              <MessageSquare className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-sm text-green-900">
                <strong>WhatsApp Business API</strong> - Configure credenciais ou N8N
              </AlertDescription>
            </Alert>

            <form onSubmit={whatsappForm.handleSubmit((data) => updateWhatsappMutation.mutate(data))}>
              <div className="grid lg:grid-cols-2 gap-6">
                <Card className="border-0 shadow-xl bg-white/80">
                  <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-t-xl">
                    <CardTitle className="flex items-center gap-2"><Key className="h-5 w-5" />Credenciais Meta</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <div><Label>App ID</Label><Input {...whatsappForm.register('appId')} className="mt-1" /></div>
                    <div><Label>App Secret</Label><Input type={showSecrets ? "text" : "password"} {...whatsappForm.register('appSecret')} className="mt-1" /></div>
                    <div><Label>Verify Token</Label><Input type={showSecrets ? "text" : "password"} {...whatsappForm.register('verifyToken')} className="mt-1" /></div>
                    <div className="flex items-center gap-2"><Switch checked={showSecrets} onCheckedChange={setShowSecrets} /><Label>Mostrar</Label></div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-xl bg-white/80">
                  <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-t-xl">
                    <CardTitle className="flex items-center gap-2"><Phone className="h-5 w-5" />WhatsApp Business</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <div><Label>Business Account ID</Label><Input {...whatsappForm.register('businessAccountId')} className="mt-1" /></div>
                    <div><Label>Phone Number ID</Label><Input {...whatsappForm.register('phoneNumberId')} className="mt-1" /></div>
                    <div><Label>Número</Label><Input {...whatsappForm.register('phoneNumber')} className="mt-1" /></div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-6 border-0 shadow-xl bg-white/80">
                <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-t-xl">
                  <CardTitle className="flex items-center gap-2"><Webhook className="h-5 w-5" />N8N Webhook</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div><Label>Webhook URL</Label><Input {...whatsappForm.register('webhookUrl')} placeholder="https://n8n.cloud/webhook/..." className="mt-1" /></div>
                  <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                    <Switch checked={whatsappForm.watch('isActive')} onCheckedChange={(v) => whatsappForm.setValue('isActive', v)} />
                    <Label>Ativar</Label>
                  </div>
                </CardContent>
              </Card>

              <Button type="submit" className="mt-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                <CheckCircle className="h-4 w-4 mr-2" />Salvar
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="email" className="space-y-6">
            <Alert className="border-emerald-200 bg-gradient-to-r from-emerald-50 to-green-50">
              <Mail className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-sm text-emerald-900">
                <strong>Configuração de Email</strong> - Microsoft 365 ou SMTP para envio de emails transacionais
              </AlertDescription>
            </Alert>

            <Card className="border-0 shadow-xl bg-white/80">
              <CardHeader className="bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-t-xl">
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Configuração Completa de Email
                </CardTitle>
                <CardDescription className="text-emerald-100">
                  Configure Microsoft 365 ou servidor SMTP customizado
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-gray-600 mb-6">
                  A configuração de email requer múltiplos campos e opções. Acesse a página dedicada para configurar completamente.
                </p>
                
                <a href="/admin/email-config" className="inline-block">
                  <Button className="bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700">
                    <Mail className="h-4 w-4 mr-2" />
                    Configurar Email Completo
                  </Button>
                </a>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-2">📧 O que você pode configurar:</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>✓ Microsoft 365 (Azure AD) - Recomendado</li>
                    <li>✓ SMTP Customizado (Gmail, SendGrid, etc)</li>
                    <li>✓ Email remetente e nome de exibição</li>
                    <li>✓ Teste de envio de email</li>
                    <li>✓ Ativar/desativar envio automático</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="telemedicina" className="space-y-6">
            <Alert className="border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50">
              <Video className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-sm text-blue-900">
                <strong>Telemedicina</strong> - Configure link ou API para agendamento
              </AlertDescription>
            </Alert>

            <form onSubmit={telemedicineForm.handleSubmit((data) => updateTelemedicineMutation.mutate(data))}>
              <Card className="border-0 shadow-xl bg-white/80">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-t-xl">
                  <CardTitle className="flex items-center gap-2"><Video className="h-5 w-5" />Tipo de Integração</CardTitle>
                  <CardDescription className="text-blue-100">Escolha como integrar</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <RadioGroup value={integrationType} onValueChange={(v) => telemedicineForm.setValue('integrationType', v as 'redirect' | 'api')}>
                    <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                      <RadioGroupItem value="redirect" id="redirect" />
                      <Label htmlFor="redirect" className="flex items-center gap-2 cursor-pointer flex-1">
                        <LinkIcon className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-semibold">Link de Redirecionamento</p>
                          <p className="text-sm text-gray-600">Redirecionar para página externa</p>
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-3 p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                      <RadioGroupItem value="api" id="api" />
                      <Label htmlFor="api" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Code className="h-5 w-5 text-purple-600" />
                        <div>
                          <p className="font-semibold">API (Futuro)</p>
                          <p className="text-sm text-gray-600">Integração via API</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>

                  {integrationType === 'redirect' && (
                    <div className="p-4 bg-blue-50 rounded-lg space-y-2">
                      <Label className="text-blue-900 font-semibold">URL de Redirecionamento</Label>
                      <Input {...telemedicineForm.register('redirectUrl')} placeholder="https://agendamento.com.br" />
                      <p className="text-xs text-blue-700">Botão "Agendar" redirecionará aqui</p>
                    </div>
                  )}

                  {integrationType === 'api' && (
                    <Alert className="border-purple-200">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>API em breve. Use redirecionamento por enquanto.</AlertDescription>
                    </Alert>
                  )}

                  <div><Label>Notas</Label><Textarea {...telemedicineForm.register('notes')} rows={3} className="mt-1" /></div>

                  <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                    <Switch checked={telemedicineForm.watch('isActive')} onCheckedChange={(v) => telemedicineForm.setValue('isActive', v)} />
                    <div>
                      <Label className="font-semibold text-green-900">Ativar Telemedicina</Label>
                      <p className="text-xs text-green-700">Habilitar botão no frontend</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button type="submit" className="mt-6 bg-gradient-to-r from-blue-500 to-cyan-600 text-white">
                <CheckCircle className="h-4 w-4 mr-2" />Salvar
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="api-docs" className="space-y-6">
            <Alert className="border-cyan-200 bg-gradient-to-r from-cyan-50 to-blue-50">
              <Database className="h-4 w-4 text-cyan-600" />
              <AlertDescription className="text-sm text-cyan-900">
                <strong>API N8N</strong> - Endpoints para workflows consumirem
              </AlertDescription>
            </Alert>

            <Card className="border-0 shadow-xl bg-white/80">
              <CardHeader className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-t-xl">
                <CardTitle className="flex items-center gap-2"><Code className="h-5 w-5" />Endpoints</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {n8nEndpoints.map((ep, i) => {
                    const Icon = ep.icon;
                    return (
                      <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border hover:shadow-md transition-shadow">
                        <div className={`p-2 rounded-lg bg-white shadow-sm ${ep.color}`}><Icon className="h-5 w-5" /></div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 text-xs font-bold rounded ${ep.method === 'GET' ? 'bg-green-100 text-green-700' : ep.method === 'POST' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>{ep.method}</span>
                            <code className="text-sm font-mono text-gray-700">{ep.path}</code>
                          </div>
                          <p className="text-sm text-gray-600">{ep.description}</p>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => copyToClipboard(`${baseUrl}${ep.path}`, ep.description)}><Copy className="h-4 w-4" /></Button>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-900">
                    <strong>🔐 Autenticação:</strong> Header <code className="bg-yellow-100 px-1 rounded">X-API-Key: sua_chave</code>
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}
