import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { UploadZone } from "@/components/ui/upload-zone";
import { WordFrequencyChart } from "@/components/ui/charts/word-frequency-chart";
import { Search, Play, Pause, Download, Eye, Trash2, Mic, Clock, FileAudio, Brain, Zap } from "lucide-react";

interface AudioFile {
  id: string;
  sessionId: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  transcription?: string;
  isProcessed: boolean;
  processingStatus: string;
  uploadedAt: string;
}

export default function AudioAnalysis() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAudio, setSelectedAudio] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: audioFiles = [], isLoading } = useQuery<AudioFile[]>({
    queryKey: ["/api/audio-files"],
  });

  const analyzeAudioMutation = useMutation({
    mutationFn: async (audioFileId: string) => {
      const response = await fetch(`/api/audio-files/${audioFileId}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        throw new Error('Failed to analyze audio');
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Analysis Complete",
        description: "Speech patterns analyzed and coaching insights generated!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const filteredAudioFiles = audioFiles.filter(file =>
    file.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (file.transcription && file.transcription.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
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

  const getStatusProgress = (status: string) => {
    switch (status) {
      case "completed":
        return 100;
      case "processing":
        return 50;
      case "failed":
        return 0;
      default:
        return 0;
    }
  };

  return (
    <div className="space-y-6" data-testid="audio-analysis-page">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Audio Analysis</h1>
          <p className="text-muted-foreground">Upload and analyze your coaching audio recordings</p>
        </div>
        <Button data-testid="button-bulk-actions">
          Bulk Actions
        </Button>
      </div>

      {/* Upload Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-1">
          <UploadZone
            type="audio"
            title="Upload Audio"
            description="Supports MP3, WAV, M4A (Max 100MB)"
            accept=".mp3,.wav,.m4a"
            maxSize={100 * 1024 * 1024}
          />
        </div>
        
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Mic className="h-5 w-5 mr-2" />
                Processing Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Files</span>
                  <span className="font-medium">{audioFiles.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Processed</span>
                  <span className="font-medium">{audioFiles.filter(f => f.isProcessed).length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Processing</span>
                  <span className="font-medium">{audioFiles.filter(f => f.processingStatus === 'processing').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Failed</span>
                  <span className="font-medium">{audioFiles.filter(f => f.processingStatus === 'failed').length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Word Frequency Analysis */}
      <WordFrequencyChart />

      {/* Audio Files List */}
      <Card data-testid="audio-files-list">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Audio Files</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search files or transcriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
                data-testid="input-search-audio"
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
                      <Skeleton className="h-3 w-64" />
                    </div>
                  </div>
                </div>
              ))
            ) : filteredAudioFiles.length > 0 ? (
              filteredAudioFiles.map((file) => (
                <div key={file.id} className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors" data-testid={`audio-file-${file.id}`}>
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileAudio className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-card-foreground truncate">{file.fileName}</h3>
                        <Badge className={getStatusColor(file.processingStatus)}>
                          {file.processingStatus}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-xs text-muted-foreground mb-2">
                        <span className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {new Date(file.uploadedAt).toLocaleDateString()}
                        </span>
                        <span>{formatFileSize(file.fileSize)}</span>
                        <span>{file.mimeType}</span>
                      </div>
                      
                      {file.processingStatus === 'processing' && (
                        <div className="mb-2">
                          <Progress value={getStatusProgress(file.processingStatus)} className="h-2" />
                        </div>
                      )}
                      
                      {file.transcription && (
                        <div className="mt-2">
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {file.transcription.substring(0, 150)}...
                          </p>
                        </div>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-2 mt-3 audio-file-actions">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedAudio(selectedAudio === file.id ? null : file.id)}
                          data-testid={`button-play-${file.id}`}
                        >
                          {selectedAudio === file.id ? (
                            <Pause className="h-4 w-4 mr-1" />
                          ) : (
                            <Play className="h-4 w-4 mr-1" />
                          )}
                          {selectedAudio === file.id ? 'Pause' : 'Play'}
                        </Button>
                        
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => analyzeAudioMutation.mutate(file.id)}
                          disabled={analyzeAudioMutation.isPending}
                          data-testid={`button-analyze-${file.id}`}
                        >
                          <Brain className="h-4 w-4 mr-1" />
                          {analyzeAudioMutation.isPending ? 'Analyzing...' : 'AI Analysis'}
                        </Button>
                        
                        {file.transcription && (
                          <Button variant="outline" size="sm" data-testid={`button-view-transcription-${file.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            View Full
                          </Button>
                        )}
                        
                        <Button variant="outline" size="sm" data-testid={`button-download-${file.id}`}>
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                        
                        <Button variant="outline" size="sm" data-testid={`button-delete-audio-${file.id}`}>
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {selectedAudio === file.id && file.filePath && (
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                      <audio controls className="w-full" data-testid={`audio-player-${file.id}`}>
                        <source src={file.filePath} type={file.mimeType} />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  )}
                  
                  {selectedAudio === file.id && file.transcription && (
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                      <h4 className="text-sm font-medium mb-2">Full Transcription</h4>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">{file.transcription}</p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <FileAudio className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No audio files found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? "Try adjusting your search terms" : "Upload your first audio recording to get started"}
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
    </div>
  );
}
