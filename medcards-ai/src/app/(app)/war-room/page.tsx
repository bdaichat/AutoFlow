"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Send,
  Brain,
  User,
  Sparkles,
  RefreshCcw,
  BookOpen,
  Target,
  TrendingUp,
} from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const initialMessages: Message[] = [
  {
    id: "1",
    role: "assistant",
    content: `Ola! Sou seu tutor AI pessoal. Estou aqui para ajudar voce a se preparar para a residencia medica.

Com base no seu progresso recente, notei que voce tem se saido muito bem em Cardiologia (78% de acerto), mas pode melhorar em Gastroenterologia (55% de acerto).

Como posso ajudar voce hoje? Posso:
- Explicar conceitos clinicos especificos
- Revisar casos que voce errou
- Criar um plano de estudos personalizado
- Discutir estrategias para a prova`,
    timestamp: new Date(),
  },
]

const quickActions = [
  { icon: BookOpen, label: "Revisar ultimos erros", prompt: "Quero revisar os casos que errei recentemente" },
  { icon: Target, label: "Meus pontos fracos", prompt: "Quais sao minhas areas mais fracas?" },
  { icon: TrendingUp, label: "Plano de estudos", prompt: "Crie um plano de estudos para esta semana" },
]

export default function WarRoomPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // Simulate AI response - in production this would call the Claude API
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: getSimulatedResponse(input.trim()),
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])
      setIsLoading(false)
    }, 1500)
  }

  const handleQuickAction = (prompt: string) => {
    setInput(prompt)
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleNewChat = () => {
    setMessages(initialMessages)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            War Room
          </h1>
          <p className="text-sm text-muted-foreground">
            Seu tutor AI pessoal com memoria da sua jornada
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleNewChat}>
          <RefreshCcw className="h-4 w-4" />
          Nova Conversa
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mb-4">
        {quickActions.map((action) => (
          <Button
            key={action.label}
            variant="outline"
            size="sm"
            onClick={() => handleQuickAction(action.prompt)}
            className="text-xs"
          >
            <action.icon className="h-3 w-3" />
            {action.label}
          </Button>
        ))}
      </div>

      {/* Chat Messages */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback
                  className={
                    message.role === "assistant"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }
                >
                  {message.role === "assistant" ? (
                    <Sparkles className="h-4 w-4" />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </AvatarFallback>
              </Avatar>
              <div
                className={`flex-1 max-w-[80%] ${
                  message.role === "user" ? "text-right" : ""
                }`}
              >
                <div
                  className={`inline-block p-3 rounded-lg ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {message.timestamp.toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  <Sparkles className="h-4 w-4 animate-pulse" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="inline-block p-3 rounded-lg bg-muted">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce delay-100" />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce delay-200" />
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </CardContent>

        {/* Input Area */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua pergunta..."
              className="min-h-[44px] max-h-32 resize-none"
              rows={1}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Pressione Enter para enviar, Shift+Enter para nova linha
          </p>
        </div>
      </Card>
    </div>
  )
}

// Simulated responses for demo - in production this would use the Claude API
function getSimulatedResponse(input: string): string {
  const inputLower = input.toLowerCase()

  if (inputLower.includes("errei") || inputLower.includes("erros")) {
    return `Analisando seus ultimos casos...

Voce errou 3 casos nos ultimos 7 dias:

1. **Hemorragia Digestiva Alta** (Gastroenterologia)
   - Confundiu indicacao de endoscopia de urgencia vs eletiva
   - Sugestao: Revisar criterios de Rockall e Blatchford

2. **AVC Isquemico** (Neurologia)
   - Erro na janela terapeutica para trombolitico
   - Sugestao: Memorizar os criterios de inclusao/exclusao

3. **Cetoacidose Diabetica** (Endocrinologia)
   - Confundiu priorizacao de tratamento
   - Sugestao: Revisar protocolo ABC da CAD

Quer que eu explique algum desses casos em detalhes?`
  }

  if (inputLower.includes("fracas") || inputLower.includes("fraco") || inputLower.includes("dificuldade")) {
    return `Baseado nos seus ultimos 50 casos, suas areas mais fracas sao:

1. **Gastroenterologia** - 55% de acerto
   - Principal dificuldade: Hemorragia digestiva
   - Algoritmos clinicos relacionados

2. **Neurologia** - 65% de acerto
   - Principal dificuldade: AVC agudo
   - Decisoes de tratamento de urgencia

3. **Nefrologia** - 68% de acerto
   - Principal dificuldade: Disturbios hidroeletroliticos
   - Calculos de correcao

**Recomendacao:** Sugiro focar em Gastroenterologia esta semana, fazendo pelo menos 5 casos por dia nessa area. Quer que eu selecione casos especificos para voce praticar?`
  }

  if (inputLower.includes("plano") || inputLower.includes("estudos") || inputLower.includes("semana")) {
    return `Aqui esta seu plano de estudos personalizado para esta semana:

**Segunda-feira**
- 10 casos de Gastroenterologia (foco em HDA)
- Revisar protocolo de HDA

**Terca-feira**
- 10 casos de Neurologia (foco em AVC)
- Estudar janelas terapeuticas

**Quarta-feira**
- 10 casos variados (revisao)
- Simulado cronometrado

**Quinta-feira**
- 10 casos de Cardiologia (manter forca)
- Revisar erros da semana

**Sexta-feira**
- 10 casos de Pediatria (area nova)
- Expandir conhecimentos

**Sabado**
- Simulado completo (30 casos)
- Analise de desempenho

**Domingo**
- Descanso ativo
- Revisao leve dos pontos fracos

Esse plano equilibra suas areas fracas com manutencao das fortes. Quer ajustar algo?`
  }

  return `Entendi sua pergunta sobre "${input.substring(0, 50)}${input.length > 50 ? '...' : ''}".

Como seu tutor AI, posso ajudar de varias formas:

1. **Explicar conceitos clinicos** - Posso detalhar qualquer topico medico
2. **Analisar seu desempenho** - Ver padroes nos seus erros e acertos
3. **Criar exercicios** - Gerar casos similares aos que voce tem dificuldade
4. **Estrategias de prova** - Dicas para otimizar seu tempo e raciocinio

O que especificamente voce gostaria de explorar?`
}
