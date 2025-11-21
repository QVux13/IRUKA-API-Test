import { Request } from 'express';

// Extend Express Request type
export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: 'parent' | 'child';
  };
}

// Subject types
export type SubjectType = 'Math' | 'Reading' | 'Memory' | 'Logic';

// Activity types
export type ActivityType = 'multiple_choice' | 'fill_blank' | 'true_false' | 'drag_drop';

// Session status
export type SessionStatus = 'in_progress' | 'completed' | 'abandoned';

// API Response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

// Pagination parameters
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Paginated response
export interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

// Query filters
export interface QueryFilter {
  [key: string]: any;
}