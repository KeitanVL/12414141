import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { CheckCircle, FileText, Calendar, ExternalLink, Clock, Shield, Users, AlertTriangle, Sparkles, Zap } from "lucide-react";

export default function AnvisaPage() {
  const openAnvisaPortal = () => {
    window.open('https://www.gov.br/pt-br/servicos/solicitar-autorizacao-para-importacao-excepcional-de-produtos-a-base-de-canabidiol', '_blank');
  };

  const openGovBrAccount = () => {
    window.open('https://sso.acesso.gov.br/', '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
      <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-r from-green-200 to-emerald-200 rounded-full opacity-20"></div>
      <div className="absolute bottom-10 right-10 w-48 h-48 bg-gradient-to-r from-teal-200 to-green-200 rounded-full opacity-15"></div>
      
      <Navbar />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-6 py-2 rounded-full border border-green-200 shadow-lg mb-8">
            <Shield className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-700">Autorização Regulatória</span>
          </div>
          <h1 className="text-5xl lg:text-6xl font-bold mb-8 leading-tight">
            <span className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Autorização ANVISA
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            Processo simplificado e 100% online para obter sua autorização ANVISA
          </p>
        </div>

        {/* Alert Box */}
        <div className="mb-12 max-w-4xl mx-auto">
          <Card className="border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 shadow-xl hover:shadow-2xl transition-all group cursor-pointer">
            <CardContent className="p-8">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl group-hover:rotate-12 transition-transform">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-bold text-green-900 mb-2 text-xl group-hover:text-green-800 transition-colors">Fazemos todo o processo para você</h3>
                  <p className="text-green-800 text-lg leading-relaxed">
                    Nossa equipe cuida de toda a documentação e submissão junto à ANVISA. Você só precisa fornecer os documentos básicos.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA Principal */}
        <div className="mb-16 max-w-2xl mx-auto">
          <Card className="shadow-2xl bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-3xl transition-all group cursor-pointer">
            <CardContent className="p-10 text-center">
              <h2 className="text-3xl font-bold mb-6 text-white group-hover:scale-105 transition-transform">Acesse o Portal da ANVISA</h2>
              <p className="mb-8 text-white text-lg leading-relaxed">
                Caso prefira, você pode acessar diretamente o portal da ANVISA para acompanhar seu processo
              </p>
              <Button 
                onClick={openAnvisaPortal}
                size="lg"
                className="bg-white text-green-600 hover:bg-green-50 font-bold px-10 py-5 text-lg rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all group"
                data-testid="button-anvisa-portal"
              >
                <ExternalLink className="mr-3 h-6 w-6" />
                Portal ANVISA
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Processo Passo a Passo */}
        <div className="mb-16">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">Como Funciona o Processo</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "1",
                title: "Prescrição Médica",
                description: "Consulta com médico especializado",
                icon: <FileText className="h-6 w-6" />,
                status: "30 minutos",
                action: () => window.location.href = '/consulta',
                gradient: "from-green-500 to-emerald-500"
              },
              {
                step: "2", 
                title: "Conta Gov.br",
                description: "Criar conta gratuita no governo",
                icon: <Users className="h-6 w-6" />,
                status: "5 minutos",
                action: () => window.open('https://sso.acesso.gov.br/', '_blank'),
                gradient: "from-emerald-500 to-teal-500"
              },
              {
                step: "3",
                title: "Submissão ANVISA",
                description: "Enviamos toda documentação",
                icon: <CheckCircle className="h-6 w-6" />,
                status: "Imediato",
                action: openAnvisaPortal,
                gradient: "from-emerald-500 to-teal-500"
              },
              {
                step: "4",
                title: "Autorização",
                description: "Aprovação na hora",
                icon: <Calendar className="h-6 w-6" />,
                status: "Na hora",
                action: () => window.location.href = '/rastreamento',
                gradient: "from-teal-500 to-green-500"
              }
            ].map((item, index) => (
              <Card 
                key={index} 
                className="text-center hover:shadow-lg transition-all hover:scale-105 cursor-pointer group"
                onClick={item.action}
                data-testid={`card-step-${item.step}`}
              >
                <CardContent className="p-6">
                  <div className={`w-14 h-14 bg-gradient-to-r ${item.gradient} rounded-2xl flex items-center justify-center text-gray-900 font-bold text-xl mx-auto mb-4 group-hover:scale-110 group-hover:rotate-6 transition-transform shadow-lg`}>
                    {item.step}
                  </div>
                  <div className="text-green-600 mb-3 flex justify-center group-hover:text-teal-600 transition-colors">
                    {item.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                  <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                    {item.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Documentos & Prazo */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <Card className="border-2 border-gray-200 bg-white backdrop-blur-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-900">
                <FileText className="h-5 w-5 text-green-600" />
                Documentos Necessários
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {[
                  { title: "Prescrição Médica", desc: "Contendo nome do produto, posologia e tempo de tratamento" },
                  { title: "Documento de Identidade", desc: "RG ou CNH válidos (cópia digital)" },
                  { title: "Comprovante de Residência", desc: "Conta de luz, água, telefone ou extrato bancário recente" },
                  { title: "Conta gov.br", desc: "Cadastro único federal para acesso aos serviços" }
                ].map((doc, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white hover:bg-gray-50 transition-colors">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-gray-900">{doc.title}</h4>
                      <p className="text-sm text-gray-600">{doc.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-gray-200 bg-white backdrop-blur-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-900">
                <Clock className="h-5 w-5 text-teal-400" />
                Prazo e Validade
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-teal-500/10 rounded-lg border border-teal-400/30">
                <div className="flex items-center gap-3 mb-3">
                  <Zap className="h-6 w-6 text-teal-400" />
                  <h4 className="font-semibold text-gray-900">Aprovação Rápida</h4>
                </div>
                <p className="text-gray-600 text-sm">Autorização sai na hora após submissão completa</p>
              </div>
              <div className="p-4 bg-emerald-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-3 mb-3">
                  <Calendar className="h-6 w-6 text-green-600" />
                  <h4 className="font-semibold text-gray-900">Validade da Autorização</h4>
                </div>
                <p className="text-gray-600 text-sm">A autorização é válida por até 2 anos ou conforme prescrição médica</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA Final */}
        <div className="text-center">
          <Button
            onClick={openGovBrAccount}
            size="lg"
            className="bg-gray-50 backdrop-blur-md text-gray-900 border-2 border-gray-300 hover:bg-white/20 font-bold px-12 py-6 text-lg rounded-full shadow-xl hover:shadow-2xl transition-all"
            data-testid="button-gov-br"
          >
            <Shield className="mr-3 h-6 w-6" />
            Criar Conta Gov.br
          </Button>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
