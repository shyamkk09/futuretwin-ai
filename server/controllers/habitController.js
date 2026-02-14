import asyncHandler from 'express-async-handler';
import Habit from '../models/Habit.js';

/**
 * @desc    Get all habits for user
 * @route   GET /api/habits
 * @access  Private
 */
export const getHabits = asyncHandler(async (req, res) => {
  const habits = await Habit.find({ user: req.user.id, isActive: true })
    .sort({ createdAt: -1 });
  
  res.json(habits);
});

/**
 * @desc    Create new habit
 * @route   POST /api/habits
 * @access  Private
 */
export const createHabit = asyncHandler(async (req, res) => {
  const { name, description, category, frequency, color, reminderTime } = req.body;
  
  // Calculate initial impact score based on category
  const categoryWeights = {
    health: 2.5,
    productivity: 2.0,
    learning: 2.2,
    finance: 1.8,
    social: 1.5,
    other: 1.0,
  };
  
  const habit = await Habit.create({
    user: req.user.id,
    name,
    description,
    category,
    frequency,
    color,
    reminderTime,
    impactScore: categoryWeights[category] || 1.0,
  });
  
  res.status(201).json(habit);
});

/**
 * @desc    Get single habit
 * @route   GET /api/habits/:id
 * @access  Private
 */
export const getHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  
  if (!habit) {
    res.status(404);
    throw new Error('Habit not found');
  }
  
  res.json(habit);
});

/**
 * @desc    Update habit
 * @route   PUT /api/habits/:id
 * @access  Private
 */
export const updateHabit = asyncHandler(async (req, res) => {
  let habit = await Habit.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  
  if (!habit) {
    res.status(404);
    throw new Error('Habit not found');
  }
  
  habit = await Habit.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  
  res.json(habit);
});

/**
 * @desc    Delete habit (soft delete)
 * @route   DELETE /api/habits/:id
 * @access  Private
 */
export const deleteHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  
  if (!habit) {
    res.status(404);
    throw new Error('Habit not found');
  }
  
  habit.isActive = false;
  await habit.save();
  
  res.json({ success: true, message: 'Habit removed' });
});

/**
 * @desc    Toggle habit completion for a date
 * @route   PATCH /api/habits/:id/toggle
 * @access  Private
 */
export const toggleHabit = asyncHandler(async (req, res) => {
  const { date } = req.body;
  
  let habit = await Habit.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  
  if (!habit) {
    res.status(404);
    throw new Error('Habit not found');
  }
  
  await habit.toggleDate(date || new Date());
  
  res.json(habit);
});

/**
 * @desc    Get habit statistics
 * @route   GET /api/habits/stats
 * @access  Private
 */
export const getHabitStats = asyncHandler(async (req, res) => {
  const stats = await Habit.aggregate([
    { $match: { user: req.user._id, isActive: true } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        avgStreak: { $avg: '$streak' },
        totalCompletions: { $sum: { $size: '$completedDates' } },
      },
    },
  ]);
  
  res.json(stats);
});