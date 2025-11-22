import mongoose from 'mongoose';
import { Progress, IProgress } from '../models/progress.model';
import { Session } from '../models/session.model';
import { Child } from '../models/child.model';

export class ProgressService {
  static async getTodayProgress(childId: string): Promise<any> {
    const child = await Child.findById(childId);
    if (!child) {
      throw new Error('Child not found');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let progress = await Progress.findOne({
      childId,
      date: { $gte: today }
    });

    // If no progress today, create empty one
    if (!progress) {
      progress = new Progress({
        childId,
        date: new Date(),
        sessionsCompleted: 0,
        totalTimeSpent: 0,
        totalScore: 0,
        subjectBreakdown: new Map(),
        achievements: []
      });
    }

    // Get today's sessions
    const todaySessions = await Session.find({
      childId,
      startTime: { $gte: today },
      status: 'completed'
    }).populate('lessonId', 'title subject');

    return {
      child: {
        name: child.name,
        age: child.age,
        currentLevel: child.currentLevel,
        totalPoints: child.totalPoints
      },
      today: {
        date: progress.date,
        sessionsCompleted: progress.sessionsCompleted,
        totalTimeSpent: progress.totalTimeSpent,
        totalScore: progress.totalScore,
        subjectBreakdown: Object.fromEntries(progress.subjectBreakdown),
        achievements: progress.achievements,
        sessions: todaySessions
      }
    };
  }

  static async getProgressHistory(childId: string, days: number = 7): Promise<any> {
    const child = await Child.findById(childId);
    if (!child) {
      throw new Error('Child not found');
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const progressHistory = await Progress.find({
      childId,
      date: { $gte: startDate }
    }).sort({ date: -1 });

    // Calculate totals
    const totals = progressHistory.reduce(
      (acc, day) => ({
        totalSessions: acc.totalSessions + day.sessionsCompleted,
        totalTime: acc.totalTime + day.totalTimeSpent,
        totalScore: acc.totalScore + day.totalScore,
        totalAchievements: acc.totalAchievements + day.achievements.length
      }),
      { totalSessions: 0, totalTime: 0, totalScore: 0, totalAchievements: 0 }
    );

    // Calculate averages
    const daysWithData = progressHistory.filter(p => p.sessionsCompleted > 0).length;
    const averages = {
      sessionsPerDay: daysWithData > 0 ? Math.round(totals.totalSessions / daysWithData) : 0,
      timePerDay: daysWithData > 0 ? Math.round(totals.totalTime / daysWithData) : 0,
      scorePerDay: daysWithData > 0 ? Math.round(totals.totalScore / daysWithData) : 0
    };

    return {
      child: {
        name: child.name,
        currentLevel: child.currentLevel,
        totalPoints: child.totalPoints
      },
      period: {
        startDate,
        endDate: new Date(),
        days
      },
      history: progressHistory.map(p => ({
        date: p.date,
        sessionsCompleted: p.sessionsCompleted,
        totalTimeSpent: p.totalTimeSpent,
        totalScore: p.totalScore,
        subjectBreakdown: Object.fromEntries(p.subjectBreakdown),
        achievements: p.achievements
      })),
      summary: {
        totals,
        averages,
        daysActive: daysWithData
      }
    };
  }

  static async getStatistics(childId: string): Promise<any> {
    const child = await Child.findById(childId);
    if (!child) {
      throw new Error('Child not found');
    }

    // Get all completed sessions
    const allSessions = await Session.find({
      childId,
      status: 'completed'
    }).populate('lessonId', 'subject difficulty');

    if (allSessions.length === 0) {
      return {
        child: {
          name: child.name,
          age: child.age,
          currentLevel: child.currentLevel,
          totalPoints: child.totalPoints
        },
        statistics: {
          totalSessions: 0,
          totalTimeSpent: 0,
          averageScore: 0,
          averageAccuracy: 0,
          favoriteSubject: null,
          subjectStats: {},
          difficultyDistribution: {},
          learningStreak: 0
        }
      };
    }

    // Calculate total time
    const totalSessions = allSessions.length;
    const totalScore = allSessions.reduce((sum, s) => sum + (s.score || 0), 0);
    const totalAccuracy = allSessions.reduce((sum, s) => sum + (s.accuracyRate || 0), 0);

    // Subject statistics
    const subjectStats: { [key: string]: { count: number; totalScore: number; avgAccuracy: number } } = {};
    
    allSessions.forEach(session => {
      const lesson = session.lessonId as any;
      if (lesson && lesson.subject) {
        const subject = lesson.subject;
        if (!subjectStats[subject]) {
          subjectStats[subject] = { count: 0, totalScore: 0, avgAccuracy: 0 };
        }
        subjectStats[subject].count++;
        subjectStats[subject].totalScore += session.score || 0;
        subjectStats[subject].avgAccuracy += session.accuracyRate || 0;
      }
    });

    // Calculate averages for each subject
    Object.keys(subjectStats).forEach(subject => {
      const stats = subjectStats[subject];
      stats.avgAccuracy = Math.round(stats.avgAccuracy / stats.count);
    });

    // Find favorite subject
    const favoriteSubject = Object.entries(subjectStats).sort((a, b) => b[1].count - a[1].count)[0]?.[0] || null;

    // Difficulty distribution
    const difficultyDistribution: { [key: number]: number } = {};
    allSessions.forEach(session => {
      const lesson = session.lessonId as any;
      if (lesson && lesson.difficulty) {
        const difficulty = lesson.difficulty;
        difficultyDistribution[difficulty] = (difficultyDistribution[difficulty] || 0) + 1;
      }
    });

    // Calculate learning streak
    const learningStreak = await this.calculateStreak(childId);

    return {
      child: {
        name: child.name,
        age: child.age,
        currentLevel: child.currentLevel,
        totalPoints: child.totalPoints,
        learningProfile: child.learningProfile
      },
      statistics: {
        totalSessions,
        totalTimeSpent: 0,
        averageScore: Math.round(totalScore / totalSessions),
        averageAccuracy: Math.round(totalAccuracy / totalSessions),
        favoriteSubject,
        subjectStats,
        difficultyDistribution,
        learningStreak
      }
    };
  }

  private static async calculateStreak(childId: string): Promise<number> {
    const allProgress = await Progress.find({ childId })
      .sort({ date: -1 })
      .select('date sessionsCompleted');

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const progress of allProgress) {
      const progressDate = new Date(progress.date);
      progressDate.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor((currentDate.getTime() - progressDate.getTime()) / (1000 * 60 * 60 * 24));

      if (dayDiff === streak && progress.sessionsCompleted > 0) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  static async getAchievements(childId: string): Promise<any> {
    const child = await Child.findById(childId);
    if (!child) {
      throw new Error('Child not found');
    }

    // Get all progress records with achievements
    const progressRecords = await Progress.find({
      childId,
      'achievements.0': { $exists: true }
    }).sort({ date: -1 });

    // Flatten all achievements
    const allAchievements = progressRecords.flatMap(progress =>
      progress.achievements.map(achievement => ({
        ...achievement,
        date: progress.date
      }))
    );

    // Group by type
    const achievementsByType = allAchievements.reduce((acc: any, achievement: any) => {
      if (!acc[achievement.type]) {
        acc[achievement.type] = [];
      }
      acc[achievement.type].push(achievement);
      return acc;
    }, {});

    return {
      child: {
        name: child.name,
        currentLevel: child.currentLevel,
        totalPoints: child.totalPoints
      },
      achievements: {
        total: allAchievements.length,
        byType: achievementsByType,
        recent: allAchievements.slice(0, 10)
      }
    };
  }
}