import express from 'express';
import {
  runSimulationHandler,
  getRecentSimulations,
  getSimulation,
  compareSimulations,
} from '../controllers/simulationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Static routes FIRST
router.post('/run', runSimulationHandler);
router.get('/recent', getRecentSimulations);
router.get('/behavior-vector', async (req, res) => {
  res.json({
    vector: req.user.behaviorVector || {
      consistency: 0.5,
      risk_taking: 0.5,
      learning: 0.5,
      social: 0.5,
      financial: 0.5,
      health: 0.5,
    },
    confidence: req.user.twinConfidence || 0.7,
  });
});
router.post('/compare', compareSimulations);

// Dynamic route LAST
router.get('/:id', getSimulation);

export default router;
