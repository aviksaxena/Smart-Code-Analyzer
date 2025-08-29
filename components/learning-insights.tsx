import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Target, Trophy, TrendingUp } from "lucide-react"

export function LearningInsights() {
  const insights = [
    {
      title: "Algorithm Optimization",
      description: "You've improved your algorithm efficiency by 23% this month",
      progress: 75,
      badge: "Improving",
      icon: TrendingUp,
    },
    {
      title: "Code Documentation",
      description: "Add more comments and docstrings to improve code readability",
      progress: 45,
      badge: "Needs Work",
      icon: BookOpen,
    },
    {
      title: "Error Handling",
      description: "Great progress on implementing proper exception handling",
      progress: 88,
      badge: "Excellent",
      icon: Trophy,
    },
    {
      title: "Design Patterns",
      description: "Learn more about common design patterns in your preferred languages",
      progress: 32,
      badge: "Learning",
      icon: Target,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {insights.map((insight, index) => {
          const Icon = insight.icon
          return (
            <Card key={index}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {insight.title}
                  </CardTitle>
                  <Badge
                    variant={
                      insight.badge === "Excellent"
                        ? "default"
                        : insight.badge === "Improving"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {insight.badge}
                  </Badge>
                </div>
                <CardDescription>{insight.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-medium">{insight.progress}%</span>
                  </div>
                  <Progress value={insight.progress} className="h-2" />
                  <Button variant="outline" size="sm" className="w-full bg-transparent">
                    Learn More
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recommended Learning Path</CardTitle>
          <CardDescription>Based on your coding patterns and areas for improvement</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                1
              </div>
              <div className="flex-1">
                <h4 className="font-medium">Master Data Structures</h4>
                <p className="text-sm text-muted-foreground">Focus on trees, graphs, and hash tables</p>
              </div>
              <Badge variant="outline">In Progress</Badge>
            </div>
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div className="flex-1">
                <h4 className="font-medium">Advanced Algorithm Techniques</h4>
                <p className="text-sm text-muted-foreground">Dynamic programming and greedy algorithms</p>
              </div>
              <Badge variant="secondary">Next</Badge>
            </div>
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <div className="flex-1">
                <h4 className="font-medium">System Design Fundamentals</h4>
                <p className="text-sm text-muted-foreground">Learn scalable architecture patterns</p>
              </div>
              <Badge variant="outline">Upcoming</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
