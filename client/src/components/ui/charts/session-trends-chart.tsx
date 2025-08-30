import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useState } from "react";

interface SessionTrendData {
  date: string;
  sessions: number;
  duration: number;
  commands: number;
}

export function SessionTrendsChart() {
  const [activeView, setActiveView] = useState<"sessions" | "duration">("sessions");

  const { data: trendsData, isLoading } = useQuery<SessionTrendData[]>({
    queryKey: ["/api/dashboard/trends", 30],
    enabled: true,
  });

  const chartData = trendsData?.map(item => ({
    ...item,
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: activeView === "sessions" ? item.sessions : Math.round(item.duration / 60), // Convert to minutes
  })) || [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Session Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="session-trends-chart">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Session Trends</CardTitle>
          <div className="flex space-x-2">
            <Button
              variant={activeView === "sessions" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveView("sessions")}
              data-testid="button-view-sessions"
            >
              Sessions
            </Button>
            <Button
              variant={activeView === "duration" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveView("duration")}
              data-testid="button-view-duration"
            >
              Duration
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis 
                  dataKey="date" 
                  className="text-xs fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  className="text-xs fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  strokeWidth={3}
                  dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-sm text-muted-foreground">
                No session data available yet. Start uploading sessions to see trends.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
