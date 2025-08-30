import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Search, Filter, Mic, Video, FileText, Clock, TrendingUp, BarChart3, Download, Eye } from "lucide-react";

interface TimelineEvent {
  id: string;
  type: "audio" | "video" | "csv" | "session";
  title: string;
  description: string;
  date: string;
  sessionId?: string;
  metadata?: {
    duration?: number;
    fileSize?: number;
    wordCount?: number;
  };
}

interface Session {
  id: string;
  title: string;
  type: string;
  date: string;
  duration?: number;
  notes?: string;
}

export default function Timeline() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("30");
  const [eventTypeFilter, setEventTypeFilter] = useState("all");

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
  });

  // Transform sessions into timeline events
  const timelineEvents: TimelineEvent[] = sessions.map(session => ({
    id: session.id,
    type: "session",
    title: session.title,
    description: `${session.type.replace('_', ' ')} session`,
    date: session.date,
    sessionId: session.id,
    metadata: {
      duration: session.duration,
    }
  }));

  // Mock additional file events - in real app these would come from separate API calls
  const additionalEvents: TimelineEvent[] = [
    {
      id: "audio-1",
      type: "audio",
      title: "Audio transcription completed",
      description: "Morning practice session recording processed",
      date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      metadata: { duration: 2040, wordCount: 247 }
    },
    {
      id: "csv-1", 
      type: "csv",
      title: "Race data uploaded",
      description: "Spring Regatta results - 8 races",
      date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      metadata: { fileSize: 15340 }
    },
    {
      id: "video-1",
      type: "video", 
      title: "Video upload completed",
      description: "Championship race recording",
      date: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      metadata: { duration: 900, fileSize: 125000000 }
    }
  ];

  const allEvents = [...timelineEvents, ...additionalEvents]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .filter(event => {
      const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           event.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = eventTypeFilter === "all" || event.type === eventTypeFilter;
      
      // Apply date filter
      const eventDate = new Date(event.date);
      const now = new Date();
      const daysAgo = parseInt(dateRange);
      const cutoffDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const matchesDate = eventDate >= cutoffDate;
      
      return matchesSearch && matchesType && matchesDate;
    });

  const getEventIcon = (type: string) => {
    switch (type) {
      case "audio":
        return <Mic className="h-5 w-5" />;
      case "video":
        return <Video className="h-5 w-5" />;
      case "csv":
        return <FileText className="h-5 w-5" />;
      case "session":
        return <BarChart3 className="h-5 w-5" />;
      default:
        return <Calendar className="h-5 w-5" />;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case "audio":
        return "bg-primary/10 text-primary border-primary/20";
      case "video":
        return "bg-accent/10 text-accent border-accent/20";
      case "csv":
        return "bg-secondary/10 text-secondary border-secondary/20";
      case "session":
        return "bg-chart-4/10 text-chart-4 border-chart-4/20";
      default:
        return "bg-muted/10 text-muted-foreground border-muted/20";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return "Just now";
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return null;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6" data-testid="timeline-page">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Timeline</h1>
          <p className="text-muted-foreground">Chronological view of all your coaching activities</p>
        </div>
        <Button data-testid="button-export-timeline">
          <Download className="h-4 w-4 mr-2" />
          Export Timeline
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-timeline"
              />
            </div>
            
            <Select value={eventTypeFilter} onValueChange={setEventTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Event Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="session">Sessions</SelectItem>
                <SelectItem value="audio">Audio Files</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
                <SelectItem value="csv">Race Data</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 3 months</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Timeline Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Events</p>
                <p className="text-2xl font-bold">{allEvents.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Sessions</p>
                <p className="text-2xl font-bold">{allEvents.filter(e => e.type === 'session').length}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-chart-4" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Audio Files</p>
                <p className="text-2xl font-bold">{allEvents.filter(e => e.type === 'audio').length}</p>
              </div>
              <Mic className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Videos</p>
                <p className="text-2xl font-bold">{allEvents.filter(e => e.type === 'video').length}</p>
              </div>
              <Video className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timeline Events */}
      <Card data-testid="timeline-events">
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {sessionsLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <Skeleton className="w-12 h-12 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </div>
              ))
            ) : allEvents.length > 0 ? (
              allEvents.map((event, index) => (
                <div key={event.id} className="relative" data-testid={`timeline-event-${event.id}`}>
                  {/* Timeline connector line */}
                  {index < allEvents.length - 1 && (
                    <div className="absolute left-6 top-12 w-0.5 h-8 bg-border"></div>
                  )}
                  
                  <div className="flex items-start space-x-4">
                    {/* Event icon */}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${getEventColor(event.type)} flex-shrink-0`}>
                      {getEventIcon(event.type)}
                    </div>
                    
                    {/* Event content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-medium text-card-foreground truncate">
                            {event.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {event.description}
                          </p>
                          
                          {/* Event metadata */}
                          {event.metadata && (
                            <div className="flex items-center space-x-4 mt-2">
                              {event.metadata.duration && (
                                <span className="flex items-center text-xs text-muted-foreground">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {formatDuration(event.metadata.duration)}
                                </span>
                              )}
                              {event.metadata.fileSize && (
                                <span className="text-xs text-muted-foreground">
                                  {formatFileSize(event.metadata.fileSize)}
                                </span>
                              )}
                              {event.metadata.wordCount && (
                                <span className="text-xs text-muted-foreground">
                                  {event.metadata.wordCount} words
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <span className="text-xs text-muted-foreground">
                            {formatDate(event.date)}
                          </span>
                          {event.sessionId && (
                            <Button variant="ghost" size="sm" data-testid={`button-view-event-${event.id}`}>
                              <Eye className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {/* Event type badge */}
                      <div className="mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {event.type === 'csv' ? 'Race Data' : event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No activities found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery || eventTypeFilter !== "all" 
                    ? "Try adjusting your search or filter criteria" 
                    : "Start uploading files and creating sessions to see your timeline"}
                </p>
                {(searchQuery || eventTypeFilter !== "all") && (
                  <div className="space-x-2">
                    {searchQuery && (
                      <Button onClick={() => setSearchQuery("")} variant="outline" size="sm">
                        Clear Search
                      </Button>
                    )}
                    {eventTypeFilter !== "all" && (
                      <Button onClick={() => setEventTypeFilter("all")} variant="outline" size="sm">
                        Show All Types
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Activity Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Activity Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <h4 className="text-sm font-medium text-muted-foreground">This Week</h4>
              <p className="text-2xl font-bold text-card-foreground">
                {allEvents.filter(e => {
                  const eventDate = new Date(e.date);
                  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                  return eventDate >= weekAgo;
                }).length}
              </p>
              <p className="text-xs text-muted-foreground">activities</p>
            </div>
            
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <h4 className="text-sm font-medium text-muted-foreground">Most Active Day</h4>
              <p className="text-lg font-bold text-card-foreground">Monday</p>
              <p className="text-xs text-muted-foreground">3 activities</p>
            </div>
            
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <h4 className="text-sm font-medium text-muted-foreground">Total Duration</h4>
              <p className="text-lg font-bold text-card-foreground">
                {formatDuration(allEvents.reduce((acc, event) => acc + (event.metadata?.duration || 0), 0))}
              </p>
              <p className="text-xs text-muted-foreground">recorded</p>
            </div>
            
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <h4 className="text-sm font-medium text-muted-foreground">Growth</h4>
              <p className="text-lg font-bold text-chart-4">+15%</p>
              <p className="text-xs text-muted-foreground">vs last month</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
