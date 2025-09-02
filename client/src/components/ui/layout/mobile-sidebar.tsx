import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  Calendar, 
  FileText, 
  Mic, 
  Plus, 
  Settings, 
  Upload,
  Video,
  Waves,
  Brain,
  X,
  Download
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3, current: true },
  { name: "Upload", href: "/upload", icon: Upload, current: false },
  { name: "Audio Analysis", href: "/audio-analysis", icon: Mic, current: false },
  { name: "Race Data", href: "/race-data", icon: FileText, current: false },
  { name: "Timeline", href: "/timeline", icon: Calendar, current: false },
  { name: "Settings", href: "/settings", icon: Settings, current: false },
];

interface MobileSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export function MobileSidebar({ sidebarOpen, setSidebarOpen }: MobileSidebarProps) {
  const [location] = useLocation();

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:bg-card md:border-r md:border-border md:flex-col" data-testid="sidebar">
        {/* Logo and branding */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Waves className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-card-foreground">Coxswain Vault</h1>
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
        
        {/* Desktop Export Button */}
        <div className="p-4 border-t border-border">
          <Button 
            variant="outline" 
            className="w-full justify-start" 
            data-testid="button-export-data-desktop"
          >
            <Download className="h-4 w-4 mr-3" />
            Export Data
          </Button>
        </div>
        
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-black/50" />
          
          {/* Mobile Sidebar */}
          <div 
            className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Waves className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-sm font-semibold text-card-foreground">Coxswain Vault</h1>
                  <p className="text-xs text-muted-foreground">Performance Analytics</p>
                </div>
              </div>
              <button 
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-md hover:bg-muted"
                data-testid="close-mobile-sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Mobile Navigation */}
            <nav className="flex-1 p-4 space-y-2">
              {navigation.map((item) => {
                const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
                const Icon = item.icon;
                
                return (
                  <Link key={item.name} href={item.href}>
                    <button
                      className={cn(
                        "w-full flex items-center space-x-3 px-3 py-3 rounded-md text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-card-foreground"
                      )}
                      onClick={() => setSidebarOpen(false)}
                      data-testid={`mobile-nav-${item.name.toLowerCase().replace(' ', '-')}`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.name}</span>
                    </button>
                  </Link>
                );
              })}
            </nav>
            
            {/* Mobile Actions */}
            <div className="p-4 border-t border-border space-y-2">
              <Button 
                variant="outline"
                className="w-full justify-start" 
                onClick={() => setSidebarOpen(false)}
                data-testid="mobile-button-export-data"
              >
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button 
                className="w-full" 
                onClick={() => setSidebarOpen(false)}
                data-testid="mobile-button-quick-upload"
              >
                <Plus className="h-4 w-4 mr-2" />
                Quick Upload
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}