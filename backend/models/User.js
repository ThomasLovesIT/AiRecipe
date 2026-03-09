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
      default: null, // Cloudinary secure URL — used to display the profile photo
    },
    avatarPublicId: {
      type: String,
      default: null, // Cloudinary public_id — used to DELETE the old photo when replaced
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
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  };
  try{

  
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt);
}catch(err){
throw err
}
});

// Instance method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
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