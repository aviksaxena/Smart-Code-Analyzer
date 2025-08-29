"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CodeAnalyzer } from "@/components/code-analyzer"
import { Code2 } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <Code2 className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-balance">Code Validator</h1>
                <p className="text-sm text-muted-foreground">Simple Code Analysis Tool</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="py-12 bg-gradient-to-br from-background via-card/30 to-accent/5">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-4xl font-bold mb-4 text-balance">Validate Your Code</h2>
            <p className="text-lg text-muted-foreground mb-8 text-pretty">
              Select your programming language, paste your code, and get instant feedback on correctness and issues.
            </p>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code2 className="h-5 w-5" />
                Code Validator
              </CardTitle>
              <CardDescription>Select your language and paste your code for validation</CardDescription>
            </CardHeader>
            <CardContent>
              <CodeAnalyzer />
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t mt-16 py-8 bg-card/30">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="text-sm">Simple Code Validation Tool • Python, Java, JavaScript, C & C++</p>
        </div>
      </footer>
    </div>
  )
}
