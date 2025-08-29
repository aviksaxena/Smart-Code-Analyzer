/**
 * C++ Code Analysis Engine
 * Demonstrates advanced C++ features for performance-critical code analysis
 */

#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <regex>
#include <memory>
#include <algorithm>
#include <fstream>
#include <sstream>

enum class IssueType {
    ERROR,
    WARNING,
    INFO,
    SUGGESTION
};

struct CodeIssue {
    IssueType type;
    std::string message;
    int line;
    int severity;
    
    CodeIssue(IssueType t, const std::string& msg, int l, int s = 1)
        : type(t), message(msg), line(l), severity(s) {}
};

struct AnalysisResult {
    int score;
    std::vector<CodeIssue> issues;
    std::map<std::string, int> metrics;
    std::vector<std::string> suggestions;
    
    AnalysisResult() : score(0) {}
};

class CppCodeAnalyzer {
private:
    std::vector<CodeIssue> issues;
    std::map<std::string, int> metrics;
    
public:
    AnalysisResult analyzeCode(const std::string& code) {
        issues.clear();
        metrics.clear();
        
        // Initialize metrics
        metrics["linesOfCode"] = 0;
        metrics["functions"] = 0;
        metrics["classes"] = 0;
        metrics["complexity"] = 0;
        metrics["memoryOperations"] = 0;
        
        try {
            performAnalysis(code);
            
            AnalysisResult result;
            result.score = calculateScore();
            result.issues = issues;
            result.metrics = metrics;
            result.suggestions = generateSuggestions();
            
            return result;
            
        } catch (const std::exception& e) {
            issues.emplace_back(IssueType::ERROR, 
                "Analysis failed: " + std::string(e.what()), 1, 5);
            
            AnalysisResult result;
            result.score = 0;
            result.issues = issues;
            result.metrics = metrics;
            result.suggestions = {"Fix syntax errors before analysis"};
            
            return result;
        }
    }
    
private:
    void performAnalysis(const std::string& code) {
        calculateBasicMetrics(code);
        analyzeMemoryManagement(code);
        analyzePerformanceIssues(code);
        analyzeModernCppUsage(code);
        analyzeSafety(code);
    }
    
    void calculateBasicMetrics(const std::string& code) {
        std::istringstream stream(code);
        std::string line;
        int lineCount = 0;
        
        while (std::getline(stream, line)) {
            lineCount++;
            // Skip empty lines and comments
            if (!line.empty() && line.find("//") != 0 && 
                line.find("/*") != 0 && line.find("*") != 0) {
                metrics["linesOfCode"]++;
            }
        }
        
        // Count functions
        std::regex functionRegex(R"(\w+\s+\w+\s*$$[^)]*$$\s*\{)");
        auto functionBegin = std::sregex_iterator(code.begin(), code.end(), functionRegex);
        auto functionEnd = std::sregex_iterator();
        metrics["functions"] = std::distance(functionBegin, functionEnd);
        
        // Count classes
        std::regex classRegex(R"(class\s+\w+)");
        auto classBegin = std::sregex_iterator(code.begin(), code.end(), classRegex);
        auto classEnd = std::sregex_iterator();
        metrics["classes"] = std::distance(classBegin, classEnd);
    }
    
    void analyzeMemoryManagement(const std::string& code) {
        // Check for raw pointers without corresponding delete
        std::regex newRegex(R"(\bnew\s+)");
        std::regex deleteRegex(R"(\bdelete\s+)");
        
        auto newCount = std::distance(
            std::sregex_iterator(code.begin(), code.end(), newRegex),
            std::sregex_iterator()
        );
        
        auto deleteCount = std::distance(
            std::sregex_iterator(code.begin(), code.end(), deleteRegex),
            std::sregex_iterator()
        );
        
        metrics["memoryOperations"] = newCount + deleteCount;
        
        if (newCount > deleteCount) {
            issues.emplace_back(IssueType::WARNING,
                "Potential memory leak: more 'new' than 'delete' operations",
                1, 4);
        }
        
        // Check for raw pointer usage
        if (code.find("*") != std::string::npos && 
            code.find("std::unique_ptr") == std::string::npos &&
            code.find("std::shared_ptr") == std::string::npos) {
            issues.emplace_back(IssueType::INFO,
                "Consider using smart pointers instead of raw pointers",
                1, 2);
        }
        
        // Check for array usage instead of std::vector
        std::regex arrayRegex(R"(\w+\s+\w+\[\d*\])");
        if (std::regex_search(code, arrayRegex)) {
            issues.emplace_back(IssueType::INFO,
                "Consider using std::vector instead of C-style arrays",
                1, 2);
        }
    }
    
    void analyzePerformanceIssues(const std::string& code) {
        // Check for inefficient string concatenation
        if (code.find("std::string") != std::string::npos && 
            code.find("+=") != std::string::npos &&
            code.find("for") != std::string::npos) {
            issues.emplace_back(IssueType::WARNING,
                "String concatenation in loop may be inefficient",
                1, 3);
        }
        
        // Check for pass-by-value of large objects
        std::regex passByValueRegex(R"(\w+\s+\w+$$.*std::(string|vector)\s+\w+.*$$)");
        if (std::regex_search(code, passByValueRegex)) {
            issues.emplace_back(IssueType::INFO,
                "Consider pass-by-reference for large objects",
                1, 2);
        }
        
        // Check for missing const correctness
        std::regex functionRegex(R"(\w+\s+\w+\s*$$[^)]*$$\s*\{)");
        auto functionMatches = std::sregex_iterator(code.begin(), code.end(), functionRegex);
        
        for (auto it = functionMatches; it != std::sregex_iterator(); ++it) {
            std::string match = it->str();
            if (match.find("const") == std::string::npos) {
                issues.emplace_back(IssueType::INFO,
                    "Consider const correctness for member functions",
                    getLineNumber(code, it->position()), 1);
            }
        }
    }
    
