import express from 'express';
import {
  createForm,
  getForms,
  getForm,
  getFormBySlug,
  updateForm,
  deleteForm,
  duplicateForm
} from '../controllers/formController.js';
import { protect } from '../middleware/auth.js';
import { formValidation, mongoIdValidation, validate } from '../middleware/validator.js';

const router = express.Router();

router.post('/', protect, formValidation, validate, createForm);
router.get('/', protect, getForms);
router.get('/:id', protect, mongoIdValidation, validate, getForm);
router.put('/:id', protect, mongoIdValidation, formValidation, validate, updateForm);
router.delete('/:id', protect, mongoIdValidation, validate, deleteForm);
router.post('/:id/duplicate', protect, mongoIdValidation, validate, duplicateForm);

// Public route
router.get('/public/:slug', getFormBySlug);

export default router;
