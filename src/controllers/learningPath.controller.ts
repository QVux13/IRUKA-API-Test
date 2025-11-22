import { Request, Response, NextFunction } from 'express';
import { LearningPathService } from '../services/learningPath.service';
import { ApiResponse } from '../types';


export const getNextLesson = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { childId } = req.query;

    if (!childId || typeof childId !== 'string') {
      res.status(400).json({
        success: false,
        error: 'childId query parameter is required'
      } as ApiResponse);
      return;
    }

    const recommendation = await LearningPathService.getNextLesson(childId);

    if (!recommendation) {
      res.status(404).json({
        success: false,
        error: 'No suitable lessons found. The child may have completed all available lessons.'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: {
        recommendation: {
          lesson: recommendation.lesson,
          reason: recommendation.reason,
          difficulty: recommendation.difficulty,
          estimatedDuration: recommendation.estimatedDuration
        }
      },
      message: 'Next lesson recommendation retrieved successfully'
    } as ApiResponse);
  } catch (error: any) {
    if (error.message === 'Child not found') {
      res.status(404).json({
        success: false,
        error: error.message
      } as ApiResponse);
      return;
    }
    next(error);
  }
};

export const getLearningPathOverview = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { childId } = req.query;

    if (!childId || typeof childId !== 'string') {
      res.status(400).json({
        success: false,
        error: 'childId query parameter is required'
      } as ApiResponse);
      return;
    }

    const overview = await LearningPathService.getLearningPathOverview(childId);

    res.json({
      success: true,
      data: { overview },
      message: 'Learning path overview retrieved successfully'
    } as ApiResponse);
  } catch (error: any) {
    if (error.message === 'Child not found') {
      res.status(404).json({
        success: false,
        error: error.message
      } as ApiResponse);
      return;
    }
    next(error);
  }
};