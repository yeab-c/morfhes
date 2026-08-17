import express from 'express';
import { submitResponse, getResponses, deleteResponses } from '../controllers/responseController.js';
import { protect } from '../middleware/auth.js';
import { responseValidation, mongoIdValidation, validate } from '../middleware/validator.js';

const router = express.Router();

// Public route - submit response
router.post('/submit/:slug', responseValidation, validate, submitResponse);

// Protected routes - view/manage responses
router.get('/:formId', protect, mongoIdValidation, validate, getResponses);
router.delete('/:formId', protect, mongoIdValidation, validate, deleteResponses);

export default router;
