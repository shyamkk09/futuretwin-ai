import express from 'express';
import {
  getProfile,
  updateProfile,
  getStats,
  updateBehaviorVector,
  getAnalytics,
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getProfile)
  .put(updateProfile);

router.get('/stats', getStats);
router.get('/analytics', getAnalytics);
router.put('/behavior', updateBehaviorVector);

export default router;