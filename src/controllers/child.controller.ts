import { Request, Response, NextFunction } from 'express';
import { Child } from '../models/child.model';
import { Parent } from '../models/parent.model';
import { ApiResponse, AuthRequest } from '../types';

/**
 * @desc    Create a new child profile
 * @route   POST /children
 * @access  Private (Parent only)
 */
export const createChild = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parentId = (req as AuthRequest).user?.userId;
    const { name, age, avatar } = req.body;

    // Validate age
    if (age < 3 || age > 10) {
      res.status(400).json({
        success: false,
        error: 'Age must be between 3 and 10'
      } as ApiResponse);
      return;
    }

    // Create child
    const child = await Child.create({
      name,
      age,
      parentId,
      avatar: avatar || `default_child_${age}.png`,
      currentLevel: 1,
      totalPoints: 0,
      badges: [],
      learningProfile: {
        strengths: [],
        weaknesses: [],
        recommendedGames: [],
        currentLevels: {
          math: 1,
          reading: 1,
          memory: 1
        }
      }
    });

    // Add child to parent's children array
    await Parent.findByIdAndUpdate(
      parentId,
      { $push: { children: child._id } }
    );

    res.status(201).json({
      success: true,
      data: { child },
      message: 'Child profile created successfully'
    } as ApiResponse);
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get all children of current parent
 * @route   GET /children
 * @access  Private (Parent only)
 */
export const getChildren = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parentId = (req as AuthRequest).user?.userId;

    const children = await Child.find({ parentId })
      .select('-__v')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { 
        children,
        count: children.length
      }
    } as ApiResponse);
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Get single child by ID
 * @route   GET /children/:id
 * @access  Private (Parent only)
 */
export const getChildById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parentId = (req as AuthRequest).user?.userId;
    const { id } = req.params;

    const child = await Child.findOne({ _id: id, parentId });

    if (!child) {
      res.status(404).json({
        success: false,
        error: 'Child not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: { child }
    } as ApiResponse);
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Update child profile
 * @route   PUT /children/:id
 * @access  Private (Parent only)
 */
export const updateChild = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parentId = (req as AuthRequest).user?.userId;
    const { id } = req.params;
    const { name, age, avatar } = req.body;

    const child = await Child.findOne({ _id: id, parentId });

    if (!child) {
      res.status(404).json({
        success: false,
        error: 'Child not found'
      } as ApiResponse);
      return;
    }

    // Update fields
    if (name) child.name = name;
    if (age) {
      if (age < 3 || age > 10) {
        res.status(400).json({
          success: false,
          error: 'Age must be between 3 and 10'
        } as ApiResponse);
        return;
      }
      child.age = age;
    }
    if (avatar) child.avatar = avatar;

    await child.save();

    res.json({
      success: true,
      data: { child },
      message: 'Child profile updated successfully'
    } as ApiResponse);
  } catch (error: any) {
    next(error);
  }
};

/**
 * @desc    Delete child profile
 * @route   DELETE /children/:id
 * @access  Private (Parent only)
 */
export const deleteChild = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parentId = (req as AuthRequest).user?.userId;
    const { id } = req.params;

    const child = await Child.findOne({ _id: id, parentId });

    if (!child) {
      res.status(404).json({
        success: false,
        error: 'Child not found'
      } as ApiResponse);
      return;
    }

    // Remove from parent's children array
    await Parent.findByIdAndUpdate(
      parentId,
      { $pull: { children: child._id } }
    );

    // Delete child
    await child.deleteOne();

    res.json({
      success: true,
      message: 'Child profile deleted successfully'
    } as ApiResponse);
  } catch (error: any) {
    next(error);
  }
};