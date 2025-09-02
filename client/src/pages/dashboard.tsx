import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UploadZone } from "@/components/ui/upload-zone";
import { WordFrequencyChart } from "@/components/ui/charts/word-frequency-chart";
import { SessionTrendsChart } from "@/components/ui/charts/session-trends-chart";
import { useState } from "react";
import { 
  Activity, 
  Calendar, 
  Clock, 
  Trophy, 
  TrendingUp, 
  TrendingDown,
  Lightbulb,
  Target,
  Medal,
  Search,
  Eye,
  Download,
  Trash2,
  Mic,
  Video,
  FileText,
  BarChart3,
  FolderOutput,
  CalendarCheck,
  Plus,
  Waves
} from "lucide-react";

interface DashboardStats {
  totalSessions: number;
  totalWords: number;
  avgSessionTime: number;
  topCommand: string;
  topCommandFrequency: number;
  monthlyGrowth: {
    sessions: number;
    words: number;
    avgTime: number;
  };
}

interface Session {
  id: string;
  title: string;
  type: string;
  date: string;
  duration: number;
  notes?: string;
}

interface Insight {
  id: string;
  type: string;
  title: string;
  description: string;
  severity: string;
  generatedAt: string;
}

interface RecentActivity {
  id: string;
  type: "audio" | "video" | "csv";
  title: string;
  description: string;
  timestamp: string;
  status: "completed" | "processing" | "failed";
}

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionFilter, setSessionFilter] = useState("All Types");

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions", searchQuery, sessionFilter],
  });

  const { data: insights = [] } = useQuery<Insight[]>({
    queryKey: ["/api/insights"],
  });

  // Mock recent activity data - in a real app this would come from API
  const recentActivity: RecentActivity[] = [
    {
      id: "1",
      type: "audio",
      title: "Audio transcription completed",
      description: "Morning practice session - 34 minutes",
      timestamp: "2 hours ago",
      status: "completed"
    },
    {
      id: "2",
      type: "csv",
      title: "Race data uploaded",
      description: "Spring Regatta results - 8 races",
      timestamp: "5 hours ago",
      status: "completed"
    },
    {
      id: "3",
      type: "video",
      title: "Video upload in progress",
      description: "Championship race recording",
      timestamp: "Processing...",
      status: "processing"
    }
  ];

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const getSessionTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "practice":
        return "bg-primary/10 text-primary";
      case "race":
        return "bg-destructive/10 text-destructive";
      case "time_trial":
        return "bg-secondary/10 text-secondary";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "audio":
        return <Mic className="h-4 w-4" />;
      case "video":
        return <Video className="h-4 w-4" />;
      case "csv":
        return <FileText className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-chart-4/10 text-chart-4";
      case "processing":
        return "bg-accent/10 text-accent";
      case "failed":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      {/* NK Sports Hero Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">Performance Dashboard</h1>
            <p className="text-blue-100 mt-2">Professional rowing electronics & analytics platform</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-blue-100">
              <span>• Waterproof Electronics</span>
              <span>• Real-time Performance Data</span>
              <span>• Professional Grade Analytics</span>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="w-20 h-20 bg-white/20 rounded-lg flex items-center justify-center">
              <Waves className="h-10 w-10 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Training Analytics</h2>
          <p className="text-muted-foreground">Monitor your rowing performance metrics and insights</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="stat-total-sessions">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Sessions</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {statsLoading ? <Skeleton className="h-8 w-12" /> : stats?.totalSessions || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Mic className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-chart-4 mr-1" />
              <span className="text-chart-4 font-medium">+{stats?.monthlyGrowth.sessions || 0}%</span>
              <span className="text-muted-foreground ml-1">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-total-words">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Words Analyzed</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {statsLoading ? <Skeleton className="h-8 w-16" /> : (stats?.totalWords || 0).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-secondary" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-chart-4 mr-1" />
              <span className="text-chart-4 font-medium">+{stats?.monthlyGrowth.words || 0}%</span>
              <span className="text-muted-foreground ml-1">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-avg-session-time">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg. Session Time</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {statsLoading ? <Skeleton className="h-8 w-12" /> : `${stats?.avgSessionTime || 0}m`}
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-accent" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              {(stats?.monthlyGrowth.avgTime || 0) >= 0 ? (
                <TrendingUp className="h-4 w-4 text-chart-4 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 text-destructive mr-1" />
              )}
              <span className={`font-medium ${(stats?.monthlyGrowth.avgTime || 0) >= 0 ? 'text-chart-4' : 'text-destructive'}`}>
                {stats?.monthlyGrowth.avgTime || 0}%
              </span>
              <span className="text-muted-foreground ml-1">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-top-command">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Top Command</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {statsLoading ? <Skeleton className="h-8 w-16" /> : `"${stats?.topCommand || "N/A"}"`}
                </p>
              </div>
              <div className="w-12 h-12 bg-chart-5/10 rounded-lg flex items-center justify-center">
                <Trophy className="h-6 w-6 text-chart-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-muted-foreground">
                Used {stats?.topCommandFrequency || 0} times this month
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <UploadZone
          type="audio"
          title="Audio Upload"
          description="Supports MP3, WAV, M4A (Max 100MB)"
          accept=".mp3,.wav,.m4a"
          maxSize={100 * 1024 * 1024}
        />
        
        <UploadZone
          type="csv"
          title="Race Data"
          description="Race timing and performance data"
          accept=".csv"
          maxSize={10 * 1024 * 1024}
        />
        
        <UploadZone
          type="video"
          title="Video Upload"
          description="Supports MP4, MOV, AVI (Max 500MB)"
          accept=".mp4,.mov,.avi"
          maxSize={500 * 1024 * 1024}
        />
      </div>

      {/* Analytics Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WordFrequencyChart />
        <SessionTrendsChart />
      </div>

      {/* Recent Activity and Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card data-testid="recent-activity">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Activity</CardTitle>
                <Button variant="link" size="sm" data-testid="button-view-all-activity">
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-4 p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      activity.type === 'audio' ? 'bg-primary/10 text-primary' :
                      activity.type === 'csv' ? 'bg-secondary/10 text-secondary' :
                      'bg-accent/10 text-accent'
                    }`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">{activity.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                      <div className="flex items-center mt-2 space-x-4">
                        <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                        {activity.status === "completed" && (
                          <Button variant="link" size="sm" className="text-xs p-0 h-auto" data-testid={`button-view-analysis-${activity.id}`}>
                            View Analysis
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <Badge className={getStatusColor(activity.status)}>
                        {activity.status === "completed" ? "Completed" : 
                         activity.status === "processing" ? "Processing" : "Failed"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Insights */}
        <Card data-testid="performance-insights">
          <CardHeader>
            <CardTitle>Performance Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {insights.length > 0 ? insights.slice(0, 4).map((insight) => (
                <div key={insight.id} className={`p-4 rounded-lg border ${
                  insight.severity === 'success' ? 'bg-chart-4/10 border-chart-4/20' :
                  insight.severity === 'warning' ? 'bg-accent/10 border-accent/20' :
                  insight.severity === 'error' ? 'bg-destructive/10 border-destructive/20' :
                  'bg-primary/10 border-primary/20'
                }`}>
                  <div className="flex items-start space-x-3">
                    <div className={`mt-1 ${
                      insight.severity === 'success' ? 'text-chart-4' :
                      insight.severity === 'warning' ? 'text-accent' :
                      insight.severity === 'error' ? 'text-destructive' :
                      'text-primary'
                    }`}>
                      {insight.type.includes('consistency') ? <Lightbulb className="h-4 w-4" /> :
                       insight.type.includes('trend') ? <TrendingUp className="h-4 w-4" /> :
                       insight.type.includes('strategy') ? <Target className="h-4 w-4" /> :
                       <Medal className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-card-foreground">{insight.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{insight.description}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8">
                  <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No insights available yet.</p>
                  <p className="text-xs text-muted-foreground">Upload more sessions to get personalized insights.</p>
                </div>
              )}
              
              <Button className="w-full mt-6" data-testid="button-generate-report">
                Generate Full Report
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions Table */}
      <Card data-testid="recent-sessions">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Sessions</CardTitle>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search sessions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-sessions"
                />
              </div>
              <Select value={sessionFilter} onValueChange={setSessionFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Types">All Types</SelectItem>
                  <SelectItem value="practice">Practice</SelectItem>
                  <SelectItem value="race">Race</SelectItem>
                  <SelectItem value="time_trial">Time Trial</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Duration</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Files</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sessionsLoading ? (
                  Array.from({ length: 3 }).map((_, index) => (
                    <tr key={index}>
                      <td className="py-3 px-4"><Skeleton className="h-4 w-20" /></td>
                      <td className="py-3 px-4"><Skeleton className="h-4 w-16" /></td>
                      <td className="py-3 px-4"><Skeleton className="h-4 w-12" /></td>
                      <td className="py-3 px-4"><Skeleton className="h-4 w-16" /></td>
                      <td className="py-3 px-4"><Skeleton className="h-4 w-20" /></td>
                    </tr>
                  ))
                ) : sessions.length > 0 ? (
                  sessions.slice(0, 5).map((session) => (
                    <tr key={session.id} className="hover:bg-muted/30 transition-colors" data-testid={`session-row-${session.id}`}>
                      <td className="py-3 px-4">
                        <div className="text-sm font-medium text-card-foreground">
                          {new Date(session.date).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(session.date).toLocaleTimeString()}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getSessionTypeColor(session.type)}>
                          {session.type.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-card-foreground">
                        {session.duration ? formatDuration(session.duration) : 'N/A'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Mic className="h-4 w-4 text-primary" />
                          <Video className="h-4 w-4 text-accent" />
                          <FileText className="h-4 w-4 text-secondary" />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" data-testid={`button-view-session-${session.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-download-session-${session.id}`}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-delete-session-${session.id}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center">
                      <div className="flex flex-col items-center space-y-2">
                        <Calendar className="h-12 w-12 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">No sessions found</p>
                        <p className="text-xs text-muted-foreground">Start by uploading your first recording</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions Panel */}
      <Card data-testid="quick-actions">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="flex flex-col items-center p-6 h-auto space-y-2" data-testid="button-new-recording">
              <Mic className="h-8 w-8 text-primary" />
              <span className="font-medium">New Recording</span>
              <span className="text-xs text-muted-foreground">Start audio capture</span>
            </Button>
            
            <Button variant="outline" className="flex flex-col items-center p-6 h-auto space-y-2" data-testid="button-compare-sessions">
              <BarChart3 className="h-8 w-8 text-secondary" />
              <span className="font-medium">Compare Sessions</span>
              <span className="text-xs text-muted-foreground">Analyze trends</span>
            </Button>
            
            <Button variant="outline" className="flex flex-col items-center p-6 h-auto space-y-2" data-testid="button-export-data">
              <FolderOutput className="h-8 w-8 text-accent" />
              <span className="font-medium">Export Data</span>
              <span className="text-xs text-muted-foreground">Download reports</span>
            </Button>
            
            <Button variant="outline" className="flex flex-col items-center p-6 h-auto space-y-2" data-testid="button-schedule-review">
              <CalendarCheck className="h-8 w-8 text-chart-5" />
              <span className="font-medium">Schedule Review</span>
              <span className="text-xs text-muted-foreground">Set reminder</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
