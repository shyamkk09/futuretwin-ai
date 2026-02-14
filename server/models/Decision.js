import mongoose from 'mongoose';

/**
 * Decision Schema
 * Stores user decisions and their simulation results
 */
const decisionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide a decision title'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    decisionType: {
      type: String,
      enum: ['career', 'financial', 'relocation', 'relationship', 'education', 'health', 'other'],
      required: true,
    },
    // Decision parameters
    parameters: {
      timeframe: Number, // in months
      riskTolerance: Number, // 0-100
      investment: Number, // financial investment
      variables: mongoose.Schema.Types.Mixed, // flexible parameters
    },
    // Simulation results
    simulationResults: {
      successProbability: Number,
      projectedIncome: Number,
      projectedStress: Number,
      regretScore: Number,
      confidenceInterval: {
        lower: Number,
        upper: Number,
      },
      monteCarloRuns: Number,
      explainability: String,
    },
    // Decision status
    status: {
      type: String,
      enum: ['pending', 'simulated', 'decided', 'completed', 'abandoned'],
      default: 'pending',
    },
    finalDecision: {
      chosen: Boolean,
      date: Date,
      reasoning: String,
    },
    // Outcome tracking (for learning)
    actualOutcome: {
      date: Date,
      success: Boolean,
      notes: String,
      accuracyScore: Number, // how accurate was the prediction
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for querying
decisionSchema.index({ user: 1, createdAt: -1 });
decisionSchema.index({ user: 1, decisionType: 1 });
decisionSchema.index({ user: 1, status: 1 });

// Virtual for decision age
decisionSchema.virtual('ageInDays').get(function () {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Method to update with simulation results
decisionSchema.methods.updateResults = async function (results) {
  this.simulationResults = results;
  this.status = 'simulated';
  return this.save();
};

const Decision = mongoose.model('Decision', decisionSchema);

export default Decision;