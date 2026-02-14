import express from 'express';
import {
  getDecisions,
  createDecision,
  getDecision,
  updateDecision,
  deleteDecision,
  finalizeDecision,
  recordOutcome,
} from '../controllers/decisionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getDecisions)
  .post(createDecision);

router.route('/:id')
  .get(getDecision)
  .put(updateDecision)
  .delete(deleteDecision);

router.post('/:id/finalize', finalizeDecision);
router.post('/:id/outcome', recordOutcome);

export default router;