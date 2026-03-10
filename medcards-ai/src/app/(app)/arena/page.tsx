"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Clock,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Flame,
  Target,
  Brain,
  ArrowRight,
} from "lucide-react"
import { formatTime, getDifficultyLabel, getDifficultyColor } from "@/lib/utils"

// Mock case data - in production this would come from the API
const mockCase = {
  id: "case-001",
  title: "Dor Toracica Aguda",
  specialty: "Cardiologia",
  difficulty: 3,
  clinicalPresentation: `Paciente masculino, 58 anos, hipertenso e diabetico, chega ao pronto-socorro com dor toracica iniciada ha 2 horas. Descreve a dor como opressiva, em regiao retroesternal, com irradiacao para braco esquerdo e mandibula. Refere sudorese fria e nauseas.

Ao exame fisico:
- PA: 150/90 mmHg
- FC: 98 bpm
- FR: 22 irpm
- SatO2: 94% em ar ambiente
- Ausculta cardiaca: RCR em 2T, sem sopros
- Ausculta pulmonar: MV+ bilateral, sem RA

ECG realizado na admissao mostra supradesnivelamento do segmento ST de 3mm em V1-V4.`,
  question:
    "Qual a conduta IMEDIATA mais apropriada para este paciente?",
  options: [
    { id: "A", text: "Solicitar troponina e aguardar resultado" },
    { id: "B", text: "Iniciar terapia de reperfusao (ICP ou trombolitico)" },
    { id: "C", text: "Prescrever AAS, clopidogrel e encaminhar para enfermaria" },
    { id: "D", text: "Solicitar ecocardiograma de urgencia" },
  ],
  correctAnswer: "B",
  explanation: `O paciente apresenta quadro classico de Infarto Agudo do Miocardio com Supradesnivelamento de ST (IAMCSST), evidenciado por:
1. Dor toracica tipica (opressiva, irradiacao, sintomas associados)
2. Supradesnivel de ST >= 1mm em derivacoes contiguas

A conduta IMEDIATA e a terapia de reperfusao, preferencialmente Intervencao Coronariana Percutanea (ICP) primaria em ate 90 minutos (tempo porta-balao) ou trombolitico em ate 30 minutos se ICP nao disponivel em tempo habil.`,
  keyConcepts: [
    "IAMCSST",
    "Tempo porta-balao",
    "Terapia de reperfusao",
    "Criterios ECG",
  ],
}

const mockHints = [
  { level: 1, text: "Observe o padrao do ECG e classifique o tipo de sindrome coronariana.", cost: 5 },
  { level: 2, text: "IAMCSST requer tratamento emergencial. Qual o objetivo principal?", cost: 10 },
  { level: 3, text: "O tempo e crucial. Pense em 'tempo e musculo'.", cost: 20 },
]

type Phase = "case" | "result"

