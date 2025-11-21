import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IParent extends Document {
  email: string;
  password: string;
  name: string;
  phone?: string;
  avatar?: string;
  children: mongoose.Types.ObjectId[];
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const parentSchema = new Schema<IParent>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false // Don't return password by default
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    phone: {
      type: String,
      match: [/^[0-9]{10,11}$/, 'Please provide a valid phone number']
    },
    avatar: {
      type: String,
      default: 'default_parent_avatar.png'
    },
    children: [{
      type: Schema.Types.ObjectId,
      ref: 'Child'
    }],
    isActive: {
      type: Boolean,
      default: true
    },
    lastLogin: { type: Date }
  },
  {
    timestamps: true,
    toJSON: { 
      virtuals: true,
      transform: function(doc, ret) {
        // Remove password from the output
        delete (ret as any).password;
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// Indexes
parentSchema.index({ email: 1 });
parentSchema.index({ isActive: 1 });

// Hash password before saving
parentSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Method to compare password
parentSchema.methods.comparePassword = async function(
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Virtual for child count
parentSchema.virtual('childCount').get(function() {
  return this.children.length;
});

export const Parent = mongoose.model<IParent>('Parent', parentSchema);