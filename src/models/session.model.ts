import mongoose, { Document, Schema } from 'mongoose';

export interface ISession extends Document {
  childId: mongoose.Types.ObjectId;
  lessonId: mongoose.Types.ObjectId;
  status: 'in_progress' | 'completed' | 'abandoned';
  startTime: Date;
  endTime?: Date;
  progress: number;
  currentActivity: number;
  score?: number;
  accuracyRate?: number;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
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
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'abandoned'],
      default: 'in_progress'
    },
    startTime: {
      type: Date,
      required: true,
      default: Date.now
    },
    endTime: {
      type: Date
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    currentActivity: {
      type: Number,
      default: 0,
      min: 0
    },
    score: {
      type: Number,
      min: 0
    },
    accuracyRate: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  {
    timestamps: true
  }
);

sessionSchema.index({ childId: 1, status: 1 });
sessionSchema.index({ lessonId: 1 });
sessionSchema.index({ startTime: -1 });

export const Session = mongoose.model<ISession>('Session', sessionSchema);