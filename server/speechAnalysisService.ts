import OpenAI from "openai";
import { AudioFile, SpeechPattern, CoachingInsight, InsertSpeechPattern, InsertCoachingInsight } from "@shared/schema";
import fs from "fs";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface SpeechAnalysisData {
  transcription: string;
  patterns: {
    averagePace: number; // words per minute
    pauseCount: number;
    totalPauseTime: number;
    fillerWordCount: number;
    fillerWords: Record<string, number>;
    commandClarityScore: number;
  };
  toneAnalysis: {
    confidence: number;
    clarity: number;
    energy: number;
  };
  improvementSuggestions: string[];
}

export interface CoachingInsightData {
  insightType: string;
  title: string;
  description: string;
  actionableAdvice: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  confidenceScore: number;
}

export class SpeechAnalysisService {
  private readonly FILLER_WORDS = [
    'um', 'uh', 'like', 'you know', 'sort of', 'kind of', 'actually', 'basically', 
    'literally', 'right', 'okay', 'so', 'well', 'I mean', 'you see'
  ];

  /**
   * Transcribe audio file using OpenAI Whisper
   */
  async transcribeAudio(filePath: string): Promise<string> {
    try {
      const audioStream = fs.createReadStream(filePath);
      
      const transcription = await openai.audio.transcriptions.create({
        file: audioStream,
        model: "whisper-1",
        language: "en",
        response_format: "verbose_json",
        timestamp_granularities: ["word"]
      });

      return transcription.text;
    } catch (error) {
      console.error("Error transcribing audio:", error);
      throw new Error("Failed to transcribe audio");
    }
  }

  /**
   * Analyze speech patterns from transcription
   */
  analyzeSpeechPatterns(transcription: string, audioDuration: number): SpeechAnalysisData['patterns'] {
    const words = transcription.toLowerCase().split(/\s+/).filter(word => word.length > 0);
    const totalWords = words.length;
    
    // Calculate speaking pace (words per minute)
    const durationMinutes = audioDuration / 60;
    const averagePace = Math.round(totalWords / durationMinutes);

    // Count filler words
    const fillerWords: Record<string, number> = {};
    let fillerWordCount = 0;

    this.FILLER_WORDS.forEach(filler => {
      const regex = new RegExp(`\\b${filler.replace(/\s+/g, '\\s+')}\\b`, 'gi');
      const matches = transcription.match(regex) || [];
      if (matches.length > 0) {
        fillerWords[filler] = matches.length;
        fillerWordCount += matches.length;
      }
    });

    // Estimate pauses (simplified - based on punctuation and sentence structure)
    const pauseCount = (transcription.match(/[.!?]+/g) || []).length + 
                      (transcription.match(/,/g) || []).length;
    const totalPauseTime = pauseCount * 0.5; // Rough estimate: 0.5 seconds per pause

    // Calculate command clarity score (inverse of filler word ratio)
    const fillerRatio = fillerWordCount / totalWords;
    const commandClarityScore = Math.max(0, Math.min(100, 100 - (fillerRatio * 200)));

    return {
      averagePace,
      pauseCount,
      totalPauseTime,
      fillerWordCount,
      fillerWords,
      commandClarityScore: Math.round(commandClarityScore)
    };
  }

  /**
   * Analyze tone and communication effectiveness using AI
   */
  async analyzeTone(transcription: string): Promise<SpeechAnalysisData['toneAnalysis']> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are an expert speech coach analyzing rowing coxswain communication. 
                     Analyze the tone and effectiveness of this coxswain's commands and communication.
                     Provide scores from 0-100 for: confidence, clarity, and energy.
                     Respond with JSON in this format: { "confidence": number, "clarity": number, "energy": number }`
          },
          {
            role: "user",
            content: `Please analyze this coxswain transcription: "${transcription}"`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 150
      });

      const analysis = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        confidence: Math.max(0, Math.min(100, analysis.confidence || 50)),
        clarity: Math.max(0, Math.min(100, analysis.clarity || 50)),
        energy: Math.max(0, Math.min(100, analysis.energy || 50))
      };
    } catch (error) {
      console.error("Error analyzing tone:", error);
      // Fallback to basic analysis
      return { confidence: 50, clarity: 50, energy: 50 };
    }
  }

  /**
   * Generate improvement suggestions based on speech patterns
   */
  async generateImprovementSuggestions(
    patterns: SpeechAnalysisData['patterns'], 
    toneAnalysis: SpeechAnalysisData['toneAnalysis'],
    transcription: string
  ): Promise<string[]> {
    const suggestions: string[] = [];

    // Pace-based suggestions
    if (patterns.averagePace < 120) {
      suggestions.push("Consider speaking faster to maintain crew engagement during intense moments");
    } else if (patterns.averagePace > 180) {
      suggestions.push("Try slowing down slightly to ensure commands are clearly understood");
    }

    // Filler word suggestions
    if (patterns.fillerWordCount > transcription.split(' ').length * 0.05) {
      suggestions.push("Practice reducing filler words to make commands more direct and authoritative");
    }

    // Clarity suggestions
    if (patterns.commandClarityScore < 70) {
      suggestions.push("Focus on using precise, action-oriented language for better crew response");
    }

    // Tone-based suggestions
    if (toneAnalysis.confidence < 70) {
      suggestions.push("Practice speaking with more authority and conviction to inspire crew confidence");
    }
    
    if (toneAnalysis.energy < 60) {
      suggestions.push("Increase vocal energy and enthusiasm to motivate the crew during training");
    }

    return suggestions;
  }

  /**
   * Generate AI-powered coaching insights
   */
  async generateCoachingInsights(
    speechPattern: SpeechPattern,
    transcription: string
  ): Promise<CoachingInsightData[]> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are an expert rowing coach providing personalized feedback to coxswains.
                     Based on the speech analysis data, generate specific coaching insights and actionable advice.
                     Focus on practical improvements for rowing communication and crew leadership.
                     Respond with JSON array of insights in this format:
                     [{ 
                       "insightType": "string",
                       "title": "string", 
                       "description": "string",
                       "actionableAdvice": {
                         "immediate": ["string"],
                         "shortTerm": ["string"], 
                         "longTerm": ["string"]
                       },
                       "confidenceScore": number
                     }]`
          },
          {
            role: "user",
            content: `Analyze this coxswain performance:
                     - Speaking pace: ${speechPattern.averagePace} words/minute
                     - Command clarity: ${speechPattern.commandClarityScore}/100
                     - Filler words: ${speechPattern.fillerWordCount}
                     - Tone analysis: ${JSON.stringify(speechPattern.toneAnalysis)}
                     - Sample transcription: "${transcription.substring(0, 500)}..."`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 800
      });

      const result = JSON.parse(response.choices[0].message.content || '{"insights": []}');
      return Array.isArray(result.insights) ? result.insights : [result];
      
    } catch (error) {
      console.error("Error generating coaching insights:", error);
      return this.generateFallbackInsights(speechPattern);
    }
  }

  /**
   * Fallback coaching insights when AI analysis fails
   */
  private generateFallbackInsights(speechPattern: SpeechPattern): CoachingInsightData[] {
    const insights: CoachingInsightData[] = [];

    // Pace insight
    if (speechPattern.averagePace && (speechPattern.averagePace < 120 || speechPattern.averagePace > 180)) {
      insights.push({
        insightType: "pace_improvement",
        title: "Optimize Speaking Pace",
        description: speechPattern.averagePace < 120 
          ? "Your speaking pace is slower than optimal for effective crew communication"
          : "Your speaking pace is faster than optimal, which may reduce command clarity",
        actionableAdvice: {
          immediate: ["Practice speaking at 140-160 words per minute"],
          shortTerm: ["Record practice sessions to monitor pace improvement"],
          longTerm: ["Develop natural rhythm that matches race intensity"]
        },
        confidenceScore: 0.8
      });
    }

    // Clarity insight
    if (speechPattern.commandClarityScore && speechPattern.commandClarityScore < 70) {
      insights.push({
        insightType: "clarity_boost",
        title: "Improve Command Clarity",
        description: "Your commands could be more direct and clear for better crew response",
        actionableAdvice: {
          immediate: ["Use short, specific commands", "Reduce filler words"],
          shortTerm: ["Practice standard rowing commands", "Record and review sessions"],
          longTerm: ["Develop a personal command vocabulary", "Build confidence through repetition"]
        },
        confidenceScore: 0.9
      });
    }

    return insights;
  }

  /**
   * Complete speech analysis workflow
   */
  async performCompleteAnalysis(
    audioFile: AudioFile, 
    filePath: string
  ): Promise<{ speechPattern: InsertSpeechPattern; insights: InsertCoachingInsight[] }> {
    // Transcribe audio
    const transcription = await this.transcribeAudio(filePath);
    
    // Estimate duration (you may want to get this from audio file metadata)
    const estimatedDuration = audioFile.fileSize ? Math.max(60, audioFile.fileSize / 16000) : 300;
    
    // Analyze speech patterns
    const patterns = this.analyzeSpeechPatterns(transcription, estimatedDuration);
    
    // Analyze tone
    const toneAnalysis = await this.analyzeTone(transcription);
    
    // Generate suggestions
    const suggestions = await this.generateImprovementSuggestions(patterns, toneAnalysis, transcription);
    
    // Create speech pattern record
    const speechPattern: InsertSpeechPattern = {
      audioFileId: audioFile.id,
      sessionId: audioFile.sessionId,
      averagePace: patterns.averagePace,
      pauseCount: patterns.pauseCount,
      totalPauseTime: patterns.totalPauseTime,
      fillerWordCount: patterns.fillerWordCount,
      fillerWords: patterns.fillerWords,
      toneAnalysis,
      commandClarityScore: patterns.commandClarityScore,
      improvementSuggestions: suggestions
    };

    // Generate coaching insights (we'll need the created speech pattern ID for this)
    const insights: InsertCoachingInsight[] = [];
    
    return { speechPattern, insights };
  }
}

export const speechAnalysisService = new SpeechAnalysisService();