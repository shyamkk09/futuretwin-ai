import mongoose from 'mongoose';

/**
 * Habit Schema
 * Tracks user habits and their completion status
 */
const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide a habit name'],
      trim: true,
      maxlength: [100, 'Habit name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      enum: ['health', 'productivity', 'learning', 'finance', 'social', 'other'],
      default: 'other',
      required: true,
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'daily',
    },
    // Tracking fields
    completedDates: [{
      type: Date,
      index: true,
    }],
    streak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    // Impact on behavioral model
    impactScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    // Metadata
    color: {
      type: String,
      default: '#3b82f6',
    },
    reminderTime: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
habitSchema.index({ user: 1, category: 1 });
habitSchema.index({ user: 1, isActive: 1 });

// Calculate current streak
habitSchema.methods.calculateStreak = function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let currentStreak = 0;
  const sortedDates = this.completedDates.sort((a, b) => b - a);
  
  for (let i = 0; i < sortedDates.length; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    
    const dateExists = sortedDates.some(d => {
      const dCopy = new Date(d);
      dCopy.setHours(0, 0, 0, 0);
      return dCopy.getTime() === checkDate.getTime();
    });
    
    if (dateExists) {
      currentStreak++;
    } else if (i > 0) {
      break;
    }
  }
  
  this.streak = currentStreak;
  if (currentStreak > this.longestStreak) {
    this.longestStreak = currentStreak;
  }
  
  return this.save();
};

// Toggle completion for a specific date
habitSchema.methods.toggleDate = async function (date) {
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  
  const dateIndex = this.completedDates.findIndex(d => {
    const dCopy = new Date(d);
    dCopy.setHours(0, 0, 0, 0);
    return dCopy.getTime() === targetDate.getTime();
  });
  
  if (dateIndex > -1) {
    // Remove date if exists
    this.completedDates.splice(dateIndex, 1);
  } else {
    // Add date if not exists
    this.completedDates.push(targetDate);
  }
  
  await this.save();
  await this.calculateStreak();
  return this;
};

const Habit = mongoose.model('Habit', habitSchema);

export default Habit;