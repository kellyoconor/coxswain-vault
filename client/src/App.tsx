import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/ui/layout/sidebar";
import Dashboard from "@/pages/dashboard";
import AudioAnalysis from "@/pages/audio-analysis";
import RaceDataPage from "@/pages/race-data";
import VideoReview from "@/pages/video-review";
import Timeline from "@/pages/timeline";
import CoachingInsights from "@/pages/coaching-insights";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/audio-analysis" component={AudioAnalysis} />
      <Route path="/race-data" component={RaceDataPage} />
      <Route path="/video-review" component={VideoReview} />
      <Route path="/timeline" component={Timeline} />
      <Route path="/coaching-insights" component={CoachingInsights} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex h-screen bg-background" data-testid="app-shell">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="bg-card border-b border-border px-6 py-4" data-testid="app-header">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-card-foreground" data-testid="page-title">
                    CoxswainTracker
                  </h2>
                  <p className="text-muted-foreground">Rowing Performance Analytics</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <span data-testid="current-date">
                      {new Date().toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                  <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center" data-testid="user-avatar">
                    <span className="text-sm font-medium text-muted-foreground">U</span>
                  </div>
                </div>
              </div>
            </header>
            
            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-6" data-testid="main-content">
              <Router />
            </main>
          </div>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
