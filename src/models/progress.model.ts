import mongoose, { Document, Schema } from 'mongoose';

interface SubjectData {
  lessonsCompleted: number;
  score: number;
  timeSpent: number;
}

interface Achievement {
  type: string;
  description: string;
  earnedAt: Date;
}

export interface IProgress extends Document {
  childId: mongoose.Types.ObjectId;
  date: Date;
  sessionsCompleted: number;
  totalTimeSpent: number;
  totalScore: number;
  subjectBreakdown: Map<string, SubjectData>;
  achievements: Achievement[];
  createdAt: Date;
  updatedAt: Date;
}

const progressSchema = new Schema<IProgress>(
  {
    childId: {
      type: Schema.Types.ObjectId,
      ref: 'Child',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    sessionsCompleted: {
      type: Number,
      default: 0,
      min: 0
    },
    totalTimeSpent: {
      type: Number,
      default: 0,
      min: 0
    },
    totalScore: {
      type: Number,
      default: 0,
      min: 0
    },
    subjectBreakdown: {
      type: Map,
      of: {
        lessonsCompleted: { type: Number, default: 0 },
        score: { type: Number, default: 0 },
        timeSpent: { type: Number, default: 0 }
      },
      default: new Map()
    },
    achievements: {
      type: [
        {
          type: {
            type: String,
            required: true
          },
          description: {
            type: String,
            required: true
          },
          earnedAt: {
            type: Date,
            default: Date.now
          }
        }
      ],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Indexes
progressSchema.index({ childId: 1, date: -1 });
progressSchema.index({ date: -1 });

// Virtual for completion rate
progressSchema.virtual('completionRate').get(function() {
  return this.sessionsCompleted > 0 ? Math.round((this.totalScore / (this.sessionsCompleted * 100)) * 100) : 0;
});

export const Progress = mongoose.model<IProgress>('Progress', progressSchema);