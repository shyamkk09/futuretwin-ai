import asyncHandler from "express-async-handler";
import Decision from "../models/Decision.js";
import { runSimulation } from "../config/mlService.js";

/**
 * @desc    Run new simulation
 * @route   POST /api/simulation/run
 * @access  Private
 */
export const runSimulationHandler = asyncHandler(async (req, res) => {
  const { decisionType, scenario, parameters } = req.body;

  if (!decisionType || !scenario || !parameters) {
    res.status(400);
    throw new Error("Missing required fields");
  }

  const simulationData = {
    user_id: req.user.id,
    decision_type: decisionType,
    scenario,
    parameters: {
      timeframe: parameters.timeframe,
      risk_tolerance: parameters.riskTolerance,
      investment: parameters.investment,
      variables: parameters.variables || {},
    },
    user_behavior_vector: req.user.behaviorVector || {
      consistency: 0.5,
      risk_taking: 0.5,
      learning: 0.5,
      social: 0.5,
      financial: 0.5,
      health: 0.5,
    },
  };

  try {
    const mlResults = await runSimulation(simulationData);

    const decision = await Decision.create({
      user: req.user.id,
      title: scenario.substring(0, 100),
      description: scenario,
      decisionType,
      parameters,
      simulationResults: {
        successProbability: mlResults.success_probability,
        projectedIncome: mlResults.projected_income,
        projectedStress: mlResults.projected_stress,
        regretScore: mlResults.regret_score,
        confidenceInterval: mlResults.confidence_interval,
        monteCarloRuns: mlResults.monte_carlo_runs,
        explainability: mlResults.explainability,
      },
      status: "simulated",
    });
    // 🧠 AUTO-UPDATE BEHAVIOR VECTOR

const user = req.user

// Example evolution logic
user.behaviorVector = {
  consistency: Math.min(1, (user.behaviorVector?.consistency || 0.5) + 0.01),
  risk_taking: Math.min(1, (user.behaviorVector?.risk_taking || 0.5) + (parameters.riskTolerance / 10000)),
  learning: Math.min(1, (user.behaviorVector?.learning || 0.5) + 0.02),
  social: user.behaviorVector?.social || 0.5,
  financial: user.behaviorVector?.financial || 0.5,
  health: user.behaviorVector?.health || 0.5,
}

// Increase twin confidence slightly
user.twinConfidence = Math.min(1, (user.twinConfidence || 0.7) + 0.01)

await user.save()


    res.json({
  success: true,
  successProbability: mlResults.success_probability,
  projectedIncome: mlResults.projected_income,
  projectedStress: mlResults.projected_stress,
  regretScore: mlResults.regret_score,
  confidenceInterval: mlResults.confidence_interval,
  monteCarloRuns: mlResults.monte_carlo_runs,
  explainability: mlResults.explainability,
});


  } catch (error) {
    console.error("❌ Simulation error:", error.response?.data || error.message);
    res.status(500);
    throw new Error("Simulation service unavailable");
  }
});

/**
 * @desc    Get recent simulations
 * @route   GET /api/simulation/recent
 * @access  Private
 */
export const getRecentSimulations = asyncHandler(async (req, res) => {
  const simulations = await Decision.find({
    user: req.user.id,
    status: "simulated",
  })
    .select("title decisionType simulationResults createdAt")
    .sort({ createdAt: -1 })
    .limit(5);

  res.json(simulations);
});

/**
 * @desc    Get simulation by ID
 * @route   GET /api/simulation/:id
 * @access  Private
 */
export const getSimulation = asyncHandler(async (req, res) => {
  const simulation = await Decision.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!simulation) {
    res.status(404);
    throw new Error("Simulation not found");
  }

  res.json(simulation);
});

/**
 * @desc    Compare simulations
 * @route   POST /api/simulation/compare
 * @access  Private
 */
export const compareSimulations = asyncHandler(async (req, res) => {
  const { simulationIds } = req.body;

  const simulations = await Decision.find({
    _id: { $in: simulationIds },
    user: req.user.id,
  });

  if (!simulations.length) {
    res.status(404);
    throw new Error("Simulations not found");
  }

  res.json(simulations);
});
