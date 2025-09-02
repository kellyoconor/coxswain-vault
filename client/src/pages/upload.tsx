import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Upload, FileAudio, FileVideo, FileText, CheckCircle, X } from "lucide-react";

export default function UploadPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadAudioMutation = useMutation({
    mutationFn: async (data: { audioURL: string }) => 
      await apiRequest("/api/upload/audio", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      toast({
        title: "Success",
        description: "Audio file uploaded successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload audio",
        variant: "destructive",
      });
    },
  });

  const uploadVideoMutation = useMutation({
    mutationFn: async (data: { videoURL: string }) => 
      await apiRequest("/api/upload/video", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      toast({
        title: "Success",
        description: "Video file uploaded successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload video",
        variant: "destructive",
      });
    },
  });

  const uploadCSVMutation = useMutation({
    mutationFn: async (data: { csvURL: string }) => 
      await apiRequest("/api/upload/csv", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      toast({
        title: "Success",
        description: "CSV file uploaded successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload CSV",
        variant: "destructive",
      });
    },
  });

  const getUploadParameters = async () => {
    const response = await fetch("/api/objects/upload", {
      method: "POST",
    });
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleAudioUpload = (result: any) => {
    if (result.successful && result.successful[0]) {
      uploadAudioMutation.mutate({
        audioURL: result.successful[0].uploadURL,
      });
    }
  };

  const handleVideoUpload = (result: any) => {
    if (result.successful && result.successful[0]) {
      uploadVideoMutation.mutate({
        videoURL: result.successful[0].uploadURL,
      });
    }
  };

  const handleCSVUpload = (result: any) => {
    if (result.successful && result.successful[0]) {
      uploadCSVMutation.mutate({
        csvURL: result.successful[0].uploadURL,
      });
    }
  };

  return (
    <div className="space-y-6" data-testid="upload-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-foreground">Upload Files</h2>
          <p className="text-muted-foreground">Upload audio recordings, videos, and race data for analysis</p>
        </div>
      </div>

      {/* Upload Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Audio Upload */}
        <Card data-testid="upload-audio-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileAudio className="h-5 w-5 text-primary" />
              Audio Recording
            </CardTitle>
            <CardDescription>
              Upload audio recordings from training sessions for speech analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={52428800} // 50MB
              onGetUploadParameters={getUploadParameters}
              onComplete={handleAudioUpload}
              buttonClassName="w-full"
            >
              <div className="flex items-center justify-center gap-2">
                <Upload className="h-4 w-4" />
                <span>Upload Audio</span>
              </div>
            </ObjectUploader>
            {uploadAudioMutation.isPending && (
              <div className="mt-2 text-sm text-muted-foreground">
                Processing audio upload...
              </div>
            )}
            {uploadAudioMutation.isSuccess && (
              <div className="mt-2 flex items-center gap-1 text-sm text-green-600">
                <CheckCircle className="h-4 w-4" />
                Upload successful
              </div>
            )}
          </CardContent>
        </Card>

        {/* Video Upload */}
        <Card data-testid="upload-video-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileVideo className="h-5 w-5 text-primary" />
              Video Recording
            </CardTitle>
            <CardDescription>
              Upload video footage from training sessions for visual analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={104857600} // 100MB
              onGetUploadParameters={getUploadParameters}
              onComplete={handleVideoUpload}
              buttonClassName="w-full"
            >
              <div className="flex items-center justify-center gap-2">
                <Upload className="h-4 w-4" />
                <span>Upload Video</span>
              </div>
            </ObjectUploader>
            {uploadVideoMutation.isPending && (
              <div className="mt-2 text-sm text-muted-foreground">
                Processing video upload...
              </div>
            )}
            {uploadVideoMutation.isSuccess && (
              <div className="mt-2 flex items-center gap-1 text-sm text-green-600">
                <CheckCircle className="h-4 w-4" />
                Upload successful
              </div>
            )}
          </CardContent>
        </Card>

        {/* CSV Upload */}
        <Card data-testid="upload-csv-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Race Data (CSV)
            </CardTitle>
            <CardDescription>
              Upload race performance data in CSV format for detailed analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={10485760} // 10MB
              onGetUploadParameters={getUploadParameters}
              onComplete={handleCSVUpload}
              buttonClassName="w-full"
            >
              <div className="flex items-center justify-center gap-2">
                <Upload className="h-4 w-4" />
                <span>Upload CSV</span>
              </div>
            </ObjectUploader>
            {uploadCSVMutation.isPending && (
              <div className="mt-2 text-sm text-muted-foreground">
                Processing CSV upload...
              </div>
            )}
            {uploadCSVMutation.isSuccess && (
              <div className="mt-2 flex items-center gap-1 text-sm text-green-600">
                <CheckCircle className="h-4 w-4" />
                Upload successful
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upload Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Guidelines</CardTitle>
          <CardDescription>
            Best practices for optimal analysis results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <h4 className="font-medium mb-2">Audio Files</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Formats: MP3, WAV, M4A</li>
                <li>• Max size: 50MB</li>
                <li>• Clear audio quality recommended</li>
                <li>• Minimize background noise</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Video Files</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Formats: MP4, MOV, AVI</li>
                <li>• Max size: 100MB</li>
                <li>• Good lighting conditions</li>
                <li>• Stable camera positioning</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">CSV Files</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Standard CSV format</li>
                <li>• Max size: 10MB</li>
                <li>• Include headers</li>
                <li>• Time-based data preferred</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}