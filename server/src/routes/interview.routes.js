import express from 'express';
import {
  createInterview,
  deleteInterview,
  getInterviews,
  updateInterview
} from '../controllers/interview.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/').get(protect, getInterviews).post(protect, createInterview);

router
  .route('/:id')
  .put(protect, updateInterview)
  .delete(protect, deleteInterview);

export default router;