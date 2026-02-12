import { useState } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  DollarSign,
  Home,
  Maximize2,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function EmpreendimentoDetalhe() {
  const [, params] = useRoute("/empreendimentos/:slug");
  const [galeryIndex, setGaleryIndex] = useState(0);
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    consentimentoMarketing: false,
  });

  const slug = params?.slug as string;

  // Queries
  const empreendimentoQuery = trpc.empreendimentos.obterPorSlug.useQuery(
    { slug },
    { enabled: !!slug }
  );

  const criarLeadMutation = trpc.leads.criar.useMutation({
    onSuccess: () => {
      toast.success("Interesse registrado! Entraremos em contato em breve.");
      setFormData({
        nome: "",
        email: "",
        telefone: "",
        consentimentoMarketing: false,
      });
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  const empreendimento = empreendimentoQuery.data;
  const galeria = empreendimento?.galeriaImagens || [];

  const handleGaleryNav = (direction: "prev" | "next") => {
    if (galeria.length === 0) return;

    if (direction === "prev") {
      setGaleryIndex((prev) => (prev === 0 ? galeria.length - 1 : prev - 1));
    } else {
      setGaleryIndex((prev) => (prev + 1) % galeria.length);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nome || !formData.email || !formData.telefone) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    criarLeadMutation.mutate({
      ...formData,
      empreendimentoId: empreendimento?.id,
      origem: "empreendimento",
      campanha: empreendimento?.nome,
    });
  };

  if (empreendimentoQuery.isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-red-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando empreendimento...</p>
        </div>
      </div>
    );
  }

  if (empreendimentoQuery.isError || !empreendimento) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Empreendimento não encontrado
          </h1>
          <Button
            onClick={() => (window.location.href = "/")}
            className="bg-red-600 hover:bg-red-700"
          >
            Voltar para Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => (window.location.href = "/")}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-5 h-5" />
            Voltar
          </Button>
          <h1 className="text-xl font-bold text-gray-900">{empreendimento.nome}</h1>
          <div className="w-20" />
        </div>
      </header>

      {/* Galeria Principal */}
      <section className="relative h-96 md:h-[500px] overflow-hidden bg-gray-900">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-500"
          style={{
            backgroundImage: `url('${
              galeria[galeryIndex]?.url ||
              empreendimento.imagemPrincipalUrl ||
              "https://images.unsplash.com/photo-1545324418-cc1a9a6fded0?w=1200&h=600&fit=crop"
            }')`,
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-black/20" />

        {/* Galeria Navigation */}
        {galeria.length > 1 && (
          <>
            <button
              onClick={() => handleGaleryNav("prev")}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 text-white p-2 rounded-full transition"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => handleGaleryNav("next")}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 text-white p-2 rounded-full transition"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {galeria.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setGaleryIndex(idx)}
                  className={`w-2 h-2 rounded-full transition ${
                    idx === galeryIndex ? "bg-white w-8" : "bg-white/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Status Badge */}
        <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-full font-semibold">
          {empreendimento.status === "lançamento" && "🚀 Lançamento"}
          {empreendimento.status === "obras" && "🏗️ Em Obras"}
          {empreendimento.status === "entregue" && "✓ Entregue"}
        </div>
      </section>

      <div className="container max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Conteúdo Principal */}
          <div className="lg:col-span-2">
            {/* Informações Básicas */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                {empreendimento.nome}
              </h1>

              <div className="flex flex-wrap gap-6 mb-6">
                {empreendimento.precoInicial && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Preço Inicial</p>
                    <p className="text-2xl font-bold text-red-600">
                      R$ {empreendimento.precoInicial}
                    </p>
                  </div>
                )}

                {empreendimento.parcelaInicial && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Parcelas a partir de</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R$ {empreendimento.parcelaInicial}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-sm text-gray-600 mb-1">Localização</p>
                  <div className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                    <MapPin className="w-5 h-5 text-red-600" />
                    {empreendimento.bairro}, {empreendimento.cidade}
                  </div>
                </div>
              </div>
            </div>

            {/* Descrição */}
            {empreendimento.descricaoCompleta && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Sobre o Empreendimento
                </h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {empreendimento.descricaoCompleta}
                </p>
              </div>
            )}

            {/* Detalhes */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Detalhes</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {empreendimento.totalUnidades && (
                  <Card className="p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-2">
                      <Home className="w-5 h-5 text-red-600" />
                      <p className="text-sm text-gray-600">Total de Unidades</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {empreendimento.totalUnidades}
                    </p>
                  </Card>
                )}

                {empreendimento.unidadesDisponiveis && (
                  <Card className="p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-2">
                      <Home className="w-5 h-5 text-red-600" />
                      <p className="text-sm text-gray-600">Disponíveis</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {empreendimento.unidadesDisponiveis}
                    </p>
                  </Card>
                )}

                {empreendimento.areaPrivativa && (
                  <Card className="p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-2">
                      <Maximize2 className="w-5 h-5 text-red-600" />
                      <p className="text-sm text-gray-600">Área Privativa</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {empreendimento.areaPrivativa} m²
                    </p>
                  </Card>
                )}

                {empreendimento.areaComum && (
                  <Card className="p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-2">
                      <Maximize2 className="w-5 h-5 text-red-600" />
                      <p className="text-sm text-gray-600">Área Comum</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {empreendimento.areaComum} m²
                    </p>
                  </Card>
                )}
              </div>
            </div>

            {/* Mapa (Placeholder) */}
            {empreendimento.latitude && empreendimento.longitude && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Localização no Mapa
                </h2>
                <div className="w-full h-80 bg-gray-200 rounded-lg flex items-center justify-center">
                  <p className="text-gray-600">
                    Mapa interativo: {empreendimento.latitude}, {empreendimento.longitude}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Formulário de Contato */}
          <div className="lg:col-span-1">
            <Card className="p-6 border border-gray-200 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Tenha Mais Informações
              </h3>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="nome" className="text-gray-700 font-semibold text-sm">
                    Nome *
                  </Label>
                  <Input
                    id="nome"
                    type="text"
                    placeholder="Seu nome"
                    value={formData.nome}
                    onChange={(e) =>
                      setFormData({ ...formData, nome: e.target.value })
                    }
                    className="mt-1"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="text-gray-700 font-semibold text-sm">
                    Email *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="mt-1"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="telefone" className="text-gray-700 font-semibold text-sm">
                    Telefone *
                  </Label>
                  <Input
                    id="telefone"
                    type="tel"
                    placeholder="(81) 99999-9999"
                    value={formData.telefone}
                    onChange={(e) =>
                      setFormData({ ...formData, telefone: e.target.value })
                    }
                    className="mt-1"
                    required
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="consentimento"
                    checked={formData.consentimentoMarketing}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        consentimentoMarketing: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <label htmlFor="consentimento" className="text-xs text-gray-600">
                    Desejo receber informações
                  </label>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold"
                  disabled={criarLeadMutation.isPending}
                >
                  {criarLeadMutation.isPending ? "Enviando..." : "Solicitar Informações"}
                </Button>
              </form>

              {/* Contato Direto */}
              <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                <a
                  href="tel:+558132311703"
                  className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
                >
                  <Phone className="w-5 h-5 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-600">Ligar</p>
                    <p className="font-semibold text-gray-900">(81) 3231-1703</p>
                  </div>
                </a>

                <a
                  href="https://wa.me/558132311703"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg bg-green-50 hover:bg-green-100 transition"
                >
                  <MessageCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-xs text-gray-600">WhatsApp</p>
                    <p className="font-semibold text-gray-900">Enviar Mensagem</p>
                  </div>
                </a>

                <a
                  href="mailto:contato@imobiliario.com"
                  className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition"
                >
                  <Mail className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-gray-600">Email</p>
                    <p className="font-semibold text-gray-900">Enviar Email</p>
                  </div>
                </a>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