export default function ArenaPage() {
  const [phase, setPhase] = useState<Phase>("case")
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [hintsUsed, setHintsUsed] = useState<number[]>([])
  const [showHint, setShowHint] = useState<number | null>(null)
  const [streak, setStreak] = useState(5)

  // Timer
  useEffect(() => {
    if (phase !== "case") return
    const interval = setInterval(() => {
      setTimeElapsed((t) => t + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [phase])

  const handleSelectAnswer = (answerId: string) => {
    if (phase !== "case") return
    setSelectedAnswer(answerId)
  }

  const handleSubmit = () => {
    if (!selectedAnswer) return
    setPhase("result")
  }

  const handleUseHint = (level: number) => {
    if (hintsUsed.includes(level)) {
      setShowHint(showHint === level ? null : level)
      return
    }
    setHintsUsed([...hintsUsed, level])
    setShowHint(level)
  }

  const handleNextCase = () => {
    // Reset state for next case
    setPhase("case")
    setSelectedAnswer(null)
    setTimeElapsed(0)
    setHintsUsed([])
    setShowHint(null)
    // In production, this would fetch the next case
  }

  const isCorrect = selectedAnswer === mockCase.correctAnswer

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header Stats */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="font-mono font-medium">{formatTime(timeElapsed)}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20">
            <Flame className="h-4 w-4 text-orange-500" />
            <span className="font-medium text-orange-500">{streak}x</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{mockCase.specialty}</Badge>
          <Badge variant="outline" className={getDifficultyColor(mockCase.difficulty)}>
            {getDifficultyLabel(mockCase.difficulty)}
          </Badge>
        </div>
      </div>

      {phase === "case" ? (
        <>
          {/* Clinical Case */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                {mockCase.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none">
                <p className="whitespace-pre-line text-muted-foreground leading-relaxed">
                  {mockCase.clinicalPresentation}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Question */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">{mockCase.question}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockCase.options.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleSelectAnswer(option.id)}
                    className={`w-full p-4 rounded-lg border text-left transition-all ${
                      selectedAnswer === option.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-muted-foreground"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`h-6 w-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selectedAnswer === option.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground"
                        }`}
                      >
                        <span className="text-sm font-medium">{option.id}</span>
                      </div>
                      <span className="text-sm">{option.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Hints */}
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Lightbulb className="h-4 w-4" />
                Dicas (custo em pontos)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {mockHints.map((hint) => (
                  <Button
                    key={hint.level}
                    variant={hintsUsed.includes(hint.level) ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => handleUseHint(hint.level)}
                  >
                    Dica {hint.level} (-{hint.cost} pts)
                  </Button>
                ))}
              </div>
              {showHint !== null && (
                <div className="mt-4 p-3 rounded-lg bg-muted/50 border animate-fade-in">
                  <p className="text-sm text-muted-foreground">
                    {mockHints.find((h) => h.level === showHint)?.text}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button
            size="lg"
            className="w-full"
            disabled={!selectedAnswer}
            onClick={handleSubmit}
          >
            Confirmar Resposta
            <ChevronRight className="h-4 w-4" />
          </Button>
        </>
      ) : (
        /* Result Phase */
        <div className="animate-slide-up">
          {/* Result Header */}
          <Card
            className={`mb-6 border-2 ${
              isCorrect ? "border-emerald-500/50 bg-emerald-500/5" : "border-red-500/50 bg-red-500/5"
            }`}
          >
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                {isCorrect ? (
                  <div className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                  </div>
                ) : (
                  <div className="h-16 w-16 rounded-full bg-red-500/20 flex items-center justify-center">
                    <XCircle className="h-8 w-8 text-red-500" />
                  </div>
                )}
                <div>
                  <h2 className={`text-2xl font-bold ${isCorrect ? "text-emerald-500" : "text-red-500"}`}>
                    {isCorrect ? "Resposta Correta!" : "Resposta Incorreta"}
                  </h2>
                  <p className="text-muted-foreground">
                    {isCorrect
                      ? `Excelente! Voce respondeu em ${formatTime(timeElapsed)}`
                      : `A resposta correta era: ${mockCase.correctAnswer}`}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Points Earned */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Target className="h-5 w-5 text-primary" />
                  <span className="font-medium">Pontos Ganhos</span>
                </div>
                <div className="text-2xl font-bold text-emerald-500">
                  +{isCorrect ? 100 - hintsUsed.reduce((acc, h) => acc + mockHints[h - 1].cost, 0) : 10}
                </div>
              </div>
              {hintsUsed.length > 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  (-{hintsUsed.reduce((acc, h) => acc + mockHints[h - 1].cost, 0)} pontos por dicas usadas)
                </p>
              )}
            </CardContent>
          </Card>

          {/* Explanation */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Explicacao</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {mockCase.explanation}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {mockCase.keyConcepts.map((concept) => (
                  <Badge key={concept} variant="secondary">
                    {concept}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Next Case Button */}
          <Button size="lg" className="w-full" onClick={handleNextCase}>
            Proximo Caso
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
