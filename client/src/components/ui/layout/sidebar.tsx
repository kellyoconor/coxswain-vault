import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  Activity, 
  BarChart3, 
  Calendar, 
  FileText, 
  Mic, 
  Plus, 
  Settings, 
  Video,
  Waves,
  Brain
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3, current: true },
  { name: "Audio Analysis", href: "/audio-analysis", icon: Mic, current: false },
  { name: "Coaching Insights", href: "/coaching-insights", icon: Brain, current: false },
  { name: "Race Data", href: "/race-data", icon: FileText, current: false },
  { name: "Video Review", href: "/video-review", icon: Video, current: false },
  { name: "Timeline", href: "/timeline", icon: Calendar, current: false },
  { name: "Settings", href: "/settings", icon: Settings, current: false },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      {/* Logo and branding */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Waves className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-card-foreground">CoxswainTracker</h1>
            <p className="text-sm text-muted-foreground">Performance Analytics</p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
          const Icon = item.icon;
          
          return (
            <Link key={item.name} href={item.href}>
              <button
                className={cn(
                  "w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-card-foreground"
                )}
                data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </button>
            </Link>
          );
        })}
      </nav>
      
      {/* Quick Upload */}
      <div className="p-4 border-t border-border">
        <Button className="w-full" data-testid="button-quick-upload">
          <Plus className="h-4 w-4 mr-2" />
          Quick Upload
        </Button>
      </div>
    </div>
  );
}
