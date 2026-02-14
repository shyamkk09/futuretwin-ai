import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Habit from '../models/Habit.js';
import Decision from '../models/Decision.js';

/**
 * @desc    Get user profile
 * @route   GET /api/profile
 * @access  Private
 */
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  
  // Get additional stats
  const habitCount = await Habit.countDocuments({ user: req.user.id, isActive: true });
  const simulationCount = await Decision.countDocuments({ user: req.user.id });
  
  res.json({
    ...user.profile,
    stats: {
      totalHabits: habitCount,
      totalSimulations: simulationCount,
    },
  });
});

/**
 * @desc    Update user profile
 * @route   PUT /api/profile
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, location, occupation, avatar } = req.body;
  
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, bio, location, occupation, avatar },
    { new: true, runValidators: true }
  );
  
  res.json(user.profile);
});

/**
 * @desc    Get user stats for dashboard
 * @route   GET /api/profile/stats
 * @access  Private
 */
export const getStats = asyncHandler(async (req, res) => {
  // Get habit stats
  const habits = await Habit.find({ user: req.user.id, isActive: true });
  const totalCompletions = habits.reduce((acc, habit) => 
    acc + habit.completedDates.length, 0
  );
  const avgStreak = habits.length > 0 
    ? habits.reduce((acc, h) => acc + h.streak, 0) / habits.length 
    : 0;
  
  // Get decision stats
  const decisions = await Decision.find({ user: req.user.id });
  const simulatedDecisions = decisions.filter(d => d.simulationResults);
  
  const avgSuccessProbability = simulatedDecisions.length > 0
    ? simulatedDecisions.reduce((acc, d) => 
        acc + (d.simulationResults.successProbability || 0), 0
      ) / simulatedDecisions.length
    : 0;
  
  // Calculate behavioral score based on habits and decisions
  const behavioralScore = Math.min(100, Math.round(
    (avgStreak * 2) + (totalCompletions * 0.5) + (avgSuccessProbability * 0.3)
  ));
  
  // Update user's behavioral score
  await User.findByIdAndUpdate(req.user.id, { behavioralScore });
  
  res.json({
    behavioralScore,
    riskTolerance: req.user.riskTolerance,
    activeHabits: habits.length,
    activeSimulations: simulatedDecisions.length,
    projectedGrowth: `+${Math.round(avgSuccessProbability)}%`,
    avgStreak: Math.round(avgStreak),
    totalCompletions,
  });
});

/**
 * @desc    Update behavior vector
 * @route   PUT /api/profile/behavior
 * @access  Private
 */
export const updateBehaviorVector = asyncHandler(async (req, res) => {
  const { consistency, riskTaking, learning, social, financial, health } = req.body;
  
  const user = await User.findByIdAndUpdate(
    req.user.id,
    {
      behaviorVector: {
        consistency: consistency || req.user.behaviorVector.consistency,
        riskTaking: riskTaking || req.user.behaviorVector.riskTaking,
        learning: learning || req.user.behaviorVector.learning,
        social: social || req.user.behaviorVector.social,
        financial: financial || req.user.behaviorVector.financial,
        health: health || req.user.behaviorVector.health,
      },
    },
    { new: true }
  );
  
  res.json({
    success: true,
    behaviorVector: user.behaviorVector,
  });
});

/**
 * @desc    Get behavioral analytics
 * @route   GET /api/profile/analytics
 * @access  Private
 */
export const getAnalytics = asyncHandler(async (req, res) => {
  // Get habit trends over last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const habits = await Habit.find({
    user: req.user.id,
    isActive: true,
    createdAt: { $gte: thirtyDaysAgo },
  });
  
  // Calculate category distribution
  const categoryDistribution = await Habit.aggregate([
    { $match: { user: req.user._id, isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  
  // Get decision outcomes
  const decisions = await Decision.find({
    user: req.user.id,
    status: 'completed',
  });
  
  const accuracyScores = decisions
    .filter(d => d.actualOutcome && d.actualOutcome.accuracyScore)
    .map(d => d.actualOutcome.accuracyScore);
  
  const avgAccuracy = accuracyScores.length > 0
    ? accuracyScores.reduce((a, b) => a + b, 0) / accuracyScores.length
    : 0;
  
  res.json({
    habitTrends: {
      total: habits.length,
      completions: habits.reduce((acc, h) => acc + h.completedDates.length, 0),
      categories: categoryDistribution,
    },
    decisionAccuracy: {
      average: avgAccuracy,
      total: decisions.length,
    },
    behaviorVector: req.user.behaviorVector,
    recommendations: generateRecommendations(req.user, habits),
  });
});

// Helper function to generate recommendations
function generateRecommendations(user, habits) {
  const recommendations = [];
  
  if (habits.length < 3) {
    recommendations.push('Add more habits to improve your behavioral model accuracy');
  }
  
  if (user.behaviorVector.consistency < 0.5) {
    recommendations.push('Focus on consistency to improve simulation accuracy');
  }
  
  if (user.behaviorVector.riskTaking > 0.8) {
    recommendations.push('Consider balancing high-risk decisions with conservative options');
  }
  
  return recommendations;
}