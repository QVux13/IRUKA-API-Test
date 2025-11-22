import { Request, Response, NextFunction } from 'express';
import { ProgressService } from '../services/progress.services';
import { ApiResponse } from '../types';


export const getTodayProgress = async (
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

    const progress = await ProgressService.getTodayProgress(childId);

    res.json({
      success: true,
      data: progress,
      message: "Today's progress retrieved successfully"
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


export const getProgressHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { childId, days } = req.query;

    if (!childId || typeof childId !== 'string') {
      res.status(400).json({
        success: false,
        error: 'childId query parameter is required'
      } as ApiResponse);
      return;
    }

    const numDays = days ? parseInt(days as string, 10) : 7;

    if (isNaN(numDays) || numDays < 1 || numDays > 90) {
      res.status(400).json({
        success: false,
        error: 'days must be a number between 1 and 90'
      } as ApiResponse);
      return;
    }

    const history = await ProgressService.getProgressHistory(childId, numDays);

    res.json({
      success: true,
      data: history,
      message: 'Progress history retrieved successfully'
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

export const getStatistics = async (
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

    const statistics = await ProgressService.getStatistics(childId);

    res.json({
      success: true,
      data: statistics,
      message: 'Statistics retrieved successfully'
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

export const getAchievements = async (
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

    const achievements = await ProgressService.getAchievements(childId);

    res.json({
      success: true,
      data: achievements,
      message: 'Achievements retrieved successfully'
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