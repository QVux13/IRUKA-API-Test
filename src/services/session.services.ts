import mongoose from 'mongoose';
import { Session, ISession } from '../models/session.model';
import { ActivityLog, IActivityLog } from '../models/activityLog.model';
import { Child } from '../models/child.model';
import { Lesson } from '../models/lesson.model';
import { Progress, IProgress } from '../models/progress.model';

export class SessionService {
  static async startSession(childId: string, lessonId: string): Promise<ISession> {
    // Validate child exists
    const child = await Child.findById(childId);
    if (!child) {
      throw new Error('Child not found');
    }

    // Validate lesson exists
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      throw new Error('Lesson not found');
    }

    if (!lesson.isActive) {
      throw new Error('Lesson is not active');
    }

    // Check if there's an ongoing session
    const ongoingSession = await Session.findOne({
      childId,
      status: 'in_progress'
    });

    if (ongoingSession) {
      throw new Error('Child already has an ongoing session. Please finish it first.');
    }

    // Create new session
    const session = await Session.create({
      childId,
      lessonId,
      status: 'in_progress',
      startTime: new Date(),
      progress: 0,
      currentActivity: 0
    });

    console.log(`✅ Session started: ${session._id} for child ${child.name}`);

    return session;
  }

  static async logActivity(
    sessionId: string,
    activityData: {
      activityIndex: number;
      activityType: string;
      activityTitle: string;
      isCorrect: boolean;
      timeTaken: number;
      answer?: any;
      feedback?: string;
    }
  ) {
    const session = await Session.findById(sessionId) as any;
    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'in_progress') {
      throw new Error('Session is not in progress');
    }

    // Get lesson to calculate total activities
    const lesson = await Lesson.findById(session.lessonId);
    if (!lesson) {
      throw new Error('Lesson not found');
    }

    // Create activity log
    const activityLog = await ActivityLog.create({
      sessionId: session._id,
      childId: session.childId,
      lessonId: session.lessonId,
      activityIndex: activityData.activityIndex,
      activityType: activityData.activityType,
      activityTitle: activityData.activityTitle,
      isCorrect: activityData.isCorrect,
      timeTaken: activityData.timeTaken,
      answer: activityData.answer,
      feedback: activityData.feedback,
      timestamp: new Date()
    });

    // Update session progress
    const completedActivities = activityData.activityIndex + 1;
    const totalActivities = lesson.activities.length;
    const progressPercentage = Math.round((completedActivities / totalActivities) * 100);

    session.progress = progressPercentage;
    session.currentActivity = activityData.activityIndex;
    await session.save();

    console.log(`📝 Activity logged: ${activityData.activityTitle} - ${activityData.isCorrect ? '✅' : '❌'}`);

    return {
      activityLog,
      session: {
        progress: session.progress,
        currentActivity: session.currentActivity,
        isComplete: progressPercentage === 100
      }
    };
  }

  static async finishSession(sessionId: string) {
    const session = await Session.findById(sessionId)
      .populate('childId')
      .populate('lessonId');

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'in_progress') {
      throw new Error('Session is not in progress');
    }

    // Get all activity logs for this session
    const activityLogs = await ActivityLog.find({ sessionId: session._id });

    if (activityLogs.length === 0) {
      throw new Error('No activities completed in this session');
    }

    // Calculate results
    const totalActivities = activityLogs.length;
    const correctActivities = activityLogs.filter(log => log.isCorrect).length;
    const accuracyRate = Math.round((correctActivities / totalActivities) * 100);
    const totalTimeTaken = activityLogs.reduce((sum, log) => sum + log.timeTaken, 0);

    // Calculate score based on accuracy and time
    const baseScore = correctActivities * 10;
    const timeBonus = this.calculateTimeBonus(totalTimeTaken, totalActivities);
    const accuracyBonus = accuracyRate >= 80 ? 20 : accuracyRate >= 60 ? 10 : 0;
    const totalScore = baseScore + timeBonus + accuracyBonus;

    // Update session
    session.status = 'completed';
    session.endTime = new Date();
    session.progress = 100;
    session.score = totalScore;
    session.accuracyRate = accuracyRate;
    await session.save();

    // Update child's total points and progress
    const child = await Child.findById(session.childId);
    if (child) {
      child.totalPoints += totalScore;

      // Check if should level up (every 500 points)
      const newLevel = Math.floor(child.totalPoints / 500) + 1;
      if (newLevel > child.currentLevel) {
        child.currentLevel = newLevel;
        console.log(`🎉 Level up! ${child.name} is now level ${newLevel}`);
      }

      // Update learning profile based on performance
      await this.updateLearningProfile(child, session, activityLogs);

      await child.save();
    }

    // Create or update progress record
    await this.updateProgress(session as ISession & { score: number; accuracyRate: number }, activityLogs);

    console.log(`✅ Session finished: Score ${totalScore}, Accuracy ${accuracyRate}%`);

    return {
      session,
      results: {
        totalActivities,
        correctActivities,
        accuracyRate,
        totalScore,
        totalTimeTaken,
        breakdown: {
          baseScore,
          timeBonus,
          accuracyBonus
        }
      },
      activityLogs
    };
  }

  private static calculateTimeBonus(totalTime: number, activityCount: number): number {
    const avgTimePerActivity = totalTime / activityCount;
    if (avgTimePerActivity < 30) return 15;
    if (avgTimePerActivity < 60) return 10;
    return 5;
  }

  private static async updateLearningProfile(
    child: any,
    session: any,
    activityLogs: any[]
  ) {
    const lesson = await Lesson.findById(session.lessonId);
    if (!lesson) return;

    const subject = lesson.subject;
    const accuracyRate = session.accuracyRate;

    // Update strengths/weaknesses
    if (accuracyRate >= 80) {
      // Strong performance
      if (!child.learningProfile.strengths.includes(subject)) {
        child.learningProfile.strengths.push(subject);
      }
      // Remove from weaknesses if present
      child.learningProfile.weaknesses = child.learningProfile.weaknesses.filter(
        (s: string) => s !== subject
      );
    } else if (accuracyRate < 60) {
      // Weak performance
      if (!child.learningProfile.weaknesses.includes(subject)) {
        child.learningProfile.weaknesses.push(subject);
      }
      // Remove from strengths if present
      child.learningProfile.strengths = child.learningProfile.strengths.filter(
        (s: string) => s !== subject
      );
    }

    // Update current level for this subject
    if (child.learningProfile.currentLevels) {
      const subjectKey = subject as 'math' | 'reading' | 'memory';
      if (child.learningProfile.currentLevels[subjectKey] !== undefined) {
        if (accuracyRate >= 85 && session.score > 50) {
          // Good performance, can level up in this subject
          child.learningProfile.currentLevels[subjectKey] = Math.min(
            child.learningProfile.currentLevels[subjectKey] + 1,
            10
          );
        }
      }
    }

    // Recommend game types based on weakest activity types
    const activityPerformance = activityLogs.reduce((acc: any, log: any) => {
      if (!acc[log.activityType]) {
        acc[log.activityType] = { correct: 0, total: 0 };
      }
      acc[log.activityType].total++;
      if (log.isCorrect) acc[log.activityType].correct++;
      return acc;
    }, {});

    const weakActivities = Object.entries(activityPerformance)
      .filter(([_, stats]: any) => stats.correct / stats.total < 0.6)
      .map(([type, _]) => type);

    if (weakActivities.length > 0) {
      child.learningProfile.recommendedGames = weakActivities.slice(0, 3);
    }
  }

  private static async updateProgress(
    session: ISession & { score: number; accuracyRate: number },
    activityLogs: IActivityLog[]
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lesson = await Lesson.findById(session.lessonId);
    if (!lesson) return;

    // Find or create today's progress
    let progress = await Progress.findOne({
      childId: session.childId,
      date: { $gte: today }
    });

    if (!progress) {
      progress = new Progress({
        childId: session.childId,
        date: new Date(),
        sessionsCompleted: 0,
        totalTimeSpent: 0,
        totalScore: 0,
        subjectBreakdown: new Map(),
        achievements: []
      });
    }

    // Update progress
    progress.sessionsCompleted += 1;
    progress.totalTimeSpent += activityLogs.reduce((sum, log) => sum + log.timeTaken, 0);
    progress.totalScore += session.score;

    // Update subject breakdown
    const subject = lesson.subject;
    
    const currentSubjectData = progress.subjectBreakdown.get(subject) || {
      lessonsCompleted: 0,
      score: 0,
      timeSpent: 0
    };

    progress.subjectBreakdown.set(subject, {
      lessonsCompleted: currentSubjectData.lessonsCompleted + 1,
      score: currentSubjectData.score + session.score,
      timeSpent: currentSubjectData.timeSpent + activityLogs.reduce((sum, log) => sum + log.timeTaken, 0)
    });

    // Add achievements
    if (session.accuracyRate === 100) {
      progress.achievements.push({
        type: 'perfect',
        description: `Hoàn thành hoàn hảo: ${lesson.title}`,
        earnedAt: new Date()
      });
    }

    if (progress.sessionsCompleted === 1) {
      progress.achievements.push({
        type: 'first-session',
        description: 'Buổi học đầu tiên trong ngày!',
        earnedAt: new Date()
      });
    }

    if (progress.sessionsCompleted >= 3) {
      progress.achievements.push({
        type: 'dedicated',
        description: 'Hoàn thành 3 buổi học trong ngày!',
        earnedAt: new Date()
      });
    }

    await progress.save();
  }

  static async getSessionDetails(sessionId: string) {
    const session = await Session.findById(sessionId)
      .populate('childId', 'name age avatar')
      .populate('lessonId');

    if (!session) {
      throw new Error('Session not found');
    }

    const activityLogs = await ActivityLog.find({ sessionId })
      .sort({ timestamp: 1 });

    return {
      session,
      activityLogs,
      summary: {
        totalActivities: activityLogs.length,
        correctActivities: activityLogs.filter(log => log.isCorrect).length,
        totalTimeTaken: activityLogs.reduce((sum, log) => sum + log.timeTaken, 0)
      }
    };
  }
}