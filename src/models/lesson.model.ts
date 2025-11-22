import mongoose, { Document, Schema } from 'mongoose';

export interface IActivity {
  type: 'warm-up' | 'exercise' | 'quiz' | 'game' | 'review';
  title: string;
  duration: number;
  description?: string;
}

export interface ILesson extends Document {
  title: string;
  subject: string;
  difficulty: number;
  description?: string;
  estimatedDuration: number;
  activities: IActivity[];
  learningGoals: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Activity Sub-Schema
const activitySchema = new Schema<IActivity>({
  type: {
    type: String,
    required: true,
    enum: ['warm-up', 'exercise', 'quiz', 'game', 'review']
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  duration: {
    type: Number,
    required: true,
    min: 1
  },
  description: {
    type: String,
    trim: true
  }
}, { _id: false });

// Main Lesson Schema
const lessonSchema = new Schema<ILesson>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      enum: {
        values: ['math', 'reading', 'memory', 'logic', 'vocabulary', 'science', 'art'],
        message: '{VALUE} is not a valid subject'
      },
      lowercase: true
    },
    difficulty: {
      type: Number,
      required: [true, 'Difficulty is required'],
      min: [1, 'Difficulty must be at least 1'],
      max: [10, 'Difficulty cannot exceed 10']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    estimatedDuration: {
      type: Number,
      required: [true, 'Estimated duration is required'],
      min: [1, 'Duration must be at least 1 minute']
    },
    activities: {
      type: [activitySchema],
      required: true,
      validate: {
        validator: function(activities: IActivity[]) {
          return activities.length > 0;
        },
        message: 'At least one activity is required'
      }
    },
    learningGoals: {
      type: [String],
      required: true,
      validate: {
        validator: function(goals: string[]) {
          return goals.length > 0;
        },
        message: 'At least one learning goal is required'
      }
    },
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
lessonSchema.index({ title: 'text', description: 'text' });

// Virtual for activity count
lessonSchema.virtual('activityCount').get(function() {
  return this.activities.length;
});

// Virtual for total duration
lessonSchema.virtual('totalDuration').get(function() {
  return this.activities.reduce((total, activity) => total + activity.duration, 0);
});

export const Lesson = mongoose.model<ILesson>('Lesson', lessonSchema);