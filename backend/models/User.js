import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [20, 'Username cannot exceed 20 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password in queries by default
    },
    avatar: {
      type: String,
      default: null, // Cloudinary URL
    },
    preferences: {
      defaultCookingMethod: {
        type: String,
        enum: ['oven', 'air_fryer', 'microwave', 'stovetop', 'none'],
        default: 'none',
      },
      defaultCalorieLimit: {
        type: Number,
        default: 600,
        min: 100,
        max: 2000,
      },
      defaultCookingTime: {
        type: Number, // in minutes
        default: 30,
        min: 5,
        max: 180,
      },
    },
    savedRecipeCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// Hash password before saving
userSchema.pre('save', async function () {
  
  // Just return; do not call next()
  if (!this.isModified('password')) {
      return;
  }
try{
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
}catch (error) {
 throw error
}

  
  // The function finishes here automatically, no need for next()
});


// Instance method to compare passwords
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Remove sensitive fields when converting to JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

const User = mongoose.model('User', userSchema);
export default User;