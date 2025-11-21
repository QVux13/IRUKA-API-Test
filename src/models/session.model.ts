import mongoose, { Document, Schema } from 'mongoose';

export interface ISession extends Document {
  childId: mongoose.Types.ObjectId;
  lessonId: mongoose.Types.ObjectId;
  startTime: Date;
  endTime?: Date;
  status: 'in_progress' | 'completed' | 'abandoned';
  totalActivities: number;
  completedActivities: number;
  correctAnswers: number;
  totalScore: number;
  duration?: number;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    childId: { 
      type: Schema.Types.ObjectId, 
      ref: 'Child', 
      required: [true, 'Child ID is required']
    },
    lessonId: { 
      type: Schema.Types.ObjectId, 
      ref: 'Lesson', 
      required: [true, 'Lesson ID is required']
    },
    startTime: { 
      type: Date, 
      default: Date.now 
    },
    endTime: { type: Date },
    status: { 
      type: String, 
      enum: {
        values: ['in_progress', 'completed', 'abandoned'],
        message: '{VALUE} is not a valid status'
      },
      default: 'in_progress'
    },
    totalActivities: { 
      type: Number, 
      required: [true, 'Total activities is required'],
      min: [1, 'Must have at least 1 activity']
    },
    completedActivities: { 
      type: Number, 
      default: 0,
      min: [0, 'Completed activities cannot be negative']
    },
    correctAnswers: { 
      type: Number, 
      default: 0,
      min: [0, 'Correct answers cannot be negative']
    },
    totalScore: { 
      type: Number, 
      default: 0,
      min: [0, 'Score cannot be negative']
    },
    duration: { 
      type: Number,
      min: [0, 'Duration cannot be negative']
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
sessionSchema.index({ childId: 1, createdAt: -1 });
sessionSchema.index({ status: 1, startTime: 1 });

// Virtual for accuracy
sessionSchema.virtual('accuracy').get(function() {
  if (this.completedActivities === 0) return 0;
  return Math.round((this.correctAnswers / this.completedActivities) * 100);
});

export const Session = mongoose.model<ISession>('Session', sessionSchema);