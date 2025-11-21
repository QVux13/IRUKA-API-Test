import mongoose, { Document, Schema } from 'mongoose';

export interface IActivity extends Document {
  lessonId: mongoose.Types.ObjectId;
  type: 'multiple_choice' | 'fill_blank' | 'true_false' | 'drag_drop';
  question: string;
  questionImageUrl?: string;
  options?: string[];
  correctAnswer: string | number | boolean;
  explanation?: string;
  points: number;
  order: number;
  hints?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    lessonId: { 
      type: Schema.Types.ObjectId, 
      ref: 'Lesson', 
      required: [true, 'Lesson ID is required']
    },
    type: { 
      type: String, 
      required: [true, 'Activity type is required'],
      enum: {
        values: ['multiple_choice', 'fill_blank', 'true_false', 'drag_drop'],
        message: '{VALUE} is not a valid activity type'
      }
    },
    question: { 
      type: String, 
      required: [true, 'Question is required']
    },
    questionImageUrl: { type: String },
    options: [{ type: String }],
    correctAnswer: { 
      type: Schema.Types.Mixed, 
      required: [true, 'Correct answer is required']
    },
    explanation: { type: String },
    points: { 
      type: Number, 
      default: 10, 
      min: [0, 'Points cannot be negative']
    },
    order: { 
      type: Number, 
      required: [true, 'Order is required'],
      min: [1, 'Order must be at least 1']
    },
    hints: [{ type: String }]
  },
  { 
    timestamps: true 
  }
);

// Indexes
activitySchema.index({ lessonId: 1, order: 1 });

// Validation for multiple_choice type
activitySchema.pre('save', function(next) {
  if (this.type === 'multiple_choice' && (!this.options || this.options.length < 2)) {
    next(new Error('Multiple choice questions must have at least 2 options'));
  } else {
    next();
  }
});

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);