import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

interface WordFrequencyData {
  word: string;
  frequency: number;
  totalSessions: number;
}

export function WordFrequencyChart() {
  const [timeRange, setTimeRange] = useState("30");

  const { data: wordFrequencies, isLoading } = useQuery<WordFrequencyData[]>({
    queryKey: ["/api/dashboard/word-frequency", timeRange],
    enabled: true,
  });

  const topWords = wordFrequencies?.slice(0, 10) || [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Word Frequency Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="word-frequency-chart">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Word Frequency Analysis</CardTitle>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">This season</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {/* Word Cloud Visualization */}
        <div className="relative h-64 bg-muted/30 rounded-lg p-4 overflow-hidden mb-6">
          <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-2 p-4">
            {topWords.map((item, index) => {
              const fontSize = Math.max(12, Math.min(36, 12 + (item.frequency / (topWords[0]?.frequency || 1)) * 24));
              const colors = [
                "text-primary", "text-secondary", "text-accent", 
                "text-chart-4", "text-chart-5", "text-muted-foreground"
              ];
              const color = colors[index % colors.length];
              
              return (
                <span
                  key={item.word}
                  className={`word-cloud-item font-semibold cursor-pointer transition-transform hover:scale-110 ${color}`}
                  style={{ fontSize: `${fontSize}px` }}
                  data-frequency={item.frequency}
                  data-testid={`word-${item.word}`}
                >
                  {item.word}
                </span>
              );
            })}
          </div>
        </div>
        
        {/* Top Commands List */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-card-foreground mb-3">Top Commands</h4>
          {topWords.slice(0, 5).map((item) => (
            <div key={item.word} className="flex items-center justify-between text-sm">
              <span className="text-card-foreground font-medium">{item.word}</span>
              <span className="text-muted-foreground">{item.frequency} times</span>
            </div>
          ))}
          {topWords.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No word frequency data available yet. Upload some audio files to see your speech patterns.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
