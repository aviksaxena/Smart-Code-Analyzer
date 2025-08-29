class MultiLanguageAnalyzer {
  constructor() {
    this.supportedLanguages = ["python", "java", "javascript", "cpp", "c"]
    this.results = new Map()
  }

  async analyzeProject(projectPath) {
    console.log("🚀 Starting Multi-Language Code Analysis...\n")

    const files = this.findCodeFiles(projectPath)
    const analysisPromises = []

    for (const file of files) {
      const language = this.detectLanguage(file)
      if (language) {
        analysisPromises.push(this.analyzeFile(file, language))
      }
    }

    const results = await Promise.all(analysisPromises)
    return this.aggregateResults(results)
  }

  findCodeFiles(projectPath) {
    // Mock implementation - in real scenario, would recursively scan directory
    return ["example.py", "Calculator.java", "app.js", "algorithm.cpp", "utils.c"]
  }

  detectLanguage(filename) {
    const extension = filename.split(".").pop().toLowerCase()
    const languageMap = {
      py: "python",
      java: "java",
      js: "javascript",
      ts: "javascript",
      cpp: "cpp",
      cc: "cpp",
      cxx: "cpp",
      c: "c",
      h: "c",
    }

    return languageMap[extension]
  }

  async analyzeFile(filename, language) {
    console.log(`📝 Analyzing ${filename} (${language})...`)

    try {
      const content = await this.readFile(filename)
      const result = await this.runAnalyzer(content, language)

      return {
        filename,
        language,
        ...result,
      }
    } catch (error) {
      console.error(`❌ Error analyzing ${filename}:`, error.message)
      return {
        filename,
        language,
        score: 0,
        issues: [{ type: "error", message: error.message, line: 1 }],
        suggestions: ["Fix file access or syntax errors"],
      }
    }
  }

  async readFile(filename) {
    // Mock file content for demo
    const mockContent = {
      "example.py": `
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

def process_data(data, format, options, filters, transformations, output_path):
    if not data:
        return None
    processed = []
    for item in data:
        if item:
            processed.append(item.upper())
    return processed
            `,
      "Calculator.java": `
public class Calculator {
    public int add(int a, int b) {
        return a + b;
    }
    
    public void processData(String data) {
        if (data != null) {
            for (int i = 0; i < 100; i++) {
                data = data + i;
            }
        }
    }
}
            `,
      "app.js": `
const express = require('express');
const app = express();

let users = [];

app.get('/users', (req, res) => {
    res.json(users);
});

app.post('/users', (req, res) => {
    const user = req.body;
    users.push(user);
    res.json(user);
});

app.listen(3000);
            `,
      "algorithm.cpp": `
#include <iostream>
#include <vector>

class DataProcessor {
public:
    void processStrings(std::vector<std::string> strings) {
        std::string result;
        for (int i = 0; i < strings.size(); i++) {
            result += strings[i];
        }
    }
    
    int* createArray(int size) {
        int* arr = new int[size];
        return arr;
    }
};
            `,
      "utils.c": `
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main() {
    char buffer[100];
    char* ptr = malloc(50);
    
    strcpy(buffer, "Hello World");
    sprintf(buffer, "Number: %d", 42);
    
    for (int i = 0; i < strlen(buffer); i++) {
        printf("%c", buffer[i]);
    }
    
    return 0;
}
            `,
    }

    return mockContent[filename] || ""
  }

  async runAnalyzer(content, language) {
    // Mock analysis results for demo
    const mockResults = {
      python: {
        score: 78,
        issues: [
          { type: "warning", message: "Function has too many parameters (6)", line: 5 },
          { type: "info", message: "Function is missing a docstring", line: 5 },
          { type: "warning", message: "Inefficient recursive implementation", line: 2 },
        ],
        suggestions: [
          "Add docstrings to improve code documentation",
          "Consider using memoization for recursive functions",
          "Reduce function parameter count",
        ],
      },
      java: {
        score: 82,
        issues: [
          { type: "warning", message: "String concatenation in loop is inefficient", line: 8 },
          { type: "info", message: "Method should be static", line: 3 },
        ],
        suggestions: [
          "Use StringBuilder for string concatenation",
          "Follow Java naming conventions consistently",
          "Add comprehensive JavaDoc comments",
        ],
      },
      javascript: {
        score: 85,
        issues: [
          { type: "warning", message: "Missing input validation", line: 8 },
          { type: "info", message: "Consider using const for immutable variables", line: 4 },
        ],
        suggestions: [
          "Add input validation for better security",
          "Use arrow functions for better readability",
          "Implement proper error handling",
        ],
      },
      cpp: {
        score: 72,
        issues: [
          { type: "warning", message: "Potential memory leak: missing delete", line: 12 },
          { type: "info", message: "Consider pass-by-reference for large objects", line: 4 },
          { type: "warning", message: "String concatenation in loop may be inefficient", line: 7 },
        ],
        suggestions: [
          "Use RAII and smart pointers for automatic memory management",
          "Use modern C++ features (auto, range-for, smart pointers)",
          "Implement const correctness throughout your code",
        ],
      },
      c: {
        score: 68,
        issues: [
          { type: "error", message: "strcpy is unsafe, use strncpy instead", line: 8 },
          { type: "warning", message: "sprintf can cause buffer overflow, use snprintf instead", line: 9 },
          { type: "warning", message: "Potential memory leak: missing free()", line: 6 },
        ],
        suggestions: [
          "Use safe string functions (strncpy, snprintf, fgets)",
          "Always check malloc/calloc return values for NULL",
          "Set pointers to NULL after calling free()",
        ],
      },
    }

    return mockResults[language] || { score: 50, issues: [], suggestions: [] }
  }

  aggregateResults(results) {
    const summary = {
      totalFiles: results.length,
      averageScore: 0,
      totalIssues: 0,
      languageBreakdown: {},
      topIssues: [],
      overallSuggestions: [],
    }

    let totalScore = 0
    const allIssues = []
    const allSuggestions = new Set()

    for (const result of results) {
      totalScore += result.score
      summary.totalIssues += result.issues.length

      // Language breakdown
      if (!summary.languageBreakdown[result.language]) {
        summary.languageBreakdown[result.language] = {
          files: 0,
          averageScore: 0,
          issues: 0,
        }
      }

      const langStats = summary.languageBreakdown[result.language]
      langStats.files++
      langStats.averageScore = (langStats.averageScore * (langStats.files - 1) + result.score) / langStats.files
      langStats.issues += result.issues.length

      // Collect all issues and suggestions
      allIssues.push(
        ...result.issues.map((issue) => ({
          ...issue,
          file: result.filename,
          language: result.language,
        })),
      )

      result.suggestions.forEach((suggestion) => allSuggestions.add(suggestion))
    }

    summary.averageScore = Math.round(totalScore / results.length)
    summary.topIssues = allIssues.sort((a, b) => (b.severity || 1) - (a.severity || 1)).slice(0, 10)
    summary.overallSuggestions = Array.from(allSuggestions).slice(0, 8)

    return {
      summary,
      detailedResults: results,
    }
  }

  generateReport(analysisResult) {
    const { summary, detailedResults } = analysisResult

    console.log("\n📊 MULTI-LANGUAGE CODE ANALYSIS REPORT")
    console.log("=====================================\n")

    console.log(`📈 Overall Score: ${summary.averageScore}/100`)
    console.log(`📁 Files Analyzed: ${summary.totalFiles}`)
    console.log(`⚠️  Total Issues: ${summary.totalIssues}\n`)

    console.log("🔍 Language Breakdown:")
    for (const [language, stats] of Object.entries(summary.languageBreakdown)) {
      console.log(
        `  ${language.toUpperCase()}: ${stats.files} files, avg score ${Math.round(stats.averageScore)}/100, ${stats.issues} issues`,
      )
    }

    console.log("\n🚨 Top Issues:")
    summary.topIssues.slice(0, 5).forEach((issue, index) => {
      console.log(`  ${index + 1}. [${issue.type.toUpperCase()}] ${issue.file}: ${issue.message}`)
    })

    console.log("\n💡 Key Recommendations:")
    summary.overallSuggestions.slice(0, 5).forEach((suggestion, index) => {
      console.log(`  ${index + 1}. ${suggestion}`)
    })

    console.log("\n🎯 Focus Areas for Improvement:")
    const focusAreas = this.identifyFocusAreas(summary)
    focusAreas.forEach((area, index) => {
      console.log(`  ${index + 1}. ${area}`)
    })

    return analysisResult
  }

  identifyFocusAreas(summary) {
    const areas = []

    // Identify languages with lowest scores
    const languageScores = Object.entries(summary.languageBreakdown).sort(
      (a, b) => a[1].averageScore - b[1].averageScore,
    )

    if (languageScores.length > 0 && languageScores[0][1].averageScore < 75) {
      areas.push(
        `Improve ${languageScores[0][0].toUpperCase()} code quality (current score: ${Math.round(languageScores[0][1].averageScore)})`,
      )
    }

    // Check for common issues across languages
    if (summary.totalIssues > summary.totalFiles * 2) {
      areas.push("Reduce overall issue count through better coding practices")
    }

    areas.push("Implement consistent code review processes")
    areas.push("Set up automated linting and static analysis tools")
    areas.push("Establish coding standards across all languages")

    return areas.slice(0, 4)
  }
}

// Demo execution
async function runDemo() {
  const analyzer = new MultiLanguageAnalyzer()

  try {
    const results = await analyzer.analyzeProject("./demo-project")
    analyzer.generateReport(results)

    console.log("\n✅ Analysis Complete!")
    console.log("\n🎓 This demonstrates a comprehensive multi-language code analysis platform")
    console.log("   perfect for showcasing your programming skills across Python, Java,")
    console.log("   JavaScript, C++, and C in your college portfolio!\n")
  } catch (error) {
    console.error("❌ Analysis failed:", error.message)
  }
}

// Run the demo
runDemo()
