import mongoose, { Document, Schema } from 'mongoose';

export interface IChild extends Document {
  name: string;
  age: number;
  parentId: mongoose.Types.ObjectId;
  avatar?: string;
  currentLevel: number;
  totalPoints: number;
  badges: string[];
  learningProfile: {
    strengths: string[];
    weaknesses: string[];
    recommendedGames: string[];
    currentLevels: {
      math: number;
      reading: number;
      memory: number;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

const childSchema = new Schema<IChild>(
  {
    name: { 
      type: String, 
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters']
    },
    age: { 
      type: Number, 
      required: [true, 'Age is required'],
      min: [3, 'Age must be at least 3'],
      max: [10, 'Age cannot exceed 10']
    },
    parentId: { 
      type: Schema.Types.ObjectId, 
      ref: 'Parent', 
      required: [true, 'Parent ID is required']
    },
    avatar: { 
      type: String, 
      default: 'default_avatar.png' 
    },
    currentLevel: { 
      type: Number, 
      default: 1, 
      min: 1, 
      max: 10 
    },
    totalPoints: { 
      type: Number, 
      default: 0, 
      min: 0 
    },
    badges: [{ type: String }],
    learningProfile: {
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      recommendedGames: [{ type: String }],
      currentLevels: {
        math: { type: Number, default: 1, min: 1, max: 10 },
        reading: { type: Number, default: 1, min: 1, max: 10 },
        memory: { type: Number, default: 1, min: 1, max: 10 }
      }
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
childSchema.index({ parentId: 1 });
childSchema.index({ currentLevel: 1 });
childSchema.index({ totalPoints: -1 });

export const Child = mongoose.model<IChild>('Child', childSchema);