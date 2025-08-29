/**
 * C Performance Analysis Module
 * Demonstrates low-level C programming for performance-critical analysis
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <ctype.h>

#define MAX_LINE_LENGTH 1024
#define MAX_ISSUES 100
#define MAX_SUGGESTIONS 10

typedef enum {
    ISSUE_ERROR,
    ISSUE_WARNING,
    ISSUE_INFO,
    ISSUE_SUGGESTION
} IssueType;

typedef struct {
    IssueType type;
    char message[256];
    int line;
    int severity;
} CodeIssue;

typedef struct {
    int score;
    CodeIssue issues[MAX_ISSUES];
    int issue_count;
    char suggestions[MAX_SUGGESTIONS][256];
    int suggestion_count;
    
    // Metrics
    int lines_of_code;
    int functions;
    int complexity;
    int memory_operations;
    int buffer_operations;
} AnalysisResult;

// Function prototypes
AnalysisResult* analyze_c_code(const char* code);
void analyze_memory_safety(const char* code, AnalysisResult* result);
void analyze_buffer_safety(const char* code, AnalysisResult* result);
void analyze_performance(const char* code, AnalysisResult* result);
void calculate_metrics(const char* code, AnalysisResult* result);
int calculate_score(const AnalysisResult* result);
void generate_suggestions(AnalysisResult* result);
void add_issue(AnalysisResult* result, IssueType type, const char* message, int line, int severity);
void add_suggestion(AnalysisResult* result, const char* suggestion);
int count_occurrences(const char* text, const char* pattern);
int get_line_number(const char* code, const char* position);

AnalysisResult* analyze_c_code(const char* code) {
    AnalysisResult* result = (AnalysisResult*)calloc(1, sizeof(AnalysisResult));
    if (!result) {
        return NULL;
    }
    
    // Initialize result
    result->issue_count = 0;
    result->suggestion_count = 0;
    
    // Perform various analyses
    calculate_metrics(code, result);
    analyze_memory_safety(code, result);
    analyze_buffer_safety(code, result);
    analyze_performance(code, result);
    
    // Calculate final score and generate suggestions
    result->score = calculate_score(result);
    generate_suggestions(result);
    
    return result;
}

void calculate_metrics(const char* code, AnalysisResult* result) {
    const char* line_start = code;
    const char* current = code;
    
    result->lines_of_code = 0;
    result->functions = 0;
    result->complexity = 0;
    result->memory_operations = 0;
    result->buffer_operations = 0;
    
    // Count lines of code (non-empty, non-comment)
    while (*current) {
        if (*current == '\n') {
            // Check if line has meaningful content
            const char* temp = line_start;
            int has_content = 0;
            
            while (temp < current) {
                if (!isspace(*temp) && *temp != '/' && *(temp+1) != '/') {
                    has_content = 1;
                    break;
                }
                temp++;
            }
            
            if (has_content) {
                result->lines_of_code++;
            }
            
            line_start = current + 1;
        }
        current++;
    }
    
    // Count functions (simple heuristic)
    result->functions = count_occurrences(code, "(") - count_occurrences(code, "if(") - 
                       count_occurrences(code, "while(") - count_occurrences(code, "for(");
    
    // Count complexity indicators
    result->complexity = count_occurrences(code, "if") + count_occurrences(code, "while") +
                        count_occurrences(code, "for") + count_occurrences(code, "switch") +
                        count_occurrences(code, "case");
    
    // Count memory operations
    result->memory_operations = count_occurrences(code, "malloc") + count_occurrences(code, "calloc") +
                               count_occurrences(code, "realloc") + count_occurrences(code, "free");
    
    // Count buffer operations
    result->buffer_operations = count_occurrences(code, "strcpy") + count_occurrences(code, "strcat") +
                               count_occurrences(code, "sprintf") + count_occurrences(code, "gets");
}

void analyze_memory_safety(const char* code, AnalysisResult* result) {
    int malloc_count = count_occurrences(code, "malloc");
    int calloc_count = count_occurrences(code, "calloc");
    int realloc_count = count_occurrences(code, "realloc");
    int free_count = count_occurrences(code, "free");
    
    int total_allocs = malloc_count + calloc_count + realloc_count;
    
    if (total_allocs > free_count) {
        add_issue(result, ISSUE_WARNING, 
                 "Potential memory leak: more allocations than frees", 1, 4);
    }
    
    if (strstr(code, "malloc") && !strstr(code, "NULL")) {
        add_issue(result, ISSUE_WARNING,
                 "malloc return value should be checked for NULL", 1, 3);
    }
    
    // Check for double free potential
    if (free_count > 0 && !strstr(code, "= NULL")) {
        add_issue(result, ISSUE_INFO,
                 "Consider setting pointers to NULL after free()", 1, 2);
    }
}

void analyze_buffer_safety(const char* code, AnalysisResult* result) {
    // Check for dangerous string functions
    if (strstr(code, "strcpy")) {
        add_issue(result, ISSUE_ERROR,
                 "strcpy is unsafe, use strncpy or strlcpy instead", 1, 5);
    }
    
    if (strstr(code, "strcat")) {
        add_issue(result, ISSUE_ERROR,
                 "strcat is unsafe, use strncat or strlcat instead", 1, 5);
    }
    
    if (strstr(code, "sprintf")) {
        add_issue(result, ISSUE_WARNING,
                 "sprintf can cause buffer overflow, use snprintf instead", 1, 4);
    }
    
    if (strstr(code, "gets")) {
        add_issue(result, ISSUE_ERROR,
                 "gets() is extremely unsafe, use fgets() instead", 1, 5);
    }
    
    // Check for array bounds
    if (strstr(code, "[") && !strstr(code, "sizeof")) {
        add_issue(result, ISSUE_INFO,
                 "Consider bounds checking for array access", 1, 2);
    }
}

void analyze_performance(const char* code, AnalysisResult* result) {
    // Check for inefficient string operations in loops
    if (strstr(code, "for") && strstr(code, "strcat")) {
        add_issue(result, ISSUE_WARNING,
                 "String concatenation in loop is inefficient", 1, 3);
    }
    
    // Check for repeated calculations
    if (strstr(code, "strlen") && strstr(code, "for")) {
        add_issue(result, ISSUE_INFO,
                 "Cache strlen result to avoid repeated calculations", 1, 2);
    }
    
    // Check for inefficient I/O
    if (count_occurrences(code, "printf") > 5) {
        add_issue(result, ISSUE_INFO,
                 "Multiple printf calls can be inefficient, consider buffering", 1, 1);
    }
    
    // Check for missing const qualifiers
    if (strstr(code, "char *") && !strstr(code, "const")) {
        add_issue(result, ISSUE_SUGGESTION,
                 "Consider using const for read-only string parameters", 1, 1);
    }
}

int calculate_score(const AnalysisResult* result) {
    int base_score = 100;
    
    for (int i = 0; i < result->issue_count; i++) {
        switch (result->issues[i].type) {
            case ISSUE_ERROR:
                base_score -= 20;
                break;
            case ISSUE_WARNING:
                base_score -= 10;
                break;
            case ISSUE_INFO:
                base_score -= 5;
                break;
            case ISSUE_SUGGESTION:
                base_score -= 2;
                break;
        }
    }
    
    return (base_score < 0) ? 0 : (base_score > 100) ? 100 : base_score;
}

void generate_suggestions(AnalysisResult* result) {
    if (result->memory_operations > 0) {
        add_suggestion(result, "Always check malloc/calloc return values for NULL");
        add_suggestion(result, "Set pointers to NULL after calling free()");
    }
    
    if (result->buffer_operations > 0) {
        add_suggestion(result, "Use safe string functions (strncpy, snprintf, fgets)");
    }
    
    if (result->complexity > 10) {
        add_suggestion(result, "Break down complex functions into smaller ones");
    }
    
    add_suggestion(result, "Use const qualifiers for read-only data");
    add_suggestion(result, "Implement proper error handling");
    add_suggestion(result, "Consider using static analysis tools like Valgrind");
    add_suggestion(result, "Add bounds checking for array operations");
    add_suggestion(result, "Use compiler warnings (-Wall -Wextra) during development");
}

void add_issue(AnalysisResult* result, IssueType type, const char* message, int line, int severity) {
    if (result->issue_count < MAX_ISSUES) {
        result->issues[result->issue_count].type = type;
        strncpy(result->issues[result->issue_count].message, message, 255);
        result->issues[result->issue_count].message[255] = '\0';
        result->issues[result->issue_count].line = line;
        result->issues[result->issue_count].severity = severity;
        result->issue_count++;
    }
}

void add_suggestion(AnalysisResult* result, const char* suggestion) {
    if (result->suggestion_count < MAX_SUGGESTIONS) {
        strncpy(result->suggestions[result->suggestion_count], suggestion, 255);
        result->suggestions[result->suggestion_count][255] = '\0';
        result->suggestion_count++;
    }
}

int count_occurrences(const char* text, const char* pattern) {
    int count = 0;
    const char* temp = text;
    
    while ((temp = strstr(temp, pattern)) != NULL) {
        count++;
        temp += strlen(pattern);
    }
    
    return count;
}

int get_line_number(const char* code, const char* position) {
    int line = 1;
    const char* current = code;
    
    while (current < position && *current) {
        if (*current == '\n') {
            line++;
        }
        current++;
    }
    
    return line;
}

// Example usage and testing
int main() {
    const char* test_code = 
        "#include <stdio.h>\n"
        "#include <stdlib.h>\n"
        "#include <string.h>\n"
        "\n"
        "int main() {\n"
        "    char buffer[100];\n"
        "    char* ptr = malloc(50);\n"
        "    \n"
        "    strcpy(buffer, \"Hello World\");\n"
        "    sprintf(buffer, \"Number: %d\", 42);\n"
        "    \n"
        "    for (int i = 0; i < strlen(buffer); i++) {\n"
        "        printf(\"%c\", buffer[i]);\n"
        "    }\n"
        "    \n"
        "    // Missing free(ptr)\n"
        "    return 0;\n"
        "}\n";
    
    printf("C Code Analysis Results:\n");
    printf("========================\n\n");
    
    AnalysisResult* result = analyze_c_code(test_code);
    if (!result) {
        printf("Analysis failed: Memory allocation error\n");
        return 1;
    }
    
    printf("Score: %d/100\n", result->score);
    printf("Issues found: %d\n\n", result->issue_count);
    
    // Print issues
    for (int i = 0; i < result->issue_count; i++) {
        const char* type_str;
        switch (result->issues[i].type) {
            case ISSUE_ERROR: type_str = "ERROR"; break;
            case ISSUE_WARNING: type_str = "WARNING"; break;
            case ISSUE_INFO: type_str = "INFO"; break;
            case ISSUE_SUGGESTION: type_str = "SUGGESTION"; break;
            default: type_str = "UNKNOWN"; break;
        }
        
        printf("[%s] Line %d: %s\n", 
               type_str, result->issues[i].line, result->issues[i].message);
    }
    
    printf("\nSuggestions:\n");
    for (int i = 0; i < result->suggestion_count; i++) {
        printf("  - %s\n", result->suggestions[i]);
    }
    
    printf("\nMetrics:\n");
    printf("  Lines of Code: %d\n", result->lines_of_code);
    printf("  Functions: %d\n", result->functions);
    printf("  Complexity: %d\n", result->complexity);
    printf("  Memory Operations: %d\n", result->memory_operations);
    printf("  Buffer Operations: %d\n", result->buffer_operations);
    
    free(result);
    return 0;
}
