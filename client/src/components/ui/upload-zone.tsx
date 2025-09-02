import { useState } from "react";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { UploadResult } from '@uppy/core';
import { 
  CloudUpload, 
  FileAudio, 
  FileText, 
  Video,
  Mic,
  BarChart3,
  Film
} from "lucide-react";

interface UploadZoneProps {
  type: "audio" | "csv" | "video";
  title: string;
  description: string;
  accept: string;
  maxSize: number;
  sessionId?: string;
}

const iconMap = {
  audio: { icon: Mic, color: "text-primary", bgColor: "bg-primary/10", hoverColor: "hover:border-primary" },
  csv: { icon: BarChart3, color: "text-secondary", bgColor: "bg-secondary/10", hoverColor: "hover:border-secondary" },
  video: { icon: Film, color: "text-accent", bgColor: "bg-accent/10", hoverColor: "hover:border-accent" },
};

export function UploadZone({ type, title, description, accept, maxSize, sessionId }: UploadZoneProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const { icon: Icon, color, bgColor, hoverColor } = iconMap[type];

  const handleGetUploadParameters = async () => {
    try {
      const response = await apiRequest("POST", "/api/objects/upload");
      const data = await response.json();
      return {
        method: "PUT" as const,
        url: data.uploadURL,
      };
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Upload Error",
        description: "Failed to get upload URL. Please try again.",
      });
      throw error;
    }
  };

  const handleComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    setIsUploading(true);
    
    try {
      if (result.successful && result.successful.length > 0) {
        const file = result.successful[0];
        const uploadURL = file.uploadURL as string;
        
        // Create appropriate file record based on type
        let endpoint = "";
        let fileData = {
          sessionId: sessionId || "",
          fileName: file.name,
          filePath: uploadURL,
          fileSize: file.size,
          mimeType: file.type,
        };

        switch (type) {
          case "audio":
            endpoint = "/api/audio-files";
            break;
          case "video":
            endpoint = "/api/video-files";
            break;
          case "csv":
            endpoint = "/api/race-data";
            break;
        }

        await apiRequest("POST", endpoint, fileData);
        
        toast({
          title: "Upload Successful",
          description: `${file.name} has been uploaded successfully.`,
        });
      }
    } catch (error) {
      console.error("Error creating file record:", error);
      toast({
        variant: "destructive",
        title: "Upload Error",
        description: "File uploaded but failed to save record. Please try again.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="h-full" data-testid={`upload-zone-${type}`}>
      <CardHeader>
        <CardTitle className="flex items-center text-lg">
          <Icon className={`${color} mr-2 h-5 w-5`} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ObjectUploader
          maxNumberOfFiles={1}
          maxFileSize={maxSize}
          onGetUploadParameters={handleGetUploadParameters}
          onComplete={handleComplete}
          buttonClassName="w-full h-full p-0 bg-transparent hover:bg-transparent border-none"
        >
          <div className={`border-2 border-dashed border-border rounded-lg p-8 text-center transition-all duration-200 cursor-pointer ${hoverColor}`}>
            <div className={`w-16 h-16 ${bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <CloudUpload className={`h-8 w-8 ${color}`} />
            </div>
            <p className="text-sm font-medium text-card-foreground mb-2">
              {isUploading ? "Processing..." : "Drop files here"}
            </p>
            <p className="text-xs text-muted-foreground mb-4">{description}</p>
            <span 
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
              data-testid={`button-browse-${type}`}
            >
              {isUploading ? "Uploading..." : "Browse Files"}
            </span>
          </div>
        </ObjectUploader>
      </CardContent>
    </Card>
  );
}
