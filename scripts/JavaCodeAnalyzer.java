/**
 * Java Code Analysis Engine
 * Demonstrates advanced Java features for code quality analysis
 */

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public class JavaCodeAnalyzer {
    
    public enum IssueType {
        ERROR, WARNING, INFO, SUGGESTION
    }
    
    public static class CodeIssue {
        private final IssueType type;
        private final String message;
        private final int line;
        private final int severity;
        
        public CodeIssue(IssueType type, String message, int line, int severity) {
            this.type = type;
            this.message = message;
            this.line = line;
            this.severity = severity;
        }
        
        // Getters
        public IssueType getType() { return type; }
        public String getMessage() { return message; }
        public int getLine() { return line; }
        public int getSeverity() { return severity; }
        
        @Override
        public String toString() {
            return String.format("[%s] Line %d: %s", type, line, message);
        }
    }
    
    public static class AnalysisResult {
        private final int score;
        private final List<CodeIssue> issues;
        private final Map<String, Integer> metrics;
        private final List<String> suggestions;
        
        public AnalysisResult(int score, List<CodeIssue> issues, 
                            Map<String, Integer> metrics, List<String> suggestions) {
            this.score = score;
            this.issues = new ArrayList<>(issues);
            this.metrics = new HashMap<>(metrics);
            this.suggestions = new ArrayList<>(suggestions);
        }
        
        // Getters
        public int getScore() { return score; }
        public List<CodeIssue> getIssues() { return new ArrayList<>(issues); }
        public Map<String, Integer> getMetrics() { return new HashMap<>(metrics); }
        public List<String> getSuggestions() { return new ArrayList<>(suggestions); }
    }
    
    private final List<CodeIssue> issues = new ArrayList<>();
    private final Map<String, Integer> metrics = new HashMap<>();
    
    public AnalysisResult analyzeCode(String code) {
        issues.clear();
        metrics.clear();
        
        // Initialize metrics
        metrics.put("linesOfCode", 0);
        metrics.put("methods", 0);
        metrics.put("classes", 0);
        metrics.put("complexity", 0);
        
        try {
            performAnalysis(code);
            
            return new AnalysisResult(
                calculateScore(),
                issues,
                metrics,
                generateSuggestions()
            );
            
        } catch (Exception e) {
            issues.add(new CodeIssue(IssueType.ERROR, 
                "Analysis failed: " + e.getMessage(), 1, 5));
            return new AnalysisResult(0, issues, metrics, 
                Arrays.asList("Fix syntax errors before analysis"));
        }
    }
    
    private void performAnalysis(String code) {
        String[] lines = code.split("\n");
        metrics.put("linesOfCode", (int) Arrays.stream(lines)
            .filter(line -> !line.trim().isEmpty() && !line.trim().startsWith("//"))
            .count());
        
        analyzeNamingConventions(code);
        analyzeMethodComplexity(code);
        analyzeCodeSmells(code);
        detectPotentialBugs(code);
    }
    
    private void analyzeNamingConventions(String code) {
        // Check class naming (should be PascalCase)
        Pattern classPattern = Pattern.compile("class\\s+([a-zA-Z_][a-zA-Z0-9_]*)");
        var classMatcher = classPattern.matcher(code);
        
        while (classMatcher.find()) {
            String className = classMatcher.group(1);
            metrics.put("classes", metrics.get("classes") + 1);
            
            if (!Character.isUpperCase(className.charAt(0))) {
                issues.add(new CodeIssue(IssueType.INFO,
                    "Class '" + className + "' should start with uppercase letter",
                    getLineNumber(code, classMatcher.start()), 2));
            }
        }
        
        // Check method naming (should be camelCase)
        Pattern methodPattern = Pattern.compile("(public|private|protected)?\\s*\\w+\\s+([a-zA-Z_][a-zA-Z0-9_]*)\\s*\\(");
        var methodMatcher = methodPattern.matcher(code);
        
        while (methodMatcher.find()) {
            String methodName = methodMatcher.group(2);
            if (!methodName.equals("main")) { // Skip main method
                metrics.put("methods", metrics.get("methods") + 1);
                
                if (Character.isUpperCase(methodName.charAt(0))) {
                    issues.add(new CodeIssue(IssueType.INFO,
                        "Method '" + methodName + "' should start with lowercase letter",
                        getLineNumber(code, methodMatcher.start()), 2));
                }
            }
        }
    }
    
    private void analyzeMethodComplexity(String code) {
        // Simple complexity analysis based on control structures
        String[] complexityKeywords = {"if", "else", "while", "for", "switch", "case", "catch"};
        
        for (String keyword : complexityKeywords) {
            Pattern pattern = Pattern.compile("\\b" + keyword + "\\b");
            var matcher = pattern.matcher(code);
            int count = 0;
            while (matcher.find()) {
                count++;
            }
            metrics.put("complexity", metrics.get("complexity") + count);
        }
        
        if (metrics.get("complexity") > 15) {
            issues.add(new CodeIssue(IssueType.WARNING,
                "High cyclomatic complexity detected. Consider refactoring.",
                1, 3));
        }
    }
    
    private void analyzeCodeSmells(String code) {
        // Check for long methods (simple heuristic)
        String[] methods = code.split("\\{");
        for (int i = 0; i < methods.length; i++) {
            String method = methods[i];
            if (method.contains("public") || method.contains("private")) {
                int braceCount = method.length() - method.replace("{", "").length();
                if (braceCount > 50) { // Rough estimate of method length
                    issues.add(new CodeIssue(IssueType.WARNING,
                        "Method appears to be too long. Consider breaking it down.",
                        i + 1, 3));
                }
            }
        }
        
        // Check for magic numbers
        Pattern magicNumberPattern = Pattern.compile("\\b\\d{2,}\\b");
        var matcher = magicNumberPattern.matcher(code);
        while (matcher.find()) {
            String number = matcher.group();
            if (!number.equals("100") && !number.equals("1000")) { // Common acceptable numbers
                issues.add(new CodeIssue(IssueType.INFO,
                    "Consider replacing magic number " + number + " with a named constant",
                    getLineNumber(code, matcher.start()), 2));
            }
        }
    }
    
    private void detectPotentialBugs(String code) {
        // Check for potential null pointer exceptions
        if (code.contains(".") && !code.contains("null")) {
            issues.add(new CodeIssue(IssueType.WARNING,
                "Consider null checks to prevent NullPointerException",
                1, 3));
        }
        
        // Check for resource leaks (simplified)
        if (code.contains("new FileInputStream") && !code.contains("try-with-resources")) {
            issues.add(new CodeIssue(IssueType.WARNING,
                "Consider using try-with-resources for automatic resource management",
                1, 4));
        }
        
        // Check for string concatenation in loops
        if (code.contains("for") && code.contains("+") && code.contains("String")) {
            issues.add(new CodeIssue(IssueType.INFO,
                "Consider using StringBuilder for string concatenation in loops",
                1, 2));
        }
    }
    
    private int calculateScore() {
        int baseScore = 100;
        
        for (CodeIssue issue : issues) {
            switch (issue.getType()) {
                case ERROR:
                    baseScore -= 20;
                    break;
                case WARNING:
                    baseScore -= 10;
                    break;
                case INFO:
                    baseScore -= 5;
                    break;
                case SUGGESTION:
                    baseScore -= 2;
                    break;
            }
        }
        
        return Math.max(0, Math.min(100, baseScore));
    }
    
    private List<String> generateSuggestions() {
        List<String> suggestions = new ArrayList<>();
        
        if (metrics.get("complexity") > 10) {
            suggestions.add("Break down complex methods into smaller, focused methods");
        }
        
        if (issues.stream().anyMatch(i -> i.getMessage().contains("null"))) {
            suggestions.add("Use Optional<T> to handle potentially null values");
        }
        
        if (issues.stream().anyMatch(i -> i.getMessage().contains("StringBuilder"))) {
            suggestions.add("Use StringBuilder for efficient string operations");
        }
        
        suggestions.addAll(Arrays.asList(
            "Follow Java naming conventions consistently",
            "Add comprehensive JavaDoc comments",
            "Implement proper exception handling",
            "Use design patterns where appropriate",
            "Consider using modern Java features (streams, lambdas)"
        ));
        
        return suggestions.stream().limit(5).collect(Collectors.toList());
    }
    
    private int getLineNumber(String code, int position) {
        return (int) code.substring(0, position).chars().filter(ch -> ch == '\n').count() + 1;
    }
    
    // Example usage
    public static void main(String[] args) {
        JavaCodeAnalyzer analyzer = new JavaCodeAnalyzer();
        
        String testCode = """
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
            """;
        
        AnalysisResult result = analyzer.analyzeCode(testCode);
        
        System.out.println("Analysis Results:");
        System.out.println("Score: " + result.getScore() + "/100");
        System.out.println("Issues found: " + result.getIssues().size());
        
        for (CodeIssue issue : result.getIssues()) {
            System.out.println("  " + issue);
        }
        
        System.out.println("\nSuggestions:");
        for (String suggestion : result.getSuggestions()) {
            System.out.println("  - " + suggestion);
        }
    }
}
