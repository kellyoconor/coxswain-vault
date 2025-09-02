import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Brain, 
  Mic, 
  TrendingUp, 
  Users, 
  Share2, 
  MessageSquare, 
  CheckCircle,
  AlertCircle,
  BarChart3,
  Clock,
  Volume2
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface CoachingInsight {
  id: string;
  insightType: string;
  title: string;
  description: string;
  actionableAdvice: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  confidenceScore: number;
  severity: string;
  isRead: boolean;
  generatedAt: string;
}

interface SpeechPattern {
  id: string;
  averagePace: number;
  pauseCount: number;
  totalPauseTime: number;
  fillerWordCount: number;
  fillerWords: Record<string, number>;
  toneAnalysis: {
    confidence: number;
    clarity: number;
    energy: number;
  };
  commandClarityScore: number;
  improvementSuggestions: string[];
  analyzedAt: string;
}

export default function CoachingInsights() {
  const [activeTab, setActiveTab] = useState("insights");

  const { data: insights, isLoading: loadingInsights } = useQuery({
    queryKey: ["/api/coaching-insights"],
    select: (data: CoachingInsight[]) => data || []
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (insightId: string) => 
      await apiRequest(`/api/coaching-insights/${insightId}/read`, "PATCH"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/coaching-insights"] });
    }
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "error": return "destructive";
      case "warning": return "warning";  
      case "success": return "success";
      default: return "secondary";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "error": return <AlertCircle className="w-4 h-4" />;
      case "warning": return <AlertCircle className="w-4 h-4" />;
      case "success": return <CheckCircle className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      {/* NK Sports Professional Features Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">Coaching Insights</h1>
            <p className="text-blue-100 mt-2">Advanced audio analysis and performance coaching for rowing</p>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-blue-100">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-100 rounded-full"></div>
                <span>Waterproof Recording</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-100 rounded-full"></div>
                <span>AI Speech Analysis</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-100 rounded-full"></div>
                <span>Performance Metrics</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-100 rounded-full"></div>
                <span>Team Collaboration</span>
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="w-20 h-20 bg-white/20 rounded-lg flex items-center justify-center">
              <Brain className="h-10 w-10 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col space-y-3 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Advanced Analytics</h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Comprehensive coaching insights and performance analysis tools
          </p>
        </div>
        <Button variant="outline" className="w-full md:w-auto">
          <Share2 className="w-4 h-4 mr-2" />
          Share Analysis
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 md:space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 gap-1">
          <TabsTrigger value="insights" className="text-xs md:text-sm">Insights</TabsTrigger>
          <TabsTrigger value="patterns" className="text-xs md:text-sm">Patterns</TabsTrigger>
          <TabsTrigger value="progress" className="text-xs md:text-sm">Progress</TabsTrigger>
          <TabsTrigger value="collaboration" className="text-xs md:text-sm">Team</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-4 md:space-y-6">
          <div className="grid gap-3 md:gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Insights</CardTitle>
                <Brain className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{insights?.length || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Generated this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Unread Insights</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {insights?.filter(i => !i.isRead).length || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Require attention
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {insights?.length ? 
                    Math.round(insights.reduce((acc, i) => acc + (i.confidenceScore * 100), 0) / insights.length) 
                    : 0}%
                </div>
                <p className="text-xs text-muted-foreground">
                  AI confidence score
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Recent Insights</h2>
            {loadingInsights ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Card key={i}>
                    <CardHeader className="animate-pulse">
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : insights?.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Brain className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Insights Yet</h3>
                  <p className="text-muted-foreground text-center max-w-sm">
                    Upload and analyze audio recordings to get AI-powered coaching insights
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {insights?.map((insight) => (
                  <Card key={insight.id} className={`transition-all ${insight.isRead ? 'opacity-75' : 'ring-2 ring-blue-500/20'}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {getSeverityIcon(insight.severity)}
                            <CardTitle className="text-lg">{insight.title}</CardTitle>
                            <Badge variant={getSeverityColor(insight.severity) as any}>
                              {Math.round(insight.confidenceScore * 100)}% confident
                            </Badge>
                          </div>
                          <CardDescription>{insight.description}</CardDescription>
                        </div>
                        {!insight.isRead && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => markAsReadMutation.mutate(insight.id)}
                          >
                            Mark Read
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-sm text-green-700 mb-2">Immediate Actions</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            {insight.actionableAdvice.immediate.map((advice, idx) => (
                              <li key={idx} className="text-muted-foreground">{advice}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm text-blue-700 mb-2">Short-term Goals</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            {insight.actionableAdvice.shortTerm.map((advice, idx) => (
                              <li key={idx} className="text-muted-foreground">{advice}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm text-purple-700 mb-2">Long-term Development</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            {insight.actionableAdvice.longTerm.map((advice, idx) => (
                              <li key={idx} className="text-muted-foreground">{advice}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4 md:space-y-6">
          <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="w-5 h-5" />
                  Speech Analysis Overview
                </CardTitle>
                <CardDescription>
                  Key metrics from your recent recordings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Speaking Pace</span>
                    <span className="text-sm text-muted-foreground">150 WPM</span>
                  </div>
                  <Progress value={75} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">Optimal range: 140-160 WPM</p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Command Clarity</span>
                    <span className="text-sm text-muted-foreground">78/100</span>
                  </div>
                  <Progress value={78} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">Good clarity, room for improvement</p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Confidence</span>
                    <span className="text-sm text-muted-foreground">75%</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Energy Level</span>
                    <span className="text-sm text-muted-foreground">70%</span>
                  </div>
                  <Progress value={70} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Volume2 className="w-5 h-5" />
                  Filler Word Analysis
                </CardTitle>
                <CardDescription>
                  Most common filler words in your speech
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm">"um"</span>
                    <Badge variant="secondary">3 times</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm">"like"</span>
                    <Badge variant="secondary">3 times</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm">"uh"</span>
                    <Badge variant="secondary">2 times</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-4">
                  Total: 8 filler words detected
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Progress Tracking
              </CardTitle>
              <CardDescription>
                Track your improvement over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-16">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Progress Tracking Coming Soon</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  Analyze multiple sessions to see your coaching progress over time
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="collaboration" className="space-y-4 md:space-y-6">
          <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="w-5 h-5" />
                  Share Recordings
                </CardTitle>
                <CardDescription>
                  Share recordings with coaches or teammates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  <Share2 className="w-4 h-4 mr-2" />
                  Create Share Link
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  Generate secure links to share recordings with permission controls
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Team Feedback
                </CardTitle>
                <CardDescription>
                  Collaborate with your team on shared recordings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-2 border rounded">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-medium">John Coach</p>
                      <p className="text-xs text-muted-foreground">Left feedback on your latest recording</p>
                    </div>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex items-center gap-3 p-2 border rounded">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>SM</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Sarah Teammate</p>
                      <p className="text-xs text-muted-foreground">Shared a recording with you</p>
                    </div>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}