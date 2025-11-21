import mongoose, { Document, Schema } from 'mongoose';

export interface ILesson extends Document {
  title: string;
  subject: 'Math' | 'Reading' | 'Memory' | 'Logic';
  difficulty: number;
  description: string;
  activities: mongoose.Types.ObjectId[];
  estimatedDuration: number;
  thumbnailUrl?: string;
  learningObjectives: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const lessonSchema = new Schema<ILesson>(
  {
    title: { 
      type: String, 
      required: [true, 'Title is required'],
      trim: true
    },
    subject: { 
      type: String, 
      required: [true, 'Subject is required'],
      enum: {
        values: ['Math', 'Reading', 'Memory', 'Logic'],
        message: '{VALUE} is not a valid subject'
      }
    },
    difficulty: { 
      type: Number, 
      required: [true, 'Difficulty is required'],
      min: [1, 'Difficulty must be at least 1'],
      max: [10, 'Difficulty cannot exceed 10']
    },
    description: { 
      type: String, 
      required: [true, 'Description is required']
    },
    activities: [{ 
      type: Schema.Types.ObjectId, 
      ref: 'Activity' 
    }],
    estimatedDuration: { 
      type: Number, 
      required: [true, 'Estimated duration is required'],
      min: [1, 'Duration must be at least 1 minute']
    },
    thumbnailUrl: { type: String },
    learningObjectives: [{ 
      type: String,
      trim: true
    }],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
lessonSchema.index({ subject: 1, difficulty: 1 });
lessonSchema.index({ isActive: 1 });

// Virtual for activity count
lessonSchema.virtual('activityCount').get(function() {
  return this.activities.length;
});

export const Lesson = mongoose.model<ILesson>('Lesson', lessonSchema);