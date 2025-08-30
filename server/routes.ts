import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { insertSessionSchema, insertAudioFileSchema, insertVideoFileSchema, insertRaceDataSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";

// Mock user ID for development - in production this would come from authentication
const MOCK_USER_ID = "user-1";

export async function registerRoutes(app: Express): Promise<Server> {
  const objectStorageService = new ObjectStorageService();

  // Dashboard stats endpoint
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats(MOCK_USER_ID);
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
      const trends = await storage.getSessionTrends(MOCK_USER_ID, days);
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
      const wordFrequencies = await storage.getUserWordFrequencies(MOCK_USER_ID, startDate, endDate);
      res.json(wordFrequencies);
    } catch (error) {
      console.error("Error fetching word frequencies:", error);
      res.status(500).json({ error: "Failed to fetch word frequencies" });
    }
  });

  // Insights endpoint
  app.get("/api/insights", async (req, res) => {
    try {
      const insights = await storage.getUserInsights(MOCK_USER_ID);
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
