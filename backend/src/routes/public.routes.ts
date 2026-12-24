import { Router } from 'express';
import {
  getEventBySlug,
  getHomeBundle,
  getNewsBySlug,
  getPublicSettings,
  getResearchDetail,
  getTeamMemberBySlug,
  getTrainingProgrammeBySlug,
  getVerticalBySlug,
  listEvents,
  listGallery,
  listNews,
  listPartners,
  listResearchPortfolio,
  listTeamMembers,
  listTrainingProgrammes,
  listVerticals,
  submitCollaborationEnquiry,
  submitContactEnquiry,
  submitIncubationApplication,
  submitTrainingRegistration,
} from '../controllers/public.controller.js';
import { publicFormRateLimiter } from '../middleware/rateLimit.middleware.js';
import { uploadSingleFile } from '../middleware/upload.middleware.js';
import { checkHoneypot, validateBody } from '../middleware/validate.middleware.js';
import {
  collaborationEnquirySchema,
  contactEnquirySchema,
  incubationApplicationSchema,
  trainingRegistrationSchema,
} from '../validators/publicForms.validator.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

// Public read endpoints (strictly published & sanitized content)
router.get('/settings', asyncHandler(getPublicSettings));
router.get('/home', asyncHandler(getHomeBundle));
router.get('/verticals', asyncHandler(listVerticals));
router.get('/verticals/:slug', asyncHandler(getVerticalBySlug));
router.get('/people', asyncHandler(listTeamMembers));
router.get('/people/:slug', asyncHandler(getTeamMemberBySlug));
router.get('/research', asyncHandler(listResearchPortfolio));
router.get('/research/:type/:slug', asyncHandler(getResearchDetail));
router.get('/training', asyncHandler(listTrainingProgrammes));
router.get('/training/:slug', asyncHandler(getTrainingProgrammeBySlug));
router.get('/partners', asyncHandler(listPartners));
router.get('/news', asyncHandler(listNews));
router.get('/news/:slug', asyncHandler(getNewsBySlug));
router.get('/events', asyncHandler(listEvents));
router.get('/events/:slug', asyncHandler(getEventBySlug));
router.get('/gallery', asyncHandler(listGallery));

// Public submission endpoints (rate-limited, honeypot-checked, Zod-validated)
router.post(
  '/training-registrations',
  publicFormRateLimiter,
  validateBody(trainingRegistrationSchema),
  checkHoneypot,
  asyncHandler(submitTrainingRegistration)
);

router.post(
  '/incubation-applications',
  publicFormRateLimiter,
  uploadSingleFile('pitchDeck'),
  validateBody(incubationApplicationSchema),
  checkHoneypot,
  asyncHandler(submitIncubationApplication)
);

router.post(
  '/collaboration-enquiries',
  publicFormRateLimiter,
  uploadSingleFile('supportingDoc'),
  validateBody(collaborationEnquirySchema),
  checkHoneypot,
  asyncHandler(submitCollaborationEnquiry)
);

router.post(
  '/contact-enquiries',
  publicFormRateLimiter,
  validateBody(contactEnquirySchema),
  checkHoneypot,
  asyncHandler(submitContactEnquiry)
);

export default router;
