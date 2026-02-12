import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronLeft, ChevronRight, MapPin, DollarSign, Phone, Mail } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Home() {
  const { user } = useAuth();
  const [heroIndex, setHeroIndex] = useState(0);
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    origem: "homepage" as const,
    consentimentoMarketing: false,
  });

  // Queries
  const empreendimentosQuery = trpc.empreendimentos.listar.useQuery({
    destaque: true,
    limite: 12,
  });

  const criarLeadMutation = trpc.leads.criar.useMutation({
    onSuccess: () => {
      toast.success("Lead capturado com sucesso! Entraremos em contato em breve.");
      setFormData({
        nome: "",
        email: "",
        telefone: "",
        origem: "homepage",
        consentimentoMarketing: false,
      });
    },
    onError: (error) => {
      toast.error(`Erro ao capturar lead: ${error.message}`);
    },
  });

  const empreendimentos = empreendimentosQuery.data || [];

  // Auto-rotate hero
  useEffect(() => {
    if (empreendimentos.length === 0) return;

    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % empreendimentos.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [empreendimentos.length]);

  const handleHeroNav = (direction: "prev" | "next") => {
    if (empreendimentos.length === 0) return;

    if (direction === "prev") {
      setHeroIndex((prev) =>
        prev === 0 ? empreendimentos.length - 1 : prev - 1
      );
    } else {
      setHeroIndex((prev) => (prev + 1) % empreendimentos.length);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nome || !formData.email || !formData.telefone) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    criarLeadMutation.mutate(formData);
  };

  const heroEmpreendimento = empreendimentos[heroIndex];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">I</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Imobiliário Premium</h1>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#empreendimentos" className="text-gray-600 hover:text-gray-900 font-medium">
              Empreendimentos
            </a>
            <a href="#sobre" className="text-gray-600 hover:text-gray-900 font-medium">
              Sobre
            </a>
            <a href="#contato" className="text-gray-600 hover:text-gray-900 font-medium">
              Contato
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const element = document.getElementById("contato");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Fale Conosco
            </Button>
            {user && (
              <span className="text-sm text-gray-600">
                Olá, {user.name}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {heroEmpreendimento && (
        <section className="relative h-96 md:h-[500px] overflow-hidden bg-gray-900">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-500"
            style={{
              backgroundImage: `url('${heroEmpreendimento.imagemPrincipalUrl || "https://images.unsplash.com/photo-1545324418-cc1a9a6fded0?w=1200&h=600&fit=crop"}')`,
              opacity: 0.7,
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30" />

          <div className="relative h-full flex flex-col justify-center items-center text-center text-white px-4">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              {heroEmpreendimento.nome}
            </h2>

            <div className="flex flex-col md:flex-row gap-4 md:gap-8 mb-8 text-lg">
              {heroEmpreendimento.precoInicial && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  <span>A partir de R$ {heroEmpreendimento.precoInicial}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                <span>{heroEmpreendimento.bairro}, {heroEmpreendimento.cidade}</span>
              </div>
            </div>

            <Button
              size="lg"
              className="bg-red-600 hover:bg-red-700 text-white px-8"
              onClick={() => {
                window.location.href = `/empreendimentos/${heroEmpreendimento.slug}`;
              }}
            >
              Ver Empreendimento
            </Button>
          </div>

          {/* Hero Navigation */}
          {empreendimentos.length > 1 && (
            <>
              <button
                onClick={() => handleHeroNav("prev")}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 text-white p-2 rounded-full transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={() => handleHeroNav("next")}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 text-white p-2 rounded-full transition"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Indicators */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {empreendimentos.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setHeroIndex(idx)}
                    className={`w-2 h-2 rounded-full transition ${
                      idx === heroIndex ? "bg-white w-8" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* Grid de Empreendimentos */}
      <section id="empreendimentos" className="py-16 md:py-24 bg-gray-50">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Nossos Empreendimentos
            </h2>
            <p className="text-lg text-gray-600">
              Conheça os melhores projetos imobiliários da região
            </p>
          </div>

          {empreendimentosQuery.isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-200 h-80 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {empreendimentos.map((emp) => (
                <Card
                  key={emp.id}
                  className="overflow-hidden hover:shadow-xl transition group cursor-pointer"
                  onClick={() => {
                    window.location.href = `/empreendimentos/${emp.slug}`;
                  }}
                >
                  <div className="relative h-48 overflow-hidden bg-gray-200">
                    <img
                      src={emp.imagemPrincipalUrl || "https://images.unsplash.com/photo-1545324418-cc1a9a6fded0?w=400&h=300&fit=crop"}
                      alt={emp.nome}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {emp.status === "lançamento" && "Lançamento"}
                      {emp.status === "obras" && "Em Obras"}
                      {emp.status === "entregue" && "Entregue"}
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {emp.nome}
                    </h3>

                    <div className="flex items-center gap-2 text-gray-600 mb-4">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{emp.bairro}, {emp.cidade}</span>
                    </div>

                    {emp.precoInicial && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600">A partir de</p>
                        <p className="text-2xl font-bold text-red-600">
                          R$ {emp.precoInicial}
                        </p>
                      </div>
                    )}

                    <Button
                      className="w-full bg-red-600 hover:bg-red-700 text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = `/empreendimentos/${emp.slug}`;
                      }}
                    >
                      Ver Detalhes
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Formulário de Contato */}
      <section id="contato" className="py-16 md:py-24 bg-white">
        <div className="container max-w-2xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Fale com um Consultor
            </h2>
            <p className="text-lg text-gray-600">
              Preencha o formulário abaixo e entraremos em contato em breve
            </p>
          </div>

          <Card className="p-8 border border-gray-200">
            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div>
                <Label htmlFor="nome" className="text-gray-700 font-semibold">
                  Nome Completo *
                </Label>
                <Input
                  id="nome"
                  type="text"
                  placeholder="Seu nome"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData({ ...formData, nome: e.target.value })
                  }
                  className="mt-2"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="email" className="text-gray-700 font-semibold">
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
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="telefone" className="text-gray-700 font-semibold">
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
                    className="mt-2"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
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
                <label htmlFor="consentimento" className="text-sm text-gray-600">
                  Desejo receber informações sobre empreendimentos e promoções
                </label>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold"
                disabled={criarLeadMutation.isPending}
              >
                {criarLeadMutation.isPending ? "Enviando..." : "Enviar"}
              </Button>

              <p className="text-xs text-gray-500 text-center">
                Respeitamos sua privacidade. Seus dados serão utilizados apenas para contato.
              </p>
            </form>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Imobiliário Premium</h3>
              <p className="text-gray-400 text-sm">
                Realizando sonhos através de imóveis de qualidade
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Links Rápidos</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#empreendimentos" className="hover:text-white">Empreendimentos</a></li>
                <li><a href="#sobre" className="hover:text-white">Sobre</a></li>
                <li><a href="#contato" className="hover:text-white">Contato</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contato</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>(81) 3231-1703</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>contato@imobiliario.com</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Redes Sociais</h4>
              <div className="flex gap-4">
                <a href="#" className="text-gray-400 hover:text-white">Facebook</a>
                <a href="#" className="text-gray-400 hover:text-white">Instagram</a>
                <a href="#" className="text-gray-400 hover:text-white">WhatsApp</a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2026 Imobiliário Premium. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
