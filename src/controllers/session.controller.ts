import { Request, Response, NextFunction } from 'express';
import { SessionService } from '../services/session.services';
import { ApiResponse, AuthRequest } from '../types';


export const startSession = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { childId, lessonId } = req.body;

    if (!childId || !lessonId) {
      res.status(400).json({
        success: false,
        error: 'childId and lessonId are required'
      } as ApiResponse);
      return;
    }

    const session = await SessionService.startSession(childId, lessonId);

    res.status(201).json({
      success: true,
      data: { session },
      message: 'Session started successfully'
    } as ApiResponse);
  } catch (error: any) {
    if (error.message.includes('not found') || error.message.includes('ongoing')) {
      res.status(400).json({
        success: false,
        error: error.message
      } as ApiResponse);
      return;
    }
    next(error);
  }
};


export const logActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: sessionId } = req.params;
    const {
      activityIndex,
      activityType,
      activityTitle,
      isCorrect,
      timeTaken,
      answer,
      feedback
    } = req.body;

    // Validation
    if (
      activityIndex === undefined ||
      !activityType ||
      !activityTitle ||
      isCorrect === undefined ||
      timeTaken === undefined
    ) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: activityIndex, activityType, activityTitle, isCorrect, timeTaken'
      } as ApiResponse);
      return;
    }

    const result = await SessionService.logActivity(sessionId, {
      activityIndex,
      activityType,
      activityTitle,
      isCorrect,
      timeTaken,
      answer,
      feedback
    });

    res.json({
      success: true,
      data: result,
      message: 'Activity logged successfully'
    } as ApiResponse);
  } catch (error: any) {
    if (error.message.includes('not found') || error.message.includes('not in progress')) {
      res.status(400).json({
        success: false,
        error: error.message
      } as ApiResponse);
      return;
    }
    next(error);
  }
};


export const finishSession = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: sessionId } = req.params;

    const result = await SessionService.finishSession(sessionId);

    res.json({
      success: true,
      data: result,
      message: 'Session completed successfully'
    } as ApiResponse);
  } catch (error: any) {
    if (error.message.includes('not found') || error.message.includes('No activities')) {
      res.status(400).json({
        success: false,
        error: error.message
      } as ApiResponse);
      return;
    }
    next(error);
  }
};

export const getSessionDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: sessionId } = req.params;

    const result = await SessionService.getSessionDetails(sessionId);

    res.json({
      success: true,
      data: result
    } as ApiResponse);
  } catch (error: any) {
    if (error.message.includes('not found')) {
      res.status(404).json({
        success: false,
        error: error.message
      } as ApiResponse);
      return;
    }
    next(error);
  }
};