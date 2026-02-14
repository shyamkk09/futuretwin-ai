import asyncHandler from 'express-async-handler';
import Decision from '../models/Decision.js';

/**
 * Get all decisions
 */
export const getDecisions = asyncHandler(async (req, res) => {
  const decisions = await Decision.find({ user: req.user.id })
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: decisions,
  });
});

/**
 * Create new decision
 */
export const createDecision = asyncHandler(async (req, res) => {
  const { title, description, decisionType, parameters } = req.body;

  if (!title || !decisionType) {
    res.status(400);
    throw new Error('Title and decision type are required');
  }

  const decision = await Decision.create({
    user: req.user.id,
    title,
    description,
    decisionType,
    parameters,
    status: 'draft',
  });

  res.status(201).json({
    success: true,
    data: decision,
  });
});

/**
 * Get single decision
 */
export const getDecision = asyncHandler(async (req, res) => {
  const decision = await Decision.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!decision) {
    res.status(404);
    throw new Error('Decision not found');
  }

  res.json({
    success: true,
    data: decision,
  });
});

/**
 * Update decision
 */
export const updateDecision = asyncHandler(async (req, res) => {
  const decision = await Decision.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!decision) {
    res.status(404);
    throw new Error('Decision not found');
  }

  const allowedFields = ['title', 'description', 'decisionType', 'parameters'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      decision[field] = req.body[field];
    }
  });

  await decision.save();

  res.json({
    success: true,
    data: decision,
  });
});

/**
 * Delete decision
 */
export const deleteDecision = asyncHandler(async (req, res) => {
  const decision = await Decision.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!decision) {
    res.status(404);
    throw new Error('Decision not found');
  }

  await decision.deleteOne();

  res.json({
    success: true,
    message: 'Decision removed successfully',
  });
});

/**
 * Finalize decision
 */
export const finalizeDecision = asyncHandler(async (req, res) => {
  const { chosen, reasoning } = req.body;

  const decision = await Decision.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!decision) {
    res.status(404);
    throw new Error('Decision not found');
  }

  decision.finalDecision = {
    chosen,
    reasoning,
    date: new Date(),
  };

  decision.status = chosen ? 'decided' : 'abandoned';

  await decision.save();

  res.json({
    success: true,
    data: decision,
  });
});

/**
 * Record outcome
 */
export const recordOutcome = asyncHandler(async (req, res) => {
  const { success, notes, accuracyScore } = req.body;

  const decision = await Decision.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!decision) {
    res.status(404);
    throw new Error('Decision not found');
  }

  decision.actualOutcome = {
    success,
    notes,
    accuracyScore,
    date: new Date(),
  };

  decision.status = 'completed';

  await decision.save();

  res.json({
    success: true,
    data: decision,
  });
});
