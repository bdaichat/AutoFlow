import Link from "next/link"
import { Brain, LayoutDashboard, Swords, MessageSquare, LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/dashboard" className="flex items-center gap-2">
                <Brain className="h-6 w-6 text-emerald-500" />
                <span className="font-bold text-lg">MEDCARDS.AI</span>
              </Link>
              <nav className="hidden md:flex items-center gap-1">
                <Button variant="ghost" asChild>
                  <Link href="/dashboard" className="flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link href="/arena" className="flex items-center gap-2">
                    <Swords className="h-4 w-4" />
                    Arena
                  </Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link href="/war-room" className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    War Room
                  </Link>
                </Button>
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon">
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" asChild>
                <Link href="/">
                  <LogOut className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="flex items-center justify-around py-2">
          <Link
            href="/dashboard"
            className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-foreground"
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-xs">Dashboard</span>
          </Link>
          <Link
            href="/arena"
            className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-foreground"
          >
            <Swords className="h-5 w-5" />
            <span className="text-xs">Arena</span>
          </Link>
          <Link
            href="/war-room"
            className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-foreground"
          >
            <MessageSquare className="h-5 w-5" />
            <span className="text-xs">War Room</span>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pb-20 md:pb-0">{children}</main>
    </div>
  )
}
