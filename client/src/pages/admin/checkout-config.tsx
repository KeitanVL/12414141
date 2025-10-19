import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Save, CreditCard, CheckCircle2, XCircle, Sparkles, Shield, Link as LinkIcon, Settings } from "lucide-react";

const paymentGateways = [
  { value: 'stripe', label: 'Stripe', description: 'Gateway internacional' },
  { value: 'assas', label: 'Asaas', description: 'Gateway brasileiro' },
  { value: 'pagseguro', label: 'PagSeguro', description: 'Gateway brasileiro' },
  { value: 'mercadopago', label: 'Mercado Pago', description: 'Gateway latino-americano' },
  { value: 'paypal', label: 'PayPal', description: 'Gateway internacional' },
  { value: 'outros', label: 'Outros', description: 'Gateway customizado' },
];

const gatewayFields = {
  stripe: [
    { name: 'apiKey', label: 'Stripe API Key (Secret Key)', placeholder: 'sk_test_... ou sk_live_...', type: 'password' },
    { name: 'webhookSecret', label: 'Webhook Secret', placeholder: 'whsec_...', type: 'password' },
  ],
  assas: [
    { name: 'apiKey', label: 'Asaas API Key', placeholder: 'sua-api-key-asaas', type: 'password' },
    { name: 'walletId', label: 'Wallet ID (opcional)', placeholder: 'wallet-id', type: 'text' },
  ],
  pagseguro: [
    { name: 'email', label: 'Email PagSeguro', placeholder: 'seu@email.com', type: 'email' },
    { name: 'token', label: 'Token de Integração', placeholder: 'token-pagseguro', type: 'password' },
  ],
  mercadopago: [
    { name: 'accessToken', label: 'Access Token', placeholder: 'APP_USR-...', type: 'password' },
    { name: 'publicKey', label: 'Public Key (opcional)', placeholder: 'APP_USR-...', type: 'text' },
  ],
  paypal: [
    { name: 'clientId', label: 'Client ID', placeholder: 'paypal-client-id', type: 'text' },
    { name: 'clientSecret', label: 'Client Secret', placeholder: 'paypal-secret', type: 'password' },
  ],
  outros: [
    { name: 'apiKey', label: 'API Key / Token', placeholder: 'sua-credencial', type: 'password' },
    { name: 'apiUrl', label: 'API URL', placeholder: 'https://api.gateway.com', type: 'url' },
  ],
};

