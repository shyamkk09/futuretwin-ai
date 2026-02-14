import express from 'express';
import {
  getHabits,
  createHabit,
  getHabit,
  updateHabit,
  deleteHabit,
  toggleHabit,
  getHabitStats,
} from '../controllers/habitController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.route('/')
  .get(getHabits)
  .post(createHabit);

router.get('/stats', getHabitStats);

router.route('/:id')
  .get(getHabit)
  .put(updateHabit)
  .delete(deleteHabit);

router.patch('/:id/toggle', toggleHabit);

export default router;