import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { speechAnalysisService } from "./speechAnalysisService";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertSessionSchema, insertAudioFileSchema, insertVideoFileSchema, insertRaceDataSchema, insertSharedRecordingSchema, insertRecordingCommentSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import { nanoid } from "nanoid";
import fs from "fs";

// Mock user ID for development - can be overridden by authentication
const MOCK_USER_ID = "user-1";

// Helper to get user ID from request (mock or authenticated)
function getUserId(req: any): string {
  return req.user?.claims?.sub || MOCK_USER_ID;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const objectStorageService = new ObjectStorageService();

  // Set up authentication (optional for development)
  try {
    // Only setup auth if Replit environment variables are available
    if (process.env.REPL_ID) {
      await setupAuth(app);
    }
  } catch (error: any) {
    console.log("Auth setup skipped for development:", error.message);
  }

  // Auth user endpoint
  app.get('/api/auth/user', async (req, res) => {
    try {
      const userId = getUserId(req);
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats endpoint
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const userId = getUserId(req);
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Session trends endpoint
  app.get("/api/dashboard/trends", async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const userId = getUserId(req);
      const trends = await storage.getSessionTrends(userId, days);
      res.json(trends);
    } catch (error) {
      console.error("Error fetching session trends:", error);
      res.status(500).json({ error: "Failed to fetch session trends" });
    }
  });

  // Word frequency endpoint
  app.get("/api/dashboard/word-frequency", async (req, res) => {
    try {
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      const userId = getUserId(req);
      const wordFrequencies = await storage.getUserWordFrequencies(userId, startDate, endDate);
      res.json(wordFrequencies);
    } catch (error) {
      console.error("Error fetching word frequencies:", error);
      res.status(500).json({ error: "Failed to fetch word frequencies" });
    }
  });

  // Insights endpoint
  app.get("/api/insights", async (req, res) => {
    try {
      const userId = getUserId(req);
      const insights = await storage.getUserInsights(userId);
      res.json(insights);
    } catch (error) {
      console.error("Error fetching insights:", error);
      res.status(500).json({ error: "Failed to fetch insights" });
    }
  });

  // Sessions endpoints
  app.get("/api/sessions", async (req, res) => {
    try {
      const query = req.query.q as string;
      const type = req.query.type as string;
      
      if (query) {
        const sessions = await storage.searchSessions(MOCK_USER_ID, query, type);
        res.json(sessions);
      } else {
        const sessions = await storage.getUserSessions(MOCK_USER_ID);
        res.json(sessions);
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    try {
      const sessionData = insertSessionSchema.parse({
        ...req.body,
        userId: MOCK_USER_ID,
      });
      const session = await storage.createSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid session data", details: error.errors });
      } else {
        console.error("Error creating session:", error);
        res.status(500).json({ error: "Failed to create session" });
      }
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSessionWithFiles(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  app.put("/api/sessions/:id", async (req, res) => {
    try {
      const updates = insertSessionSchema.partial().parse(req.body);
      const session = await storage.updateSession(req.params.id, updates);
      res.json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid session data", details: error.errors });
      } else {
        console.error("Error updating session:", error);
        res.status(500).json({ error: "Failed to update session" });
      }
    }
  });

  app.delete("/api/sessions/:id", async (req, res) => {
    try {
      await storage.deleteSession(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting session:", error);
      res.status(500).json({ error: "Failed to delete session" });
    }
  });

  // File upload endpoints
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Audio file endpoints
  app.post("/api/audio-files", async (req, res) => {
    try {
      const audioFileData = insertAudioFileSchema.parse(req.body);
      
      // Normalize object path
      const objectPath = objectStorageService.normalizeObjectEntityPath(audioFileData.filePath);
      audioFileData.filePath = objectPath;

      const audioFile = await storage.createAudioFile(audioFileData);
      
      // TODO: Trigger transcription process here
      // This would involve calling a speech-to-text API like Google Speech-to-Text, AWS Transcribe, etc.
      
      res.status(201).json(audioFile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid audio file data", details: error.errors });
      } else {
        console.error("Error creating audio file:", error);
        res.status(500).json({ error: "Failed to create audio file" });
      }
    }
  });

  app.put("/api/audio-files/:id/transcription", async (req, res) => {
    try {
      const { transcription } = req.body;
      if (!transcription) {
        return res.status(400).json({ error: "Transcription is required" });
      }

      const audioFile = await storage.updateAudioFile(req.params.id, {
        transcription,
        isProcessed: true,
        processingStatus: "completed"
      });

      // TODO: Process transcription for word frequency analysis
      // This would involve parsing the transcription text and creating word frequency records

      res.json(audioFile);
    } catch (error) {
      console.error("Error updating transcription:", error);
      res.status(500).json({ error: "Failed to update transcription" });
    }
  });

  // Video file endpoints
  app.post("/api/video-files", async (req, res) => {
    try {
      const videoFileData = insertVideoFileSchema.parse(req.body);
      
      // Normalize object path
      const objectPath = objectStorageService.normalizeObjectEntityPath(videoFileData.filePath);
      videoFileData.filePath = objectPath;

      const videoFile = await storage.createVideoFile(videoFileData);
      res.status(201).json(videoFile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid video file data", details: error.errors });
      } else {
        console.error("Error creating video file:", error);
        res.status(500).json({ error: "Failed to create video file" });
      }
    }
  });

  // Race data endpoints
  app.post("/api/race-data", async (req, res) => {
    try {
      const raceDataRecord = insertRaceDataSchema.parse(req.body);
      
      // Normalize object path
      const objectPath = objectStorageService.normalizeObjectEntityPath(raceDataRecord.filePath);
      raceDataRecord.filePath = objectPath;

      const raceData = await storage.createRaceData(raceDataRecord);
      
      // TODO: Process CSV data here
      // This would involve parsing the CSV file and extracting race metrics
      
      res.status(201).json(raceData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid race data", details: error.errors });
      } else {
        console.error("Error creating race data:", error);
        res.status(500).json({ error: "Failed to create race data" });
      }
    }
  });

  // Speech analysis endpoints
  app.post("/api/audio-files/:id/analyze", async (req, res) => {
    try {
      const audioFileId = req.params.id;
      const audioFile = await storage.getAudioFile(audioFileId);
      
      if (!audioFile) {
        return res.status(404).json({ error: "Audio file not found" });
      }

      // For demo purposes, create mock analysis
      // In production, you would use speechAnalysisService.performCompleteAnalysis
      const mockSpeechPattern = {
        audioFileId: audioFile.id,
        sessionId: audioFile.sessionId,
        averagePace: 150,
        pauseCount: 12,
        totalPauseTime: 6.5,
        fillerWordCount: 8,
        fillerWords: { "um": 3, "uh": 2, "like": 3 },
        toneAnalysis: { confidence: 75, clarity: 80, energy: 70 },
        commandClarityScore: 78,
        improvementSuggestions: [
          "Consider reducing filler words to improve command clarity",
          "Practice maintaining consistent energy levels throughout the session"
        ]
      };

      const speechPattern = await storage.createSpeechPattern(mockSpeechPattern);

      // Generate coaching insights
      const mockInsight = {
        sessionId: audioFile.sessionId,
        userId: getUserId(req),
        speechPatternId: speechPattern.id,
        insightType: "clarity_boost",
        title: "Improve Command Clarity",
        description: "Your communication could be enhanced by reducing filler words and maintaining consistent pace",
        actionableAdvice: {
          immediate: ["Focus on speaking clearly without 'um' and 'uh'"],
          shortTerm: ["Practice commands at 140-160 words per minute"],
          longTerm: ["Develop a personal command vocabulary"]
        },
        confidenceScore: 0.85,
        severity: "info"
      };

      const coachingInsight = await storage.createCoachingInsight(mockInsight);

      res.json({ speechPattern, coachingInsight });
    } catch (error) {
      console.error("Error analyzing audio:", error);
      res.status(500).json({ error: "Failed to analyze audio" });
    }
  });

  // Get speech patterns for a session
  app.get("/api/sessions/:id/speech-patterns", async (req, res) => {
    try {
      const sessionId = req.params.id;
      const patterns = await storage.getSessionSpeechPatterns(sessionId);
      res.json(patterns);
    } catch (error) {
      console.error("Error fetching speech patterns:", error);
      res.status(500).json({ error: "Failed to fetch speech patterns" });
    }
  });

  // Coaching insights endpoints
  app.get("/api/coaching-insights", async (req, res) => {
    try {
      const userId = getUserId(req);
      const limit = parseInt(req.query.limit as string) || 20;
      const insights = await storage.getUserCoachingInsights(userId, limit);
      res.json(insights);
    } catch (error) {
      console.error("Error fetching coaching insights:", error);
      res.status(500).json({ error: "Failed to fetch coaching insights" });
    }
  });

  app.patch("/api/coaching-insights/:id/read", async (req, res) => {
    try {
      const insightId = req.params.id;
      await storage.markCoachingInsightAsRead(insightId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking insight as read:", error);
      res.status(500).json({ error: "Failed to mark insight as read" });
    }
  });

  // Sharing endpoints
  app.post("/api/sessions/:id/share", async (req, res) => {
    try {
      const sessionId = req.params.id;
      const userId = getUserId(req);
      const { sharedWith, permissions, expiresAt } = req.body;
      
      const shareToken = nanoid(32);
      
      const sharedRecording = await storage.createSharedRecording({
        sessionId,
        ownerId: userId,
        sharedWith: sharedWith || [],
        permissions: permissions || "view",
        shareToken,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        isPublic: false
      });

      res.json(sharedRecording);
    } catch (error) {
      console.error("Error sharing recording:", error);
      res.status(500).json({ error: "Failed to share recording" });
    }
  });

  app.get("/api/shared/:token", async (req, res) => {
    try {
      const token = req.params.token;
      const sharedRecording = await storage.getSharedRecordingByToken(token);
      
      if (!sharedRecording) {
        return res.status(404).json({ error: "Shared recording not found" });
      }

      if (sharedRecording.expiresAt && new Date() > sharedRecording.expiresAt) {
        return res.status(410).json({ error: "Shared recording has expired" });
      }

      const session = await storage.getSessionWithFiles(sharedRecording.sessionId);
      res.json({ sharedRecording, session });
    } catch (error) {
      console.error("Error fetching shared recording:", error);
      res.status(500).json({ error: "Failed to fetch shared recording" });
    }
  });

  // Comments on shared recordings
  app.post("/api/shared/:token/comments", async (req, res) => {
    try {
      const token = req.params.token;
      const userId = getUserId(req);
      const { content, timestamp, parentId } = req.body;
      
      const sharedRecording = await storage.getSharedRecordingByToken(token);
      if (!sharedRecording) {
        return res.status(404).json({ error: "Shared recording not found" });
      }

      const comment = await storage.createRecordingComment({
        sharedRecordingId: sharedRecording.id,
        userId,
        content,
        timestamp: timestamp || null,
        parentId: parentId || undefined
      });

      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  app.get("/api/shared/:token/comments", async (req, res) => {
    try {
      const token = req.params.token;
      const sharedRecording = await storage.getSharedRecordingByToken(token);
      
      if (!sharedRecording) {
        return res.status(404).json({ error: "Shared recording not found" });
      }

      const comments = await storage.getRecordingComments(sharedRecording.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  // Object serving endpoint
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
