"""
Python Code Analysis Engine
Demonstrates advanced Python features for code quality analysis
"""

import ast
import re
import json
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from enum import Enum

class IssueType(Enum):
    ERROR = "error"
    WARNING = "warning"
    INFO = "info"
    SUGGESTION = "suggestion"

@dataclass
class CodeIssue:
    type: IssueType
    message: str
    line: int
    column: int = 0
    severity: int = 1

class PythonCodeAnalyzer:
    """Advanced Python code analyzer using AST parsing"""
    
    def __init__(self):
        self.issues: List[CodeIssue] = []
        self.metrics = {
            'complexity': 0,
            'lines_of_code': 0,
            'functions': 0,
            'classes': 0
        }
    
    def analyze_code(self, code: str) -> Dict[str, Any]:
        """Main analysis function that orchestrates all checks"""
        self.issues.clear()
        self.metrics = {'complexity': 0, 'lines_of_code': 0, 'functions': 0, 'classes': 0}
        
        try:
            tree = ast.parse(code)
            self._analyze_ast(tree)
            self._calculate_metrics(code)
            
            return {
                'score': self._calculate_score(),
                'issues': [self._issue_to_dict(issue) for issue in self.issues],
                'metrics': self.metrics,
                'suggestions': self._generate_suggestions()
            }
        except SyntaxError as e:
            return {
                'score': 0,
                'issues': [{
                    'type': 'error',
                    'message': f'Syntax Error: {e.msg}',
                    'line': e.lineno or 1
                }],
                'metrics': self.metrics,
                'suggestions': ['Fix syntax errors before analysis']
            }
    
    def _analyze_ast(self, tree: ast.AST) -> None:
        """Analyze the Abstract Syntax Tree for various issues"""
        for node in ast.walk(tree):
            self._check_function_complexity(node)
            self._check_naming_conventions(node)
            self._check_code_smells(node)
    
    def _check_function_complexity(self, node: ast.AST) -> None:
        """Check for overly complex functions"""
        if isinstance(node, ast.FunctionDef):
            self.metrics['functions'] += 1
            complexity = self._calculate_cyclomatic_complexity(node)
            
            if complexity > 10:
                self.issues.append(CodeIssue(
                    type=IssueType.WARNING,
                    message=f"Function '{node.name}' has high complexity ({complexity})",
                    line=node.lineno
                ))
    
    def _check_naming_conventions(self, node: ast.AST) -> None:
        """Check Python naming conventions (PEP 8)"""
        if isinstance(node, ast.FunctionDef):
            if not re.match(r'^[a-z_][a-z0-9_]*$', node.name):
                self.issues.append(CodeIssue(
                    type=IssueType.INFO,
                    message=f"Function '{node.name}' should use snake_case naming",
                    line=node.lineno
                ))
        
        elif isinstance(node, ast.ClassDef):
            self.metrics['classes'] += 1
            if not re.match(r'^[A-Z][a-zA-Z0-9]*$', node.name):
                self.issues.append(CodeIssue(
                    type=IssueType.INFO,
                    message=f"Class '{node.name}' should use PascalCase naming",
                    line=node.lineno
                ))
    
    def _check_code_smells(self, node: ast.AST) -> None:
        """Detect common code smells"""
        if isinstance(node, ast.FunctionDef):
            # Check for too many parameters
            if len(node.args.args) > 5:
                self.issues.append(CodeIssue(
                    type=IssueType.WARNING,
                    message=f"Function '{node.name}' has too many parameters ({len(node.args.args)})",
                    line=node.lineno
                ))
            
            # Check for missing docstring
            if not ast.get_docstring(node):
                self.issues.append(CodeIssue(
                    type=IssueType.INFO,
                    message=f"Function '{node.name}' is missing a docstring",
                    line=node.lineno
                ))
    
    def _calculate_cyclomatic_complexity(self, node: ast.FunctionDef) -> int:
        """Calculate cyclomatic complexity for a function"""
        complexity = 1  # Base complexity
        
        for child in ast.walk(node):
            if isinstance(child, (ast.If, ast.While, ast.For, ast.AsyncFor)):
                complexity += 1
            elif isinstance(child, ast.ExceptHandler):
                complexity += 1
            elif isinstance(child, ast.BoolOp):
                complexity += len(child.values) - 1
        
        return complexity
    
    def _calculate_metrics(self, code: str) -> None:
        """Calculate basic code metrics"""
        lines = code.split('\n')
        self.metrics['lines_of_code'] = len([line for line in lines if line.strip() and not line.strip().startswith('#')])
    
    def _calculate_score(self) -> int:
        """Calculate overall code quality score"""
        base_score = 100
        
        for issue in self.issues:
            if issue.type == IssueType.ERROR:
                base_score -= 20
            elif issue.type == IssueType.WARNING:
                base_score -= 10
            elif issue.type == IssueType.INFO:
                base_score -= 5
        
        return max(0, min(100, base_score))
    
    def _generate_suggestions(self) -> List[str]:
        """Generate improvement suggestions based on analysis"""
        suggestions = []
        
        if self.metrics['functions'] > 0:
            avg_complexity = self.metrics['complexity'] / self.metrics['functions']
            if avg_complexity > 5:
                suggestions.append("Consider breaking down complex functions into smaller ones")
        
        if any(issue.type == IssueType.INFO and "docstring" in issue.message for issue in self.issues):
            suggestions.append("Add docstrings to improve code documentation")
        
        if any(issue.type == IssueType.WARNING and "complexity" in issue.message for issue in self.issues):
            suggestions.append("Refactor complex functions to improve maintainability")
        
        suggestions.extend([
            "Use type hints for better code clarity",
            "Consider using list comprehensions for better performance",
            "Follow PEP 8 style guidelines consistently"
        ])
        
        return suggestions[:5]  # Return top 5 suggestions
    
    def _issue_to_dict(self, issue: CodeIssue) -> Dict[str, Any]:
        """Convert CodeIssue to dictionary for JSON serialization"""
        return {
            'type': issue.type.value,
            'message': issue.message,
            'line': issue.line,
            'column': issue.column,
            'severity': issue.severity
        }

# Example usage and testing
if __name__ == "__main__":
    analyzer = PythonCodeAnalyzer()
    
    # Test code sample
    test_code = '''
def calculate_fibonacci(n, cache={}):
    if n in cache:
        return cache[n]
    if n <= 1:
        return n
    cache[n] = calculate_fibonacci(n-1) + calculate_fibonacci(n-2)
    return cache[n]

class DataProcessor:
    def process_data(self, data, format, options, filters, transformations, output_path):
        # Missing docstring
        if not data:
            return None
        
        processed = []
        for item in data:
            if item:
                processed.append(item.upper())
        
        return processed
    '''
    
    results = analyzer.analyze_code(test_code)
    print(json.dumps(results, indent=2))
