import mongoose, { Document, Schema } from 'mongoose';

export interface IActivityLog extends Document {
  sessionId: mongoose.Types.ObjectId;
  childId: mongoose.Types.ObjectId;
  lessonId: mongoose.Types.ObjectId;
  activityIndex: number;
  activityType: string;
  activityTitle: string;
  isCorrect: boolean;
  timeTaken: number;
  answer?: any;
  feedback?: string;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true
    },
    childId: {
      type: Schema.Types.ObjectId,
      ref: 'Child',
      required: true
    },
    lessonId: {
      type: Schema.Types.ObjectId,
      ref: 'Lesson',
      required: true
    },
    activityIndex: {
      type: Number,
      required: true,
      min: 0
    },
    activityType: {
      type: String,
      required: true,
      enum: ['warm-up', 'exercise', 'quiz', 'game', 'review']
    },
    activityTitle: {
      type: String,
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true
    },
    timeTaken: {
      type: Number,
      required: true,
      min: 0 // in seconds
    },
    answer: {
      type: Schema.Types.Mixed
    },
    feedback: {
      type: String
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Indexes
activityLogSchema.index({ sessionId: 1, activityIndex: 1 });
activityLogSchema.index({ childId: 1, timestamp: -1 });
activityLogSchema.index({ lessonId: 1 });

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);