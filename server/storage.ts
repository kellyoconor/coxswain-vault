import { 
  type User, 
  type InsertUser,
  type Session,
  type InsertSession,
  type AudioFile,
  type InsertAudioFile,
  type VideoFile,
  type InsertVideoFile,
  type RaceData,
  type InsertRaceData,
  type WordFrequency,
  type InsertWordFrequency,
  type Insight,
  type InsertInsight,
  type SpeechPattern,
  type InsertSpeechPattern,
  type CoachingInsight,
  type InsertCoachingInsight,
  type SharedRecording,
  type InsertSharedRecording,
  type RecordingComment,
  type InsertRecordingComment,
  type SessionWithFiles,
  type DashboardStats,
  type WordFrequencyData,
  type SessionTrendData,
  users,
  sessions,
  audioFiles,
  videoFiles,
  raceData,
  wordFrequency,
  insights,
  speechPatterns,
  coachingInsights,
  sharedRecordings,
  recordingComments
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, gte, lte, count } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Session methods
  createSession(session: InsertSession): Promise<Session>;
  getSession(id: string): Promise<Session | undefined>;
  getSessionWithFiles(id: string): Promise<SessionWithFiles | undefined>;
  getUserSessions(userId: string, limit?: number): Promise<Session[]>;
  updateSession(id: string, updates: Partial<InsertSession>): Promise<Session>;
  deleteSession(id: string): Promise<void>;

  // Audio file methods
  createAudioFile(audioFile: InsertAudioFile): Promise<AudioFile>;
  getAudioFile(id: string): Promise<AudioFile | undefined>;
  updateAudioFile(id: string, updates: Partial<InsertAudioFile>): Promise<AudioFile>;
  getSessionAudioFiles(sessionId: string): Promise<AudioFile[]>;

  // Video file methods
  createVideoFile(videoFile: InsertVideoFile): Promise<VideoFile>;
  getVideoFile(id: string): Promise<VideoFile | undefined>;
  updateVideoFile(id: string, updates: Partial<InsertVideoFile>): Promise<VideoFile>;
  getSessionVideoFiles(sessionId: string): Promise<VideoFile[]>;

  // Race data methods
  createRaceData(raceDataRecord: InsertRaceData): Promise<RaceData>;
  getRaceData(id: string): Promise<RaceData | undefined>;
  updateRaceData(id: string, updates: Partial<InsertRaceData>): Promise<RaceData>;
  getSessionRaceData(sessionId: string): Promise<RaceData[]>;

  // Word frequency methods
  createWordFrequency(wordFreq: InsertWordFrequency): Promise<WordFrequency>;
  getSessionWordFrequencies(sessionId: string): Promise<WordFrequency[]>;
  getUserWordFrequencies(userId: string, startDate?: Date, endDate?: Date): Promise<WordFrequencyData[]>;

  // Insight methods
  createInsight(insight: InsertInsight): Promise<Insight>;
  getUserInsights(userId: string, limit?: number): Promise<Insight[]>;
  markInsightAsRead(id: string): Promise<void>;

  // Speech pattern methods
  createSpeechPattern(pattern: InsertSpeechPattern): Promise<SpeechPattern>;
  getSpeechPattern(id: string): Promise<SpeechPattern | undefined>;
  getSpeechPatternByAudioFile(audioFileId: string): Promise<SpeechPattern | undefined>;
  getSessionSpeechPatterns(sessionId: string): Promise<SpeechPattern[]>;

  // Coaching insight methods
  createCoachingInsight(insight: InsertCoachingInsight): Promise<CoachingInsight>;
  getCoachingInsight(id: string): Promise<CoachingInsight | undefined>;
  getUserCoachingInsights(userId: string, limit?: number): Promise<CoachingInsight[]>;
  markCoachingInsightAsRead(id: string): Promise<void>;

  // Shared recording methods
  createSharedRecording(shared: InsertSharedRecording): Promise<SharedRecording>;
  getSharedRecording(id: string): Promise<SharedRecording | undefined>;
  getSharedRecordingByToken(token: string): Promise<SharedRecording | undefined>;
  getUserSharedRecordings(userId: string): Promise<SharedRecording[]>;
  updateSharedRecording(id: string, updates: Partial<InsertSharedRecording>): Promise<SharedRecording>;
  deleteSharedRecording(id: string): Promise<void>;

  // Recording comment methods
  createRecordingComment(comment: InsertRecordingComment): Promise<RecordingComment>;
  getRecordingComments(sharedRecordingId: string): Promise<RecordingComment[]>;
  deleteRecordingComment(id: string): Promise<void>;

  // Analytics methods
  getDashboardStats(userId: string): Promise<DashboardStats>;
  getSessionTrends(userId: string, days: number): Promise<SessionTrendData[]>;
  searchSessions(userId: string, query: string, type?: string): Promise<Session[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createSession(session: InsertSession): Promise<Session> {
    const [newSession] = await db
      .insert(sessions)
      .values(session)
      .returning();
    return newSession;
  }

  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session || undefined;
  }

  async getSessionWithFiles(id: string): Promise<SessionWithFiles | undefined> {
    const session = await this.getSession(id);
    if (!session) return undefined;

    const [sessionAudioFiles, sessionVideoFiles, sessionRaceData, sessionWordFrequencies] = await Promise.all([
      this.getSessionAudioFiles(id),
      this.getSessionVideoFiles(id),
      this.getSessionRaceData(id),
      this.getSessionWordFrequencies(id),
    ]);

    return {
      ...session,
      audioFiles: sessionAudioFiles,
      videoFiles: sessionVideoFiles,
      raceData: sessionRaceData,
      wordFrequencies: sessionWordFrequencies,
    };
  }

  async getUserSessions(userId: string, limit = 50): Promise<Session[]> {
    return await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(desc(sessions.date))
      .limit(limit);
  }

  async updateSession(id: string, updates: Partial<InsertSession>): Promise<Session> {
    const [updatedSession] = await db
      .update(sessions)
      .set(updates)
      .where(eq(sessions.id, id))
      .returning();
    return updatedSession;
  }

  async deleteSession(id: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.id, id));
  }

  async createAudioFile(audioFile: InsertAudioFile): Promise<AudioFile> {
    const [newAudioFile] = await db
      .insert(audioFiles)
      .values(audioFile)
      .returning();
    return newAudioFile;
  }

  async getAudioFile(id: string): Promise<AudioFile | undefined> {
    const [audioFile] = await db.select().from(audioFiles).where(eq(audioFiles.id, id));
    return audioFile || undefined;
  }

  async updateAudioFile(id: string, updates: Partial<InsertAudioFile>): Promise<AudioFile> {
    const [updatedAudioFile] = await db
      .update(audioFiles)
      .set(updates)
      .where(eq(audioFiles.id, id))
      .returning();
    return updatedAudioFile;
  }

  async getSessionAudioFiles(sessionId: string): Promise<AudioFile[]> {
    return await db
      .select()
      .from(audioFiles)
      .where(eq(audioFiles.sessionId, sessionId))
      .orderBy(desc(audioFiles.uploadedAt));
  }

  async createVideoFile(videoFile: InsertVideoFile): Promise<VideoFile> {
    const [newVideoFile] = await db
      .insert(videoFiles)
      .values(videoFile)
      .returning();
    return newVideoFile;
  }

  async getVideoFile(id: string): Promise<VideoFile | undefined> {
    const [videoFile] = await db.select().from(videoFiles).where(eq(videoFiles.id, id));
    return videoFile || undefined;
  }

  async updateVideoFile(id: string, updates: Partial<InsertVideoFile>): Promise<VideoFile> {
    const [updatedVideoFile] = await db
      .update(videoFiles)
      .set(updates)
      .where(eq(videoFiles.id, id))
      .returning();
    return updatedVideoFile;
  }

  async getSessionVideoFiles(sessionId: string): Promise<VideoFile[]> {
    return await db
      .select()
      .from(videoFiles)
      .where(eq(videoFiles.sessionId, sessionId))
      .orderBy(desc(videoFiles.uploadedAt));
  }

  async createRaceData(raceDataRecord: InsertRaceData): Promise<RaceData> {
    const [newRaceData] = await db
      .insert(raceData)
      .values(raceDataRecord)
      .returning();
    return newRaceData;
  }

  async getRaceData(id: string): Promise<RaceData | undefined> {
    const [raceDataRecord] = await db.select().from(raceData).where(eq(raceData.id, id));
    return raceDataRecord || undefined;
  }

  async updateRaceData(id: string, updates: Partial<InsertRaceData>): Promise<RaceData> {
    const [updatedRaceData] = await db
      .update(raceData)
      .set(updates)
      .where(eq(raceData.id, id))
      .returning();
    return updatedRaceData;
  }

  async getSessionRaceData(sessionId: string): Promise<RaceData[]> {
    return await db
      .select()
      .from(raceData)
      .where(eq(raceData.sessionId, sessionId))
      .orderBy(desc(raceData.uploadedAt));
  }

  async createWordFrequency(wordFreq: InsertWordFrequency): Promise<WordFrequency> {
    const [newWordFreq] = await db
      .insert(wordFrequency)
      .values(wordFreq)
      .returning();
    return newWordFreq;
  }

  async getSessionWordFrequencies(sessionId: string): Promise<WordFrequency[]> {
    return await db
      .select()
      .from(wordFrequency)
      .where(eq(wordFrequency.sessionId, sessionId))
      .orderBy(desc(wordFrequency.frequency));
  }

  async getUserWordFrequencies(userId: string, startDate?: Date, endDate?: Date): Promise<WordFrequencyData[]> {
    let query = db
      .select({
        word: wordFrequency.word,
        frequency: sql<number>`sum(${wordFrequency.frequency})`.as('frequency'),
        totalSessions: sql<number>`count(distinct ${wordFrequency.sessionId})`.as('totalSessions'),
      })
      .from(wordFrequency)
      .innerJoin(sessions, eq(wordFrequency.sessionId, sessions.id))
      .where(eq(sessions.userId, userId))
      .groupBy(wordFrequency.word)
      .orderBy(desc(sql`sum(${wordFrequency.frequency})`))
      .limit(50);

    if (startDate && endDate) {
      query = db
        .select({
          word: wordFrequency.word,
          frequency: sql<number>`sum(${wordFrequency.frequency})`.as('frequency'),
          totalSessions: sql<number>`count(distinct ${wordFrequency.sessionId})`.as('totalSessions'),
        })
        .from(wordFrequency)
        .innerJoin(sessions, eq(wordFrequency.sessionId, sessions.id))
        .where(
          and(
            eq(sessions.userId, userId),
            gte(sessions.date, startDate),
            lte(sessions.date, endDate)
          )
        )
        .groupBy(wordFrequency.word)
        .orderBy(desc(sql`sum(${wordFrequency.frequency})`))
        .limit(50);
    }

    return await query;
  }

  async createInsight(insight: InsertInsight): Promise<Insight> {
    const [newInsight] = await db
      .insert(insights)
      .values(insight)
      .returning();
    return newInsight;
  }

  async getUserInsights(userId: string, limit = 20): Promise<Insight[]> {
    return await db
      .select()
      .from(insights)
      .where(eq(insights.userId, userId))
      .orderBy(desc(insights.generatedAt))
      .limit(limit);
  }

  async markInsightAsRead(id: string): Promise<void> {
    await db
      .update(insights)
      .set({ isRead: true })
      .where(eq(insights.id, id));
  }

  async getDashboardStats(userId: string): Promise<DashboardStats> {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Get current period stats
    const [currentStats] = await db
      .select({
        totalSessions: count(sessions.id),
        avgDuration: sql<number>`avg(${sessions.duration})`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          gte(sessions.date, thirtyDaysAgo)
        )
      );

    // Get previous period stats for comparison
    const [previousStats] = await db
      .select({
        totalSessions: count(sessions.id),
        avgDuration: sql<number>`avg(${sessions.duration})`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          gte(sessions.date, sixtyDaysAgo),
          lte(sessions.date, thirtyDaysAgo)
        )
      );

    // Get total words and top command
    const [wordStats] = await db
      .select({
        totalWords: sql<number>`sum(${wordFrequency.frequency})`,
      })
      .from(wordFrequency)
      .innerJoin(sessions, eq(wordFrequency.sessionId, sessions.id))
      .where(
        and(
          eq(sessions.userId, userId),
          gte(sessions.date, thirtyDaysAgo)
        )
      );

    const [topCommandData] = await db
      .select({
        word: wordFrequency.word,
        frequency: sql<number>`sum(${wordFrequency.frequency})`,
      })
      .from(wordFrequency)
      .innerJoin(sessions, eq(wordFrequency.sessionId, sessions.id))
      .where(
        and(
          eq(sessions.userId, userId),
          gte(sessions.date, thirtyDaysAgo)
        )
      )
      .groupBy(wordFrequency.word)
      .orderBy(desc(sql`sum(${wordFrequency.frequency})`))
      .limit(1);

    const sessionGrowth = previousStats?.totalSessions > 0 
      ? ((currentStats.totalSessions - previousStats.totalSessions) / previousStats.totalSessions) * 100 
      : 0;

    const avgTimeGrowth = previousStats?.avgDuration > 0 
      ? ((currentStats.avgDuration - previousStats.avgDuration) / previousStats.avgDuration) * 100 
      : 0;

    return {
      totalSessions: currentStats.totalSessions,
      totalWords: wordStats?.totalWords || 0,
      avgSessionTime: Math.round((currentStats.avgDuration || 0) / 60), // Convert to minutes
      topCommand: topCommandData?.word || "",
      topCommandFrequency: topCommandData?.frequency || 0,
      monthlyGrowth: {
        sessions: Math.round(sessionGrowth),
        words: 8, // This would need more complex calculation
        avgTime: Math.round(avgTimeGrowth),
      },
    };
  }

  async getSessionTrends(userId: string, days: number): Promise<SessionTrendData[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return await db
      .select({
        date: sql<string>`date(${sessions.date})`,
        sessions: count(sessions.id),
        duration: sql<number>`sum(${sessions.duration})`,
        commands: sql<number>`sum(case when ${sessions.id} in (select session_id from ${wordFrequency}) then (select sum(frequency) from ${wordFrequency} where session_id = ${sessions.id}) else 0 end)`,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId),
          gte(sessions.date, startDate)
        )
      )
      .groupBy(sql`date(${sessions.date})`)
      .orderBy(sql`date(${sessions.date})`);
  }

  async searchSessions(userId: string, query: string, type?: string): Promise<Session[]> {
    let whereConditions = [
      eq(sessions.userId, userId),
      sql`(${sessions.title} ilike ${`%${query}%`} or ${sessions.notes} ilike ${`%${query}%`})`
    ];

    if (type && type !== "All Types") {
      whereConditions.push(eq(sessions.type, type.toLowerCase().replace(" ", "_")));
    }

    return await db
      .select()
      .from(sessions)
      .where(and(...whereConditions))
      .orderBy(desc(sessions.date))
      .limit(50);
  }

  // Speech pattern methods
  async createSpeechPattern(pattern: InsertSpeechPattern): Promise<SpeechPattern> {
    const [newPattern] = await db
      .insert(speechPatterns)
      .values(pattern)
      .returning();
    return newPattern;
  }

  async getSpeechPattern(id: string): Promise<SpeechPattern | undefined> {
    const [pattern] = await db
      .select()
      .from(speechPatterns)
      .where(eq(speechPatterns.id, id));
    return pattern;
  }

  async getSpeechPatternByAudioFile(audioFileId: string): Promise<SpeechPattern | undefined> {
    const [pattern] = await db
      .select()
      .from(speechPatterns)
      .where(eq(speechPatterns.audioFileId, audioFileId));
    return pattern;
  }

  async getSessionSpeechPatterns(sessionId: string): Promise<SpeechPattern[]> {
    return await db
      .select()
      .from(speechPatterns)
      .where(eq(speechPatterns.sessionId, sessionId))
      .orderBy(desc(speechPatterns.analyzedAt));
  }

  // Coaching insight methods
  async createCoachingInsight(insight: InsertCoachingInsight): Promise<CoachingInsight> {
    const [newInsight] = await db
      .insert(coachingInsights)
      .values(insight)
      .returning();
    return newInsight;
  }

  async getCoachingInsight(id: string): Promise<CoachingInsight | undefined> {
    const [insight] = await db
      .select()
      .from(coachingInsights)
      .where(eq(coachingInsights.id, id));
    return insight;
  }

  async getUserCoachingInsights(userId: string, limit = 20): Promise<CoachingInsight[]> {
    return await db
      .select()
      .from(coachingInsights)
      .where(eq(coachingInsights.userId, userId))
      .orderBy(desc(coachingInsights.generatedAt))
      .limit(limit);
  }

  async markCoachingInsightAsRead(id: string): Promise<void> {
    await db
      .update(coachingInsights)
      .set({ isRead: true })
      .where(eq(coachingInsights.id, id));
  }

  // Shared recording methods
  async createSharedRecording(shared: InsertSharedRecording): Promise<SharedRecording> {
    const [newShared] = await db
      .insert(sharedRecordings)
      .values(shared)
      .returning();
    return newShared;
  }

  async getSharedRecording(id: string): Promise<SharedRecording | undefined> {
    const [shared] = await db
      .select()
      .from(sharedRecordings)
      .where(eq(sharedRecordings.id, id));
    return shared;
  }

  async getSharedRecordingByToken(token: string): Promise<SharedRecording | undefined> {
    const [shared] = await db
      .select()
      .from(sharedRecordings)
      .where(eq(sharedRecordings.shareToken, token));
    return shared;
  }

  async getUserSharedRecordings(userId: string): Promise<SharedRecording[]> {
    return await db
      .select()
      .from(sharedRecordings)
      .where(eq(sharedRecordings.ownerId, userId))
      .orderBy(desc(sharedRecordings.createdAt));
  }

  async updateSharedRecording(id: string, updates: Partial<InsertSharedRecording>): Promise<SharedRecording> {
    const [updated] = await db
      .update(sharedRecordings)
      .set(updates)
      .where(eq(sharedRecordings.id, id))
      .returning();
    return updated;
  }

  async deleteSharedRecording(id: string): Promise<void> {
    await db
      .delete(sharedRecordings)
      .where(eq(sharedRecordings.id, id));
  }

  // Recording comment methods
  async createRecordingComment(comment: InsertRecordingComment): Promise<RecordingComment> {
    const [newComment] = await db
      .insert(recordingComments)
      .values(comment)
      .returning();
    return newComment;
  }

  async getRecordingComments(sharedRecordingId: string): Promise<RecordingComment[]> {
    return await db
      .select()
      .from(recordingComments)
      .where(eq(recordingComments.sharedRecordingId, sharedRecordingId))
      .orderBy(desc(recordingComments.createdAt));
  }

  async deleteRecordingComment(id: string): Promise<void> {
    await db
      .delete(recordingComments)
      .where(eq(recordingComments.id, id));
  }
}

export const storage = new DatabaseStorage();
