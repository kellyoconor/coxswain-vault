import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  type: text("type").notNull(), // "practice", "race", "time_trial"
  date: timestamp("date").notNull(),
  duration: integer("duration"), // in seconds
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const audioFiles = pgTable("audio_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  transcription: text("transcription"),
  isProcessed: boolean("is_processed").default(false),
  processingStatus: text("processing_status").default("pending"), // "pending", "processing", "completed", "failed"
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const videoFiles = pgTable("video_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  duration: integer("duration"), // in seconds
  thumbnailPath: text("thumbnail_path"),
  isProcessed: boolean("is_processed").default(false),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const raceData = pgTable("race_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  rawData: jsonb("raw_data"), // parsed CSV data
  processedData: jsonb("processed_data"), // analyzed metrics
  isProcessed: boolean("is_processed").default(false),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const wordFrequency = pgTable("word_frequency", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  audioFileId: varchar("audio_file_id").notNull().references(() => audioFiles.id, { onDelete: "cascade" }),
  word: text("word").notNull(),
  frequency: integer("frequency").notNull(),
  context: jsonb("context"), // surrounding words or phrases
  timestamp: real("timestamp"), // time in audio when word was spoken
});

// Speech pattern analysis table
export const speechPatterns = pgTable("speech_patterns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  audioFileId: varchar("audio_file_id").notNull().references(() => audioFiles.id, { onDelete: "cascade" }),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  averagePace: real("average_pace"), // words per minute
  pauseCount: integer("pause_count"),
  totalPauseTime: real("total_pause_time"), // seconds
  fillerWordCount: integer("filler_word_count"),
  fillerWords: jsonb("filler_words"), // array of filler words with counts
  toneAnalysis: jsonb("tone_analysis"), // confidence, clarity, energy scores
  commandClarityScore: real("command_clarity_score"), // 0-100
  improvementSuggestions: jsonb("improvement_suggestions"),
  analyzedAt: timestamp("analyzed_at").defaultNow().notNull(),
});

// Coaching insights table  
export const coachingInsights = pgTable("coaching_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  speechPatternId: varchar("speech_pattern_id").references(() => speechPatterns.id, { onDelete: "cascade" }),
  insightType: text("insight_type").notNull(), // "pace_improvement", "clarity_boost", "command_effectiveness", etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  actionableAdvice: jsonb("actionable_advice"), // structured coaching recommendations
  confidenceScore: real("confidence_score"), // 0-1 AI confidence in insight
  severity: text("severity").default("info"), // "info", "warning", "success", "error"  
  isRead: boolean("is_read").default(false),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

// Shared recordings table for collaboration
export const sharedRecordings = pgTable("shared_recordings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  ownerId: varchar("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sharedWith: jsonb("shared_with"), // array of user IDs or email addresses
  permissions: text("permissions").default("view"), // "view", "comment", "analyze"
  shareToken: text("share_token").notNull().unique(), // for shareable links
  expiresAt: timestamp("expires_at"),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Comments on shared recordings
export const recordingComments = pgTable("recording_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sharedRecordingId: varchar("shared_recording_id").notNull().references(() => sharedRecordings.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  timestamp: real("timestamp"), // audio timestamp for contextual comments
  parentId: varchar("parent_id"), // self-reference will be added after table creation
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insights = pgTable("insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // "command_frequency", "session_duration", "performance_trend", etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  data: jsonb("data"), // insight-specific data
  severity: text("severity").default("info"), // "info", "warning", "success", "error"
  isRead: boolean("is_read").default(false),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  insights: many(insights),
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
  audioFiles: many(audioFiles),
  videoFiles: many(videoFiles),
  raceData: many(raceData),
  wordFrequencies: many(wordFrequency),
  insights: many(insights),
}));

export const audioFilesRelations = relations(audioFiles, ({ one, many }) => ({
  session: one(sessions, {
    fields: [audioFiles.sessionId],
    references: [sessions.id],
  }),
  wordFrequencies: many(wordFrequency),
  speechPatterns: many(speechPatterns),
}));

export const videoFilesRelations = relations(videoFiles, ({ one }) => ({
  session: one(sessions, {
    fields: [videoFiles.sessionId],
    references: [sessions.id],
  }),
}));

export const raceDataRelations = relations(raceData, ({ one }) => ({
  session: one(sessions, {
    fields: [raceData.sessionId],
    references: [sessions.id],
  }),
}));

export const wordFrequencyRelations = relations(wordFrequency, ({ one }) => ({
  session: one(sessions, {
    fields: [wordFrequency.sessionId],
    references: [sessions.id],
  }),
  audioFile: one(audioFiles, {
    fields: [wordFrequency.audioFileId],
    references: [audioFiles.id],
  }),
}));

export const speechPatternsRelations = relations(speechPatterns, ({ one, many }) => ({
  audioFile: one(audioFiles, {
    fields: [speechPatterns.audioFileId],
    references: [audioFiles.id],
  }),
  session: one(sessions, {
    fields: [speechPatterns.sessionId],
    references: [sessions.id],
  }),
  coachingInsights: many(coachingInsights),
}));

export const coachingInsightsRelations = relations(coachingInsights, ({ one }) => ({
  user: one(users, {
    fields: [coachingInsights.userId],
    references: [users.id],
  }),
  session: one(sessions, {
    fields: [coachingInsights.sessionId],
    references: [sessions.id],
  }),
  speechPattern: one(speechPatterns, {
    fields: [coachingInsights.speechPatternId],
    references: [speechPatterns.id],
  }),
}));

export const sharedRecordingsRelations = relations(sharedRecordings, ({ one, many }) => ({
  session: one(sessions, {
    fields: [sharedRecordings.sessionId],
    references: [sessions.id],
  }),
  owner: one(users, {
    fields: [sharedRecordings.ownerId],
    references: [users.id],
  }),
  comments: many(recordingComments),
}));

export const recordingCommentsRelations = relations(recordingComments, ({ one, many }) => ({
  sharedRecording: one(sharedRecordings, {
    fields: [recordingComments.sharedRecordingId],
    references: [sharedRecordings.id],
  }),
  user: one(users, {
    fields: [recordingComments.userId],
    references: [users.id],
  }),
  parent: one(recordingComments, {
    fields: [recordingComments.parentId],
    references: [recordingComments.id],
  }),
  replies: many(recordingComments),
}));

export const insightsRelations = relations(insights, ({ one }) => ({
  user: one(users, {
    fields: [insights.userId],
    references: [users.id],
  }),
  session: one(sessions, {
    fields: [insights.sessionId],
    references: [sessions.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export const insertAudioFileSchema = createInsertSchema(audioFiles).omit({
  id: true,
  uploadedAt: true,
});

export const insertVideoFileSchema = createInsertSchema(videoFiles).omit({
  id: true,
  uploadedAt: true,
});

export const insertRaceDataSchema = createInsertSchema(raceData).omit({
  id: true,
  uploadedAt: true,
});

export const insertWordFrequencySchema = createInsertSchema(wordFrequency).omit({
  id: true,
});

export const insertSpeechPatternSchema = createInsertSchema(speechPatterns).omit({
  id: true,
  analyzedAt: true,
});

export const insertCoachingInsightSchema = createInsertSchema(coachingInsights).omit({
  id: true,
  generatedAt: true,
});

export const insertSharedRecordingSchema = createInsertSchema(sharedRecordings).omit({
  id: true,
  createdAt: true,
});

export const insertRecordingCommentSchema = createInsertSchema(recordingComments).omit({
  id: true,
  createdAt: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  generatedAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

export type InsertAudioFile = z.infer<typeof insertAudioFileSchema>;
export type AudioFile = typeof audioFiles.$inferSelect;

export type InsertVideoFile = z.infer<typeof insertVideoFileSchema>;
export type VideoFile = typeof videoFiles.$inferSelect;

export type InsertRaceData = z.infer<typeof insertRaceDataSchema>;
export type RaceData = typeof raceData.$inferSelect;

export type InsertWordFrequency = z.infer<typeof insertWordFrequencySchema>;
export type WordFrequency = typeof wordFrequency.$inferSelect;

export type InsertSpeechPattern = z.infer<typeof insertSpeechPatternSchema>;
export type SpeechPattern = typeof speechPatterns.$inferSelect;

export type InsertCoachingInsight = z.infer<typeof insertCoachingInsightSchema>;
export type CoachingInsight = typeof coachingInsights.$inferSelect;

export type InsertSharedRecording = z.infer<typeof insertSharedRecordingSchema>;
export type SharedRecording = typeof sharedRecordings.$inferSelect;

export type InsertRecordingComment = z.infer<typeof insertRecordingCommentSchema>;
export type RecordingComment = typeof recordingComments.$inferSelect;

export type InsertInsight = z.infer<typeof insertInsightSchema>;
export type Insight = typeof insights.$inferSelect;

// Extended types for API responses
export type SessionWithFiles = Session & {
  audioFiles: AudioFile[];
  videoFiles: VideoFile[];
  raceData: RaceData[];
  wordFrequencies: WordFrequency[];
};

export type DashboardStats = {
  totalSessions: number;
  totalWords: number;
  avgSessionTime: number;
  topCommand: string;
  topCommandFrequency: number;
  monthlyGrowth: {
    sessions: number;
    words: number;
    avgTime: number;
  };
};

export type WordFrequencyData = {
  word: string;
  frequency: number;
  totalSessions: number;
};

export type SessionTrendData = {
  date: string;
  sessions: number;
  duration: number;
  commands: number;
};