    void analyzeModernCppUsage(const std::string& code) {
        // Check for C++11+ features usage
        bool usesAuto = code.find("auto") != std::string::npos;
        bool usesRangeFor = code.find("for (") != std::string::npos && 
                           code.find(":") != std::string::npos;
        bool usesSmartPtrs = code.find("std::unique_ptr") != std::string::npos ||
                            code.find("std::shared_ptr") != std::string::npos;
        
        if (!usesAuto) {
            issues.emplace_back(IssueType::SUGGESTION,
                "Consider using 'auto' for type deduction",
                1, 1);
        }
        
        if (!usesRangeFor && code.find("for") != std::string::npos) {
            issues.emplace_back(IssueType::SUGGESTION,
                "Consider using range-based for loops",
                1, 1);
        }
        
        // Check for nullptr usage
        if (code.find("NULL") != std::string::npos) {
            issues.emplace_back(IssueType::INFO,
                "Use 'nullptr' instead of 'NULL' in C++11+",
                1, 2);
        }
    }
    
    void analyzeSafety(const std::string& code) {
        // Check for buffer overflow potential
        if (code.find("strcpy") != std::string::npos ||
            code.find("strcat") != std::string::npos) {
            issues.emplace_back(IssueType::WARNING,
                "Unsafe string functions detected. Use safer alternatives",
                1, 4);
        }
        
        // Check for uninitialized variables
        std::regex uninitRegex(R"(\b(int|float|double|char)\s+\w+;)");
        if (std::regex_search(code, uninitRegex)) {
            issues.emplace_back(IssueType::WARNING,
                "Variables should be initialized at declaration",
                1, 3);
        }
        
        // Check for exception safety
        if (code.find("throw") != std::string::npos && 
            code.find("try") == std::string::npos) {
            issues.emplace_back(IssueType::INFO,
                "Consider exception handling for thrown exceptions",
                1, 2);
        }
    }
    
    int calculateScore() const {
        int baseScore = 100;
        
        for (const auto& issue : issues) {
            switch (issue.type) {
                case IssueType::ERROR:
                    baseScore -= 20;
                    break;
                case IssueType::WARNING:
                    baseScore -= 10;
                    break;
                case IssueType::INFO:
                    baseScore -= 5;
                    break;
                case IssueType::SUGGESTION:
                    baseScore -= 2;
                    break;
            }
        }
        
        return std::max(0, std::min(100, baseScore));
    }
    
    std::vector<std::string> generateSuggestions() const {
        std::vector<std::string> suggestions;
        
        if (metrics.at("memoryOperations") > 0) {
            suggestions.push_back("Use RAII and smart pointers for automatic memory management");
        }
        
        bool hasPerformanceIssues = std::any_of(issues.begin(), issues.end(),
            [](const CodeIssue& issue) {
                return issue.message.find("inefficient") != std::string::npos;
            });
        
        if (hasPerformanceIssues) {
            suggestions.push_back("Optimize performance-critical sections");
        }
        
        suggestions.insert(suggestions.end(), {
            "Use modern C++ features (auto, range-for, smart pointers)",
            "Implement const correctness throughout your code",
            "Follow RAII principles for resource management",
            "Use STL containers instead of C-style arrays",
            "Consider move semantics for better performance"
        });
        
        // Return only top 5 suggestions
        if (suggestions.size() > 5) {
            suggestions.resize(5);
        }
        
        return suggestions;
    }
    
    int getLineNumber(const std::string& code, size_t position) const {
        return std::count(code.begin(), code.begin() + position, '\n') + 1;
    }
};

// Example usage
int main() {
    CppCodeAnalyzer analyzer;
    
    std::string testCode = R"(
        #include <iostream>
        #include <string>
        
        class Calculator {
        public:
            int add(int a, int b) {
                return a + b;
            }
            
            void processStrings(std::vector<std::string> strings) {
                std::string result;
                for (int i = 0; i < strings.size(); i++) {
                    result += strings[i];
                }
            }
            
            int* createArray(int size) {
                int* arr = new int[size];
                return arr; // Potential memory leak
            }
        };
    )";
    
    AnalysisResult result = analyzer.analyzeCode(testCode);
    
    std::cout << "C++ Code Analysis Results:\n";
    std::cout << "Score: " << result.score << "/100\n";
    std::cout << "Issues found: " << result.issues.size() << "\n\n";
    
    for (const auto& issue : result.issues) {
        std::string typeStr;
        switch (issue.type) {
            case IssueType::ERROR: typeStr = "ERROR"; break;
            case IssueType::WARNING: typeStr = "WARNING"; break;
            case IssueType::INFO: typeStr = "INFO"; break;
            case IssueType::SUGGESTION: typeStr = "SUGGESTION"; break;
        }
        std::cout << "[" << typeStr << "] Line " << issue.line 
                  << ": " << issue.message << "\n";
    }
    
    std::cout << "\nSuggestions:\n";
    for (const auto& suggestion : result.suggestions) {
        std::cout << "  - " << suggestion << "\n";
    }
    
    std::cout << "\nMetrics:\n";
    for (const auto& metric : result.metrics) {
        std::cout << "  " << metric.first << ": " << metric.second << "\n";
    }
    
    return 0;
}
