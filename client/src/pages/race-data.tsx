import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UploadZone } from "@/components/ui/upload-zone";
import { Search, Download, Eye, Trash2, FileText, Calendar, BarChart3 } from "lucide-react";

interface RaceData {
  id: string;
  sessionId: string;
  fileName: string;
  filePath: string;
  rawData?: any;
  processedData?: any;
  isProcessed: boolean;
  uploadedAt: string;
}

export default function RaceDataPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: raceDataFiles = [], isLoading } = useQuery<RaceData[]>({
    queryKey: ["/api/race-data"],
  });

  const filteredRaceData = raceDataFiles.filter(file =>
    file.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6" data-testid="race-data-page">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Race Data</h1>
          <p className="text-muted-foreground">Upload and analyze CSV race timing and performance data</p>
        </div>
        <Button data-testid="button-export-all">
          <Download className="h-4 w-4 mr-2" />
          Export All
        </Button>
      </div>

      {/* Upload and Stats Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <UploadZone
            type="csv"
            title="Upload Race Data"
            description="CSV files with race timing and performance data"
            accept=".csv"
            maxSize={10 * 1024 * 1024}
          />
        </div>
        
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Files</p>
                  <p className="text-2xl font-bold text-card-foreground">{raceDataFiles.length}</p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <FileText className="h-6 w-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Processed</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {raceDataFiles.filter(f => f.isProcessed).length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-chart-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Race Performance Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Race Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-card-foreground mb-2">Performance Charts Coming Soon</h3>
            <p className="text-muted-foreground">
              Upload CSV race data to see performance trends, split times, and comparative analysis
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Race Data Files List */}
      <Card data-testid="race-data-list">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Race Data Files</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search race data files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
                data-testid="input-search-race-data"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="p-4 border border-border rounded-lg">
                  <div className="flex items-start space-x-4">
                    <Skeleton className="w-12 h-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                </div>
              ))
            ) : filteredRaceData.length > 0 ? (
              filteredRaceData.map((file) => (
                <div key={file.id} className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors" data-testid={`race-data-file-${file.id}`}>
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="h-6 w-6 text-secondary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-card-foreground truncate">{file.fileName}</h3>
                        <Badge className={file.isProcessed ? "bg-chart-4/10 text-chart-4" : "bg-muted text-muted-foreground"}>
                          {file.isProcessed ? "Processed" : "Pending"}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {formatDate(file.uploadedAt)}
                        </span>
                      </div>
                      
                      {file.processedData && (
                        <div className="mb-3">
                          <p className="text-sm text-muted-foreground">
                            Race analysis available - view performance metrics and split times
                          </p>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" data-testid={`button-view-data-${file.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          View Data
                        </Button>
                        
                        <Button variant="outline" size="sm" data-testid={`button-download-csv-${file.id}`}>
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                        
                        {file.isProcessed && (
                          <Button variant="outline" size="sm" data-testid={`button-view-analysis-${file.id}`}>
                            <BarChart3 className="h-4 w-4 mr-1" />
                            Analysis
                          </Button>
                        )}
                        
                        <Button variant="outline" size="sm" data-testid={`button-delete-race-data-${file.id}`}>
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No race data found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? "Try adjusting your search terms" : "Upload your first CSV race data file to get started"}
                </p>
                {searchQuery && (
                  <Button onClick={() => setSearchQuery("")} variant="outline">
                    Clear Search
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Sample CSV Format Guide */}
      <Card>
        <CardHeader>
          <CardTitle>CSV Format Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Upload CSV files containing race timing and performance data. Your CSV should include the following columns:
            </p>
            <div className="bg-muted/30 p-4 rounded-lg font-mono text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Required Columns:</h4>
                  <ul className="space-y-1 text-xs">
                    <li>• timestamp (time in race)</li>
                    <li>• stroke_rate (strokes per minute)</li>
                    <li>• distance (meters from start)</li>
                    <li>• split_time (500m split time)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Optional Columns:</h4>
                  <ul className="space-y-1 text-xs">
                    <li>• heart_rate</li>
                    <li>• boat_speed</li>
                    <li>• power_output</li>
                    <li>• position (race position)</li>
                  </ul>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Example: timestamp,stroke_rate,distance,split_time,heart_rate,boat_speed
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
