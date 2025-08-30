import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UploadZone } from "@/components/ui/upload-zone";
import { Search, Play, Download, Eye, Trash2, Video, Calendar, Clock } from "lucide-react";

interface VideoFile {
  id: string;
  sessionId: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  duration?: number;
  thumbnailPath?: string;
  isProcessed: boolean;
  uploadedAt: string;
}

export default function VideoReview() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  const { data: videoFiles = [], isLoading } = useQuery<VideoFile[]>({
    queryKey: ["/api/video-files"],
  });

  const filteredVideoFiles = videoFiles.filter(file =>
    file.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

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
    <div className="space-y-6" data-testid="video-review-page">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Video Review</h1>
          <p className="text-muted-foreground">Upload and review race recordings and training videos</p>
        </div>
        <Button data-testid="button-create-playlist">
          Create Playlist
        </Button>
      </div>

      {/* Upload and Stats Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <UploadZone
            type="video"
            title="Upload Video"
            description="Supports MP4, MOV, AVI (Max 500MB)"
            accept=".mp4,.mov,.avi"
            maxSize={500 * 1024 * 1024}
          />
        </div>
        
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Videos</p>
                  <p className="text-2xl font-bold text-card-foreground">{videoFiles.length}</p>
                </div>
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <Video className="h-6 w-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Duration</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {Math.floor((videoFiles.reduce((acc, file) => acc + (file.duration || 0), 0)) / 60)}m
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Storage Used</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {formatFileSize(videoFiles.reduce((acc, file) => acc + file.fileSize, 0))}
                  </p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <Video className="h-6 w-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Video Player Section */}
      {selectedVideo && (
        <Card data-testid="video-player-section">
          <CardHeader>
            <CardTitle>Video Player</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
              <video controls className="w-full h-full rounded-lg" data-testid={`video-player-${selectedVideo}`}>
                <source src={videoFiles.find(v => v.id === selectedVideo)?.filePath} type={videoFiles.find(v => v.id === selectedVideo)?.mimeType} />
                Your browser does not support the video element.
              </video>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h3 className="font-medium">{videoFiles.find(v => v.id === selectedVideo)?.fileName}</h3>
                <p className="text-sm text-muted-foreground">
                  Duration: {formatDuration(videoFiles.find(v => v.id === selectedVideo)?.duration)}
                </p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setSelectedVideo(null)}
                data-testid="button-close-player"
              >
                Close Player
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Video Files List */}
      <Card data-testid="video-files-list">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Video Files</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search video files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
                data-testid="input-search-videos"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="border border-border rounded-lg overflow-hidden">
                  <Skeleton className="aspect-video w-full" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                </div>
              ))
            ) : filteredVideoFiles.length > 0 ? (
              filteredVideoFiles.map((file) => (
                <div key={file.id} className="border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow" data-testid={`video-file-${file.id}`}>
                  {/* Video Thumbnail */}
                  <div className="aspect-video bg-muted flex items-center justify-center relative group cursor-pointer"
                       onClick={() => setSelectedVideo(file.id)}>
                    {file.thumbnailPath ? (
                      <img src={file.thumbnailPath} alt={file.fileName} className="w-full h-full object-cover" />
                    ) : (
                      <Video className="h-16 w-16 text-muted-foreground" />
                    )}
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="h-12 w-12 text-white" />
                    </div>
                    <div className="absolute bottom-2 right-2 bg-black/75 text-white text-xs px-2 py-1 rounded">
                      {formatDuration(file.duration)}
                    </div>
                  </div>
                  
                  {/* Video Info */}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-sm font-medium text-card-foreground truncate flex-1">{file.fileName}</h3>
                      <Badge className={file.isProcessed ? "bg-chart-4/10 text-chart-4" : "bg-muted text-muted-foreground ml-2"}>
                        {file.isProcessed ? "Ready" : "Processing"}
                      </Badge>
                    </div>
                    
                    <div className="space-y-1 text-xs text-muted-foreground mb-3">
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {formatDate(file.uploadedAt)}
                      </div>
                      <div>{formatFileSize(file.fileSize)} • {file.mimeType}</div>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => setSelectedVideo(file.id)}
                        data-testid={`button-play-video-${file.id}`}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Play
                      </Button>
                      
                      <Button variant="outline" size="sm" data-testid={`button-download-video-${file.id}`}>
                        <Download className="h-3 w-3" />
                      </Button>
                      
                      <Button variant="outline" size="sm" data-testid={`button-delete-video-${file.id}`}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <Video className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No videos found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? "Try adjusting your search terms" : "Upload your first video recording to get started"}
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

      {/* Video Analysis Tools */}
      <Card>
        <CardHeader>
          <CardTitle>Video Analysis Tools</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="flex flex-col items-center p-6 h-auto space-y-2" data-testid="button-frame-analysis">
              <Eye className="h-8 w-8 text-primary" />
              <span className="font-medium">Frame Analysis</span>
              <span className="text-xs text-muted-foreground text-center">Analyze technique frame by frame</span>
            </Button>
            
            <Button variant="outline" className="flex flex-col items-center p-6 h-auto space-y-2" data-testid="button-split-comparison">
              <Video className="h-8 w-8 text-secondary" />
              <span className="font-medium">Split Comparison</span>
              <span className="text-xs text-muted-foreground text-center">Compare race segments</span>
            </Button>
            
            <Button variant="outline" className="flex flex-col items-center p-6 h-auto space-y-2" data-testid="button-annotation-tools">
              <Video className="h-8 w-8 text-accent" />
              <span className="font-medium">Annotation Tools</span>
              <span className="text-xs text-muted-foreground text-center">Add notes and markers</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
