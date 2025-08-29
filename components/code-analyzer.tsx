"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Play, AlertTriangle, CheckCircle, Info, Lightbulb } from "lucide-react"

interface CodeAnalyzerProps {
  showDemo?: boolean
  onDemoShown?: () => void
}

export function CodeAnalyzer({ showDemo, onDemoShown }: CodeAnalyzerProps) {
  const [code, setCode] = useState("")
  const [language, setLanguage] = useState("javascript")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [results, setResults] = useState<any>(null)

  const demoCode = {
    javascript: `function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}

const items = [
  { name: "Book", price: 15.99 },
  { name: "Pen", price: 2.50 }
];

console.log(calculateTotal(items));`,
    python: `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

# Calculate first 10 fibonacci numbers
for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")`,
    java: `public class Calculator {
    public int divide(int a, int b) {
        return a / b; // Potential division by zero
    }
    
    public static void main(String[] args) {
        Calculator calc = new Calculator();
        System.out.println(calc.divide(10, 0));
    }
}`,
    cpp: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers;
    numbers.push_back(1);
    numbers.push_back(2);
    numbers.push_back(3);
    
    for(int i = 0; i <= numbers.size(); i++) {
        std::cout << numbers[i] << std::endl; // Buffer overflow risk
    }
    
    return 0;
}`,
    c: `#include <stdio.h>
#include <stdlib.h>

int main() {
    int *ptr = malloc(sizeof(int) * 10);
    
    for(int i = 0; i < 10; i++) {
        ptr[i] = i * 2;
    }
    
    printf("Values: ");
    for(int i = 0; i < 10; i++) {
        printf("%d ", ptr[i]);
    }
    
    // Memory leak - forgot to free(ptr)
    return 0;
}`,
  }

  useEffect(() => {
    if (showDemo && onDemoShown) {
      const currentDemoCode = demoCode[language as keyof typeof demoCode] || demoCode.javascript
      setCode(currentDemoCode)
      onDemoShown()
      // Auto-analyze the demo code
      setTimeout(() => {
        analyzeCode()
      }, 500)
    }
  }, [showDemo, language])

  const analyzeCode = async () => {
    if (!code.trim()) return

    setIsAnalyzing(true)
    console.log("[v0] Starting code analysis for language:", language)

    // Simulate analysis delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const mockResults = {
      javascript: {
        score: 75,
        issues: [
          { type: "warning", message: "Consider using const instead of let for variables that don't change", line: 2 },
          { type: "info", message: "Use array methods like reduce() for better functional programming", line: 3 },
          { type: "warning", message: "Function lacks input validation", line: 1 },
        ],
        suggestions: [
          "Use array.reduce() instead of manual loop for better readability",
          "Add input validation to prevent runtime errors",
          "Consider using arrow functions for modern JavaScript",
          "Add JSDoc comments for better documentation",
        ],
        complexity: "Medium",
        maintainability: "Good",
        linesAnalyzed: code.split("\n").length,
      },
      python: {
        score: 65,
        issues: [
          { type: "error", message: "Inefficient recursive implementation without memoization", line: 2 },
          { type: "warning", message: "Consider adding type hints for better code documentation", line: 1 },
          { type: "info", message: "Function could benefit from docstring", line: 1 },
        ],
        suggestions: [
          "Use memoization or iterative approach for fibonacci calculation",
          "Add type hints: def fibonacci(n: int) -> int",
          "Consider using lru_cache decorator for automatic memoization",
          "Add docstrings to explain function purpose",
        ],
        complexity: "High",
        maintainability: "Fair",
        linesAnalyzed: code.split("\n").length,
      },
      java: {
        score: 45,
        issues: [
          { type: "error", message: "Division by zero will cause ArithmeticException", line: 3 },
          { type: "warning", message: "Method should validate input parameters", line: 2 },
          { type: "warning", message: "Missing proper exception handling", line: 7 },
        ],
        suggestions: [
          "Add input validation to check for zero divisor",
          "Use try-catch blocks for exception handling",
          "Consider returning Optional<Integer> for safer null handling",
          "Add proper logging for debugging",
        ],
        complexity: "Low",
        maintainability: "Poor",
        linesAnalyzed: code.split("\n").length,
      },
      cpp: {
        score: 40,
        issues: [
          { type: "error", message: "Buffer overflow: loop condition allows out-of-bounds access", line: 8 },
          { type: "warning", message: "Using raw loops instead of range-based for loop", line: 8 },
          { type: "info", message: "Consider using std::array for fixed-size containers", line: 5 },
        ],
        suggestions: [
          "Use i < numbers.size() instead of i <= numbers.size()",
          "Prefer range-based for loops: for(const auto& num : numbers)",
          "Consider using std::array for compile-time size checking",
          "Add bounds checking for safer array access",
        ],
        complexity: "Medium",
        maintainability: "Fair",
        linesAnalyzed: code.split("\n").length,
      },
      c: {
        score: 50,
        issues: [
          { type: "error", message: "Memory leak: allocated memory not freed", line: 5 },
          { type: "warning", message: "Missing null pointer check after malloc", line: 5 },
          { type: "info", message: "Consider using safer memory management patterns", line: 5 },
        ],
        suggestions: [
          "Always call free() for every malloc()",
          "Check if malloc() returns NULL before using pointer",
          "Consider using RAII patterns or smart pointers in C++",
          "Add error handling for memory allocation failures",
        ],
        complexity: "Medium",
        maintainability: "Fair",
        linesAnalyzed: code.split("\n").length,
      },
    }

    const result = mockResults[language as keyof typeof mockResults] || mockResults.javascript
    setResults(result)
    setIsAnalyzing(false)
    console.log("[v0] Analysis complete, score:", result.score)
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="javascript">JavaScript</SelectItem>
            <SelectItem value="python">Python</SelectItem>
            <SelectItem value="java">Java</SelectItem>
            <SelectItem value="cpp">C++</SelectItem>
            <SelectItem value="c">C</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={analyzeCode} disabled={!code.trim() || isAnalyzing}>
          <Play className="h-4 w-4 mr-2" />
          {isAnalyzing ? "Analyzing..." : "Analyze Code"}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const currentDemoCode = demoCode[language as keyof typeof demoCode] || demoCode.javascript
            setCode(currentDemoCode)
          }}
        >
          Load Demo
        </Button>
      </div>

      <Textarea
        placeholder={`Paste your ${language} code here...`}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="min-h-[200px] font-mono text-sm"
      />

      {results && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Analysis Results
                <Badge variant={results.score >= 90 ? "default" : results.score >= 70 ? "secondary" : "destructive"}>
                  Score: {results.score}/100
                </Badge>
              </CardTitle>
              <CardDescription>
                Complexity: {results.complexity} • Maintainability: {results.maintainability} • Lines:{" "}
                {results.linesAnalyzed}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {results.issues.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Issues Found ({results.issues.length})
                  </h4>
                  <div className="space-y-2">
                    {results.issues.map((issue: any, index: number) => (
                      <Alert key={index} variant={issue.type === "error" ? "destructive" : "default"}>
                        <div className="flex items-start gap-2">
                          {issue.type === "error" ? (
                            <AlertTriangle className="h-4 w-4 mt-0.5 text-destructive" />
                          ) : issue.type === "warning" ? (
                            <AlertTriangle className="h-4 w-4 mt-0.5 text-yellow-500" />
                          ) : (
                            <Info className="h-4 w-4 mt-0.5 text-blue-500" />
                          )}
                          <div>
                            <AlertDescription>
                              <span className="font-medium">Line {issue.line}:</span> {issue.message}
                            </AlertDescription>
                          </div>
                        </div>
                      </Alert>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Suggestions for Improvement
                </h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {results.suggestions.map((suggestion: string, index: number) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-3 w-3 mt-1 text-accent flex-shrink-0" />
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
