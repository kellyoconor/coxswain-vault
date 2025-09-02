import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MobileSidebar } from "@/components/ui/layout/mobile-sidebar";
import { useState } from "react";
import Dashboard from "@/pages/dashboard";
import UploadPage from "@/pages/upload";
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
      <Route path="/upload" component={UploadPage} />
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex h-screen bg-background" data-testid="app-shell">
          <MobileSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Mobile Header */}
            <header className="bg-card border-b border-border px-4 py-3 md:px-6 md:py-4" data-testid="app-header">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button 
                    className="md:hidden p-2 rounded-md hover:bg-muted"
                    onClick={() => setSidebarOpen(true)}
                    data-testid="mobile-menu-button"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  
                  <div>
                    <h2 className="text-xl md:text-2xl font-semibold text-card-foreground" data-testid="page-title">
                      Coxswain Vault
                    </h2>
                    <p className="text-sm text-muted-foreground hidden md:block">Rowing Performance Analytics</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 md:space-x-4">
                  <div className="hidden md:flex items-center space-x-2 text-sm text-muted-foreground">
                    <span data-testid="current-date">
                      {new Date().toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-muted rounded-full flex items-center justify-center" data-testid="user-avatar">
                    <span className="text-xs md:text-sm font-medium text-muted-foreground">KO</span>
                  </div>
                </div>
              </div>
            </header>
            
            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-4 md:p-6" data-testid="main-content">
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
