import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export function LanguageStats() {
  const languages = [
    { name: "JavaScript", usage: 35, color: "bg-yellow-500" },
    { name: "Python", usage: 28, color: "bg-blue-500" },
    { name: "Java", usage: 20, color: "bg-red-500" },
    { name: "C++", usage: 12, color: "bg-purple-500" },
    { name: "C", usage: 5, color: "bg-gray-500" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Language Usage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {languages.map((lang) => (
          <div key={lang.name}>
            <div className="flex justify-between text-sm mb-2">
              <span>{lang.name}</span>
              <span className="font-medium">{lang.usage}%</span>
            </div>
            <Progress value={lang.usage} className="h-2" />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
