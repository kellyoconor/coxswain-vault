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
