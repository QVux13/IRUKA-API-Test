import mongoose, { Document, Schema } from 'mongoose';

export interface IActivityLog extends Document {
  sessionId: mongoose.Types.ObjectId;
  activityId: mongoose.Types.ObjectId;
  childAnswer: string | number | boolean | string[];
  isCorrect: boolean;
  timeSpent: number;
  attempts: number;
  hintsUsed: number;
  timestamp: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    sessionId: { 
      type: Schema.Types.ObjectId, 
      ref: 'Session', 
      required: [true, 'Session ID is required']
    },
    activityId: { 
      type: Schema.Types.ObjectId, 
      ref: 'Activity', 
      required: [true, 'Activity ID is required']
    },
    childAnswer: { 
      type: Schema.Types.Mixed, 
      required: [true, 'Child answer is required']
    },
    isCorrect: { 
      type: Boolean, 
      required: [true, 'isCorrect is required']
    },
    timeSpent: { 
      type: Number, 
      required: [true, 'Time spent is required'],
      min: [0, 'Time spent cannot be negative']
    },
    attempts: { 
      type: Number, 
      default: 1,
      min: [1, 'Attempts must be at least 1']
    },
    hintsUsed: { 
      type: Number, 
      default: 0,
      min: [0, 'Hints used cannot be negative']
    },
    timestamp: { 
      type: Date, 
      default: Date.now 
    }
  },
  { 
    timestamps: false 
  }
);

// Indexes
activityLogSchema.index({ sessionId: 1 });
activityLogSchema.index({ activityId: 1 });
activityLogSchema.index({ sessionId: 1, activityId: 1, timestamp: 1 });

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);