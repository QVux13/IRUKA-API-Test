import { Child, IChild } from '../models/child.model';
import { Lesson, ILesson } from '../models/lesson.model';
import { Session } from '../models/session.model';
import mongoose from 'mongoose';

export interface NextLessonRecommendation {
  lesson: ILesson;
  reason: string;
  difficulty: number;
  estimatedDuration: number;
}

export class LearningPathService {
  static async getNextLesson(childId: string): Promise<NextLessonRecommendation | null> {
    // 1. Get child info
    const child = await Child.findById(childId);
    if (!child) {
      throw new Error('Child not found');
    }

    // 2. Get completed lesson IDs
    const completedSessions = await Session.find({
      childId,
      status: 'completed'
    }).select('lessonId');

    const completedLessonIds = completedSessions.map(s => s.lessonId);

    // 3. Determine target subjects based on learning profile
    const targetSubjects = this.getTargetSubjects(child);

    // 4. Find suitable lessons
    const suitableLessons = await Lesson.find({
      _id: { $nin: completedLessonIds },
      subject: { $in: targetSubjects },
      difficulty: {
        $gte: Math.max(1, child.currentLevel - 1),
        $lte: child.currentLevel + 1
      },
      isActive: true
    }).limit(10);

    if (suitableLessons.length === 0) {
      // No lessons found, maybe level up?
      return this.findNextLevelLesson(child, completedLessonIds);
    }

    // 5. Score and rank lessons
    const scoredLessons = suitableLessons.map(lesson => ({
      lesson,
      score: this.calculateLessonScore(lesson, child)
    }));

    // Sort by score
    scoredLessons.sort((a, b) => b.score - a.score);

    const bestLesson = scoredLessons[0];

    return {
      lesson: bestLesson.lesson,
      reason: this.generateReason(bestLesson.lesson, child),
      difficulty: bestLesson.lesson.difficulty,
      estimatedDuration: bestLesson.lesson.estimatedDuration
    };
  }

  private static getTargetSubjects(child: IChild): string[] {
    const { learningProfile } = child;
    const subjects: string[] = [];

    // Always include subjects from current levels
    if (learningProfile.currentLevels) {
      if (learningProfile.currentLevels.math > 0) subjects.push('math');
      if (learningProfile.currentLevels.reading > 0) subjects.push('reading');
      if (learningProfile.currentLevels.memory > 0) subjects.push('memory');
    }

    // Prioritize weaknesses (to improve)
    if (learningProfile.weaknesses && learningProfile.weaknesses.length > 0) {
      subjects.push(...learningProfile.weaknesses);
    }

    // Remove duplicates
    return [...new Set(subjects)];
  }

  private static calculateLessonScore(lesson: ILesson, child: IChild): number {
    let score = 0;

    // 1. Level match
    if (lesson.difficulty === child.currentLevel) {
      score += 10;
    } else if (lesson.difficulty === child.currentLevel - 1) {
      score += 5;
    } else if (lesson.difficulty === child.currentLevel + 1) {
      score += 7;
    }

    // 2. Subject match with weaknesses
    if (child.learningProfile.weaknesses?.includes(lesson.subject)) {
      score += 8;
    }

    // 3. Subject match with strengths
    if (child.learningProfile.strengths?.includes(lesson.subject)) {
      score += 5;
    }

    // 4. Recommended games match
    if (child.learningProfile.recommendedGames?.some(game =>
      lesson.activities?.some(activity => (activity as any)?.type === game)
    )) {
      score += 6;
    }

    // 5. Age appropriateness
    const ageGap = Math.abs(child.age - lesson.difficulty * 1.5);
    if (ageGap <= 1) {
      score += 5;
    }

    // 6. Activity variety bonus
    if (lesson.activities && lesson.activities.length >= 3) {
      score += 3;
    }

    return score;
  }

  private static generateReason(lesson: ILesson, child: IChild): string {
    const reasons: string[] = [];

    if (lesson.difficulty === child.currentLevel) {
      reasons.push(`Phù hợp với cấp độ hiện tại (Level ${child.currentLevel})`);
    }

    if (child.learningProfile.weaknesses?.includes(lesson.subject)) {
      reasons.push(`Giúp cải thiện ${this.translateSubject(lesson.subject)}`);
    }

    if (child.learningProfile.strengths?.includes(lesson.subject)) {
      reasons.push(`Củng cố điểm mạnh về ${this.translateSubject(lesson.subject)}`);
    }

    if (reasons.length === 0) {
      reasons.push('Bài học mới phù hợp để khám phá');
    }

    return reasons.join('. ');
  }

  private static async findNextLevelLesson(
    child: IChild, 
    completedLessonIds: mongoose.Types.ObjectId[]
  ): Promise<NextLessonRecommendation | null> {
    const nextLevelLesson = await Lesson.findOne({
      _id: { $nin: completedLessonIds },
      difficulty: child.currentLevel + 1,
      isActive: true
    }).sort({ difficulty: 1 });

    if (!nextLevelLesson) {
      return null;
    }

    return {
      lesson: nextLevelLesson,
      reason: `Sẵn sàng thử thách mới! Lên cấp độ ${child.currentLevel + 1}`,
      difficulty: nextLevelLesson.difficulty,
      estimatedDuration: nextLevelLesson.estimatedDuration
    };
  }

  private static translateSubject(subject: string): string {
    const translations: { [key: string]: string } = {
      'math': 'Toán học',
      'reading': 'Đọc hiểu',
      'memory': 'Trí nhớ',
      'logic': 'Tư duy logic',
      'vocabulary': 'Từ vựng'
    };
    return translations[subject] || subject;
  }

  static async getLearningPathOverview(childId: string) {
    const child = await Child.findById(childId);
    if (!child) {
      throw new Error('Child not found');
    }

    // Get all sessions
    const sessions = await Session.find({ childId });

    // Calculate statistics
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.status === 'completed').length;
    const totalPoints = child.totalPoints;
    const currentLevel = child.currentLevel;

    // Get lessons by subject
    const sessionsBySubject = await Session.aggregate([
      { $match: { childId: new mongoose.Types.ObjectId(childId), status: 'completed' } },
      { $lookup: { from: 'lessons', localField: 'lessonId', foreignField: '_id', as: 'lesson' } },
      { $unwind: '$lesson' },
      { $group: { _id: '$lesson.subject', count: { $sum: 1 } } }
    ]);

    return {
      child: {
        name: child.name,
        age: child.age,
        currentLevel,
        totalPoints
      },
      statistics: {
        totalSessions,
        completedSessions,
        completionRate: totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0
      },
      subjectProgress: sessionsBySubject,
      learningProfile: child.learningProfile
    };
  }
}