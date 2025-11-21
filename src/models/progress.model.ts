import mongoose, { Document, Schema } from 'mongoose';

export interface IProgress extends Document {
  childId: mongoose.Types.ObjectId;
  date: Date;
  totalSessions: number;
  totalActivities: number;
  correctAnswers: number;
  totalPoints: number;
  totalTime: number;
  subjects: Map<string, { sessions: number; score: number; }>;
}

const progressSchema = new Schema<IProgress>(
  {
    childId: { 
      type: Schema.Types.ObjectId, 
      ref: 'Child', 
      required: [true, 'Child ID is required']
    },
    date: { 
      type: Date, 
      required: [true, 'Date is required']
    },
    totalSessions: { 
      type: Number, 
      default: 0,
      min: [0, 'Total sessions cannot be negative']
    },
    totalActivities: { 
      type: Number, 
      default: 0,
      min: [0, 'Total activities cannot be negative']
    },
    correctAnswers: { 
      type: Number, 
      default: 0,
      min: [0, 'Correct answers cannot be negative']
    },
    totalPoints: { 
      type: Number, 
      default: 0,
      min: [0, 'Total points cannot be negative']
    },
    totalTime: { 
      type: Number, 
      default: 0,
      min: [0, 'Total time cannot be negative']
    },
    subjects: {
      type: Map,
      of: new Schema({
        sessions: { type: Number, default: 0 },
        score: { type: Number, default: 0 }
      }, { _id: false })
    }
  },
  { 
    timestamps: true 
  }
);

// Indexes
progressSchema.index({ childId: 1, date: -1 });
progressSchema.index({ childId: 1, date: 1 }, { unique: true });

export const Progress = mongoose.model<IProgress>('Progress', progressSchema);