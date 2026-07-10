import express from 'express';
import {
  createResume,
  deleteResume,
  getResumes,
  updateResume
} from '../controllers/resume.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/').get(protect, getResumes).post(protect, createResume);

router
  .route('/:id')
  .put(protect, updateResume)
  .delete(protect, deleteResume);

export default router;