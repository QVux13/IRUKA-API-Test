import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Parent } from '../models/parent.model';
import { ApiResponse } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production';
const JWT_EXPIRES_IN = '7d';

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password, name, phone } = req.body;

    // Check if parent already exists
    const existingParent = await Parent.findOne({ email });
    if (existingParent) {
      res.status(400).json({
        success: false,
        error: 'Email already registered'
      } as ApiResponse);
      return;
    }

    // Create new parent
    const parent = await Parent.create({
      email,
      password,
      name,
      phone
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: parent._id, role: 'parent' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      data: {
        token,
        parent: {
          id: parent._id,
          email: parent.email,
          name: parent.name,
          avatar: parent.avatar
        }
      },
      message: 'Registration successful'
    } as ApiResponse);
  } catch (error: any) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find parent and include password field
    const parent = await Parent.findOne({ email }).select('+password');
    if (!parent) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      } as ApiResponse);
      return;
    }

    // Check if account is active
    if (!parent.isActive) {
      res.status(403).json({
        success: false,
        error: 'Account is deactivated'
      } as ApiResponse);
      return;
    }

    // Verify password
    const isPasswordValid = await parent.comparePassword(password);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      } as ApiResponse);
      return;
    }

    // Update last login
    parent.lastLogin = new Date();
    await parent.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: parent._id, role: 'parent' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      data: {
        token,
        parent: {
          id: parent._id,
          email: parent.email,
          name: parent.name,
          avatar: parent.avatar,
          childCount: parent.children.length
        }
      },
      message: 'Login successful'
    } as ApiResponse);
  } catch (error: any) {
    next(error);
  }
};

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user?.userId;

    const parent = await Parent.findById(userId).populate('children', 'name age avatar currentLevel');
    if (!parent) {
      res.status(404).json({
        success: false,
        error: 'Parent not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: {
        parent: {
          id: parent._id,
          email: parent.email,
          name: parent.name,
          phone: parent.phone,
          avatar: parent.avatar,
          children: parent.children,
          lastLogin: parent.lastLogin
        }
      }
    } as ApiResponse);
  } catch (error: any) {
    next(error);
  }
};