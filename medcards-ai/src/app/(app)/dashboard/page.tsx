import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Target,
  Flame,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Trophy,
  ArrowRight,
  Swords,
  Award,
  Brain,
  Heart,
  Activity,
} from "lucide-react"

// Mock data - in production this would come from Supabase
const mockStats = {
  totalCases: 127,
  successRate: 72,
  currentStreak: 5,
  avgTimePerCase: 145,
  level: 8,
  xp: 2340,
  xpToNextLevel: 3200,
}

const mockSpecialties = [
  { name: "Cardiologia", attempts: 45, successRate: 78, trend: "improving" },
  { name: "Neurologia", attempts: 32, successRate: 65, trend: "stable" },
  { name: "Pneumologia", attempts: 28, successRate: 82, trend: "improving" },
  { name: "Gastroenterologia", attempts: 22, successRate: 55, trend: "declining" },
]

const mockRecentBadges = [
  { name: "Sequencia de 5", icon: "flame", rarity: "common" },
  { name: "Velocidade Cirurgica", icon: "zap", rarity: "rare" },
]

const mockWeakAreas = [
  { specialty: "Gastroenterologia", algorithm: "Hemorragia Digestiva", successRate: 40 },
  { specialty: "Neurologia", algorithm: "AVC Isquemico", successRate: 50 },
]

function getTrendIcon(trend: string) {
  switch (trend) {
    case "improving":
      return <TrendingUp className="h-4 w-4 text-emerald-500" />
    case "declining":
      return <TrendingDown className="h-4 w-4 text-red-500" />
    default:
      return <Minus className="h-4 w-4 text-muted-foreground" />
  }
}

function getSpecialtyIcon(name: string) {
  switch (name.toLowerCase()) {
    case "cardiologia":
      return <Heart className="h-4 w-4" />
    case "neurologia":
      return <Brain className="h-4 w-4" />
    default:
      return <Activity className="h-4 w-4" />
  }
}

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Battle Dashboard</h1>
          <p className="text-muted-foreground">
            Acompanhe sua evolucao e identifique areas de foco
          </p>
        </div>
        <Button size="lg" asChild>
          <Link href="/arena">
            <Swords className="h-5 w-5" />
            Iniciar Treino
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Target className="h-5 w-5 text-emerald-500" />
              <Badge variant="success">+12 hoje</Badge>
            </div>
            <div className="text-3xl font-bold">{mockStats.totalCases}</div>
            <div className="text-sm text-muted-foreground">Casos Resolvidos</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <Badge variant={mockStats.successRate >= 70 ? "success" : "warning"}>
                {mockStats.successRate >= 70 ? "Bom" : "Melhorando"}
              </Badge>
            </div>
            <div className="text-3xl font-bold">{mockStats.successRate}%</div>
            <div className="text-sm text-muted-foreground">Taxa de Acerto</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Flame className="h-5 w-5 text-orange-500" />
              <Badge variant="info">{mockStats.currentStreak}x</Badge>
            </div>
            <div className="text-3xl font-bold">{mockStats.currentStreak}</div>
            <div className="text-sm text-muted-foreground">Sequencia Atual</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold">
              {Math.floor(mockStats.avgTimePerCase / 60)}:{String(mockStats.avgTimePerCase % 60).padStart(2, "0")}
            </div>
            <div className="text-sm text-muted-foreground">Tempo Medio</div>
          </CardContent>
        </Card>
      </div>

      {/* Level Progress */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="font-semibold">Nivel {mockStats.level}</div>
                <div className="text-sm text-muted-foreground">Residente em Treinamento</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-medium">{mockStats.xp} / {mockStats.xpToNextLevel} XP</div>
              <div className="text-sm text-muted-foreground">Proximo nivel</div>
            </div>
          </div>
          <Progress
            value={(mockStats.xp / mockStats.xpToNextLevel) * 100}
            className="h-3"
            indicatorClassName="bg-gradient-to-r from-primary to-emerald-500"
          />
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Specialties Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Desempenho por Especialidade
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockSpecialties.map((specialty) => (
                <div key={specialty.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getSpecialtyIcon(specialty.name)}
                      <span className="font-medium">{specialty.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {specialty.attempts} casos
                      </span>
                      {getTrendIcon(specialty.trend)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress
                      value={specialty.successRate}
                      className="flex-1 h-2"
                      indicatorClassName={
                        specialty.successRate >= 70
                          ? "bg-emerald-500"
                          : specialty.successRate >= 50
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }
                    />
                    <span className="text-sm font-medium w-12 text-right">
                      {specialty.successRate}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weak Areas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Areas para Focar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockWeakAreas.map((area) => (
                <div
                  key={`${area.specialty}-${area.algorithm}`}
                  className="p-4 rounded-lg bg-destructive/5 border border-destructive/20"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{area.algorithm}</span>
                    <Badge variant="destructive">{area.successRate}%</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">{area.specialty}</div>
                </div>
              ))}
              <Button variant="outline" className="w-full" asChild>
                <Link href="/arena?focus=weak">
                  Praticar Areas Fracas
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Badges */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Conquistas Recentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {mockRecentBadges.map((badge) => (
                <div
                  key={badge.name}
                  className="flex items-center gap-3 p-4 rounded-lg bg-card border"
                >
                  <div
                    className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      badge.rarity === "rare"
                        ? "bg-blue-500/20"
                        : badge.rarity === "epic"
                        ? "bg-purple-500/20"
                        : "bg-muted"
                    }`}
                  >
                    {badge.icon === "flame" ? (
                      <Flame className="h-5 w-5 text-orange-500" />
                    ) : (
                      <Target className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium">{badge.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {badge.rarity}
                    </div>
                  </div>
                </div>
              ))}
              <Button variant="ghost" className="h-auto p-4" asChild>
                <Link href="/badges" className="flex flex-col items-center gap-1">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                    <Trophy className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <span className="text-sm">Ver Todas</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
