import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Brain,
  Target,
  Zap,
  Trophy,
  ArrowRight,
  BookOpen,
  MessageSquare,
  TrendingUp,
} from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-emerald-500/10" />
        <div className="container mx-auto px-4 py-24 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
              <Brain className="h-4 w-4" />
              <span className="text-sm font-medium">
                Preparacao com IA Adaptativa
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
              Sua aprovacao na{" "}
              <span className="text-emerald-500">residencia medica</span> comeca
              aqui
            </h1>
            <p className="text-xl text-muted-foreground mb-8 text-pretty">
              Casos clinicos personalizados, feedback inteligente em tempo real
              e um tutor AI que conhece suas necessidades. Preparacao
              estrategica para REVALIDA e provas de residencia.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <Link href="/login">
                  Comecar Agora
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild>
                <Link href="#features">Conhecer a Plataforma</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y bg-card">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "4,300+", label: "Casos Clinicos" },
              { value: "15+", label: "Especialidades" },
              { value: "92%", label: "Taxa de Aprovacao" },
              { value: "24/7", label: "Tutor AI Disponivel" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-emerald-500">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Tres Ferramentas Poderosas
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Tudo que voce precisa para dominar casos clinicos e garantir sua
              aprovacao
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Battle Dashboard</h3>
                <p className="text-muted-foreground">
                  Metricas de competencia em tempo real. Veja sua evolucao por
                  especialidade, identifique pontos fracos e acompanhe seu
                  progresso.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-emerald-500/50 transition-colors">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
                  <BookOpen className="h-6 w-6 text-emerald-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Training Arena</h3>
                <p className="text-muted-foreground">
                  Casos clinicos adaptativos selecionados por IA. Cada caso e
                  escolhido especificamente para suas necessidades de
                  aprendizado.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-blue-500/50 transition-colors">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4">
                  <MessageSquare className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">War Room</h3>
                <p className="text-muted-foreground">
                  Tutor AI pessoal com memoria completa da sua jornada. Tire
                  duvidas, receba orientacoes e estrategias personalizadas.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Como Funciona
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Um sistema inteligente que evolui com voce
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                icon: Target,
                title: "Avaliacao Inicial",
                description:
                  "O sistema identifica seu nivel atual em cada especialidade",
              },
              {
                icon: Brain,
                title: "Selecao Adaptativa",
                description:
                  "IA escolhe casos que maximizam seu aprendizado",
              },
              {
                icon: Zap,
                title: "Feedback Instantaneo",
                description:
                  "Analise detalhada do seu raciocinio clinico apos cada caso",
              },
              {
                icon: Trophy,
                title: "Evolucao Continua",
                description:
                  "Acompanhe seu progresso e conquiste badges de maestria",
              },
            ].map((step, index) => (
              <div key={step.title} className="text-center">
                <div className="relative">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <step.icon className="h-8 w-8 text-primary" />
                  </div>
                  <div className="absolute top-0 right-0 h-8 w-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Pronto para comecar?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Junte-se a milhares de medicos que ja estao usando MEDCARDS.AI
              para conquistar a aprovacao na residencia.
            </p>
            <Button size="xl" asChild>
              <Link href="/login">
                Criar Conta Gratuita
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-emerald-500" />
              <span className="font-bold">MEDCARDS.AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2025 MEDCARDS.AI. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
