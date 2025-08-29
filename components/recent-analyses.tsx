import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, FileCode, TrendingUp } from "lucide-react"

export function RecentAnalyses() {
  const analyses = [
    {
      id: 1,
      filename: "sorting_algorithm.py",
      language: "Python",
      score: 92,
      timestamp: "2 hours ago",
      issues: 1,
    },
    {
      id: 2,
      filename: "web_scraper.js",
      language: "JavaScript",
      score: 85,
      timestamp: "5 hours ago",
      issues: 3,
    },
    {
      id: 3,
      filename: "binary_tree.cpp",
      language: "C++",
      score: 78,
      timestamp: "1 day ago",
      issues: 5,
    },
    {
      id: 4,
      filename: "calculator.java",
      language: "Java",
      score: 88,
      timestamp: "2 days ago",
      issues: 2,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {analyses.map((analysis) => (
        <Card key={analysis.id}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <FileCode className="h-4 w-4" />
                {analysis.filename}
              </CardTitle>
              <Badge variant="outline">{analysis.language}</Badge>
            </div>
            <CardDescription className="flex items-center gap-2">
              <Clock className="h-3 w-3" />
              {analysis.timestamp}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-accent" />
                <span className="font-medium">Score: {analysis.score}/100</span>
              </div>
              <Badge variant={analysis.issues === 0 ? "default" : analysis.issues <= 2 ? "secondary" : "destructive"}>
                {analysis.issues} issues
              </Badge>
            </div>
            <Button variant="outline" size="sm" className="w-full bg-transparent">
              View Details
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