export default function CheckoutConfigPage() {
  const { toast } = useToast();
  
  const { data: configs, isLoading } = useQuery<any[]>({
    queryKey: ['/api/admin/checkout-config'],
  });

  const currentConfig = configs?.[0];

  const [selectedGateway, setSelectedGateway] = useState(currentConfig?.gatewayType || 'stripe');
  const [formData, setFormData] = useState<any>({
    gatewayType: currentConfig?.gatewayType || 'stripe',
    checkoutUrl: currentConfig?.checkoutUrl || '',
    isActive: currentConfig?.isActive ?? true,
    settings: currentConfig?.settings || {},
  });

  useEffect(() => {
    if (currentConfig) {
      setSelectedGateway(currentConfig.gatewayType);
      setFormData({
        gatewayType: currentConfig.gatewayType,
        checkoutUrl: currentConfig.checkoutUrl || '',
        isActive: currentConfig.isActive,
        settings: currentConfig.settings || {},
      });
    }
  }, [currentConfig]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('/api/admin/checkout-config', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/checkout-config'] });
      toast({
        title: "Sucesso",
        description: "Configuração de checkout criada com sucesso",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar configuração",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest(`/api/admin/checkout-config/${currentConfig.id}`, 'PATCH', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/checkout-config'] });
      toast({
        title: "Sucesso",
        description: "Configuração de checkout atualizada com sucesso",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar configuração",
        variant: "destructive",
      });
    },
  });

  const handleGatewayChange = (gateway: string) => {
    setSelectedGateway(gateway);
    setFormData({
      ...formData,
      gatewayType: gateway,
      checkoutUrl: formData.checkoutUrl,
      settings: {},
    });
  };

  const handleFieldChange = (fieldName: string, value: string) => {
    setFormData({
      ...formData,
      settings: {
        ...formData.settings,
        [fieldName]: value,
      },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.checkoutUrl) {
      toast({
        title: "Erro",
        description: "Por favor, preencha a URL da página de checkout",
        variant: "destructive",
      });
      return;
    }
    
    const requiredFields = gatewayFields[selectedGateway as keyof typeof gatewayFields];
    const missingFields = requiredFields.filter(field => !formData.settings[field.name]);
    
    if (missingFields.length > 0) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    if (currentConfig) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  const currentGatewayInfo = paymentGateways.find(g => g.value === selectedGateway);
  const currentFields = gatewayFields[selectedGateway as keyof typeof gatewayFields] || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-r from-green-200/40 to-emerald-200/40 rounded-full opacity-60 animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-48 h-48 bg-gradient-to-r from-teal-200/30 to-green-200/30 rounded-full opacity-50 animate-bounce"></div>
      <div className="absolute top-1/2 left-1/4 w-20 h-20 bg-gradient-to-r from-emerald-300/20 to-green-300/20 rounded-full animate-float"></div>

      <Navbar />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
              <CreditCard className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold">
                <span className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Configuração de Checkout
                </span>
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                Configure o gateway de pagamento para processar vendas no Cannabis Lifestyle
              </p>
            </div>
          </div>
        </div>

        {/* Status Banner */}
        {currentConfig && (
          <div className={`mb-6 p-4 rounded-xl border-2 ${
            currentConfig.isActive 
              ? 'bg-green-50 border-green-300 dark:bg-green-950/20' 
              : 'bg-gray-50 border-gray-300 dark:bg-gray-950/20'
          }`}>
            <div className="flex items-center gap-3">
              {currentConfig.isActive ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                  <div className="flex-1">
                    <p className="font-semibold text-green-900 dark:text-green-100">Gateway Ativo - {currentGatewayInfo?.label}</p>
                    <p className="text-sm text-green-700 dark:text-green-300">O sistema está processando pagamentos normalmente</p>
                  </div>
                  <Badge className="ml-auto bg-green-600 hover:bg-green-700">ATIVO</Badge>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-gray-600" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">Gateway Inativo</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">Pagamentos estão desabilitados</p>
                  </div>
                  <Badge className="ml-auto bg-gray-600 hover:bg-gray-700">INATIVO</Badge>
                </>
              )}
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Configuration Card */}
          <div className="lg:col-span-2">
            <Card className="border-2 border-green-100 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50">
                <div className="flex items-center gap-3">
                  <Settings className="w-6 h-6 text-green-600" />
                  <div>
                    <CardTitle className="text-2xl text-green-900">Configuração do Gateway</CardTitle>
                    <CardDescription className="text-green-700">
                      Escolha e configure seu gateway de pagamento preferido
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-4">
                    {/* Gateway Selector */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-green-600" />
                        Gateway de Pagamento *
                      </Label>
                      <Select value={selectedGateway} onValueChange={handleGatewayChange}>
                        <SelectTrigger className="h-12 border-green-200 focus:ring-green-500">
                          <SelectValue placeholder="Selecione o gateway" />
                        </SelectTrigger>
                        <SelectContent>
                          {paymentGateways.map((gateway) => (
                            <SelectItem key={gateway.value} value={gateway.value}>
                              <div className="flex flex-col">
                                <span className="font-medium">{gateway.label}</span>
                                <span className="text-xs text-gray-500">{gateway.description}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Checkout URL Field */}
                    <div className="space-y-2">
                      <Label htmlFor="checkoutUrl" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <LinkIcon className="w-4 h-4 text-green-600" />
                        URL da Página de Checkout *
                      </Label>
                      <Input
                        id="checkoutUrl"
                        type="url"
                        placeholder="https://checkout.seusite.com ou /paciente/checkout"
                        value={formData.checkoutUrl}
                        onChange={(e) => setFormData({ ...formData, checkoutUrl: e.target.value })}
                        className="h-12 border-green-200 focus-visible:ring-green-500 focus-visible:ring-offset-0"
                        data-testid="input-checkout-url"
                      />
                      <p className="text-xs text-gray-500">
                        URL completa ou relativa para onde os usuários serão direcionados ao clicar em "Solicitar Importação"
                      </p>
                    </div>

                    {/* Dynamic Fields based on selected gateway */}
                    {currentFields.map((field) => (
                      <div key={field.name} className="space-y-2">
                        <Label htmlFor={field.name} className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <Shield className="w-4 h-4 text-green-600" />
                          {field.label} *
                        </Label>
                        <Input
                          id={field.name}
                          type={field.type}
                          placeholder={field.placeholder}
                          value={formData.settings[field.name] || ''}
                          onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          className="h-12 border-green-200 focus-visible:ring-green-500 focus-visible:ring-offset-0"
                          data-testid={`input-${field.name}`}
                        />
                      </div>
                    ))}

                    {/* Active Toggle */}
                    <div className="flex items-center justify-between p-5 border-2 border-green-100 rounded-xl bg-green-50/50">
                      <div className="space-y-0.5">
                        <Label htmlFor="isActive" className="text-base font-semibold text-gray-900">
                          Gateway Ativo
                        </Label>
                        <p className="text-sm text-gray-600">
                          Ative ou desative o processamento de pagamentos
                        </p>
                      </div>
                      <Switch
                        id="isActive"
                        checked={formData.isActive}
                        onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                        className="data-[state=checked]:bg-green-600"
                        data-testid="switch-gateway-active"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold shadow-lg"
                    data-testid="button-save-config"
                  >
                    {(createMutation.isPending || updateMutation.isPending) ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5 mr-2" />
                        {currentConfig ? 'Atualizar Configuração' : 'Salvar Configuração'}
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Info Cards */}
          <div className="space-y-6">
            {/* Features Card */}
            <Card className="border-2 border-blue-100 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-blue-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  Funcionalidades
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-blue-800">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                    <span>Suporte para múltiplos gateways de pagamento</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                    <span>Dedução automática de estoque após compra</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                    <span>Rastreamento completo de movimentações</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                    <span>Configuração simples e flexível</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Security Tips Card */}
            <Card className="border-2 border-amber-100 shadow-lg bg-gradient-to-br from-amber-50 to-orange-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-amber-900 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-amber-600" />
                  Segurança
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-amber-800">
                  <li className="flex items-start gap-2">
                    <span className="font-semibold">•</span>
                    <span>Use credenciais de teste durante desenvolvimento</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-semibold">•</span>
                    <span>Nunca compartilhe suas credenciais de produção</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-semibold">•</span>
                    <span>Configure webhooks conforme documentação do gateway</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-semibold">•</span>
                    <span>Monitore transações regularmente</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Gateway Info Card */}
            <Card className="border-2 border-purple-100 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-purple-900 flex items-center gap-2">
                  <LinkIcon className="w-5 h-5 text-purple-600" />
                  Gateway Atual
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="p-4 bg-white rounded-lg border border-purple-100">
                    <p className="font-semibold text-purple-900 text-lg">{currentGatewayInfo?.label}</p>
                    <p className="text-sm text-purple-700">{currentGatewayInfo?.description}</p>
                  </div>
                  <p className="text-xs text-purple-600">
                    Consulte a documentação oficial do gateway para mais informações sobre integração
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
