import { Router } from 'express';
import { RoleName } from '@prisma/client';
import { requireAuth, requireCsrf, requireRole } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { uploadSingleFile } from '../middleware/upload.middleware.js';
import { asyncHandler } from '../utils/errors.js';
import {
  applicationReviewSchema,
  enquiryReviewSchema,
  eventSchema,
  gallerySchema,
  newsSchema,
  partnerSchema,
  patentSchema,
  reorderVerticalsSchema,
  researchProjectSchema,
  researchPublicationSchema,
  sendEmailResponseSchema,
  startupSchema,
  teamMemberSchema,
  trainingProgrammeSchema,
  verticalSchema,
  websiteSettingsSchema,
} from '../validators/cms.validator.js';
import {
  createEvent,
  createGalleryItem,
  createNews,
  createPartner,
  createPatent,
  createProgramme,
  createProject,
  createPublication,
  createStartup,
  createTeamMember,
  createVertical,
  deleteAdminMedia,
  deleteEvent,
  deleteGalleryItem,
  deleteNews,
  deletePartner,
  deletePatent,
  deleteProgramme,
  deleteProject,
  deletePublication,
  deleteStartup,
  deleteTeamMember,
  deleteVertical,
  getAdminSettings,
  listAdminEvents,
  listAdminGallery,
  listAdminMedia,
  listAdminNews,
  listAdminPartners,
  listAdminPatents,
  listAdminProgrammes,
  listAdminProjects,
  listAdminPublications,
  listAdminStartups,
  listAdminTeam,
  listAdminVerticals,
  purgeDemoRecords,
  reorderVerticals,
  updateAdminSettings,
  updateEvent,
  updateGalleryItem,
  updateNews,
  updatePartner,
  updatePatent,
  updateProgramme,
  updateProject,
  updatePublication,
  updateStartup,
  updateTeamMember,
  updateVertical,
  uploadAdminMedia,
} from '../controllers/adminContent.controller.js';
import {
  exportCollaborationCsv,
  exportContactCsv,
  exportIncubationCsv,
  exportTrainingRegistrationsCsv,
  getDashboardStats,
  listAuditLogs,
  listCollaborationEnquiries,
  listContactEnquiries,
  listIncubationApplications,
  listTrainingRegistrations,
  respondCollaborationEnquiry,
  respondContactEnquiry,
  respondIncubationApplication,
  respondTrainingRegistration,
  updateCollaborationEnquiry,
  updateContactEnquiry,
  updateIncubationApplication,
  updateTrainingRegistration,
} from '../controllers/adminApplications.controller.js';

const router = Router();

// All admin endpoints require authenticated session + CSRF verification on mutations
router.use(requireAuth);
router.use(requireCsrf);

const CONTENT_ROLES = [RoleName.SUPER_ADMIN, RoleName.CONTENT_EDITOR];
const APPLICATION_ROLES = [RoleName.SUPER_ADMIN, RoleName.APPLICATION_MANAGER];

// Dashboard overview (any admin role)
router.get('/dashboard', asyncHandler(getDashboardStats));

// Settings (Super Admin & Content Editor)
router.get('/settings', requireRole(...CONTENT_ROLES), asyncHandler(getAdminSettings));
router.put('/settings', requireRole(...CONTENT_ROLES), validateBody(websiteSettingsSchema), asyncHandler(updateAdminSettings));

// Media Library (Content roles)
router.get('/media', requireRole(...CONTENT_ROLES), asyncHandler(listAdminMedia));
router.post('/media/upload', requireRole(...CONTENT_ROLES), uploadSingleFile('file'), asyncHandler(uploadAdminMedia));
router.delete('/media/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteAdminMedia));

// Innovation Verticals
router.get('/verticals', requireRole(...CONTENT_ROLES), asyncHandler(listAdminVerticals));
router.post('/verticals', requireRole(...CONTENT_ROLES), validateBody(verticalSchema), asyncHandler(createVertical));
router.post('/verticals/reorder', requireRole(...CONTENT_ROLES), validateBody(reorderVerticalsSchema), asyncHandler(reorderVerticals));
router.put('/verticals/:id', requireRole(...CONTENT_ROLES), validateBody(verticalSchema), asyncHandler(updateVertical));
router.delete('/verticals/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteVertical));

// Team & Expertise
router.get('/people', requireRole(...CONTENT_ROLES), asyncHandler(listAdminTeam));
router.post('/people', requireRole(...CONTENT_ROLES), validateBody(teamMemberSchema), asyncHandler(createTeamMember));
router.put('/people/:id', requireRole(...CONTENT_ROLES), validateBody(teamMemberSchema), asyncHandler(updateTeamMember));
router.delete('/people/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteTeamMember));

// Research Projects
router.get('/projects', requireRole(...CONTENT_ROLES), asyncHandler(listAdminProjects));
router.post('/projects', requireRole(...CONTENT_ROLES), validateBody(researchProjectSchema), asyncHandler(createProject));
router.put('/projects/:id', requireRole(...CONTENT_ROLES), validateBody(researchProjectSchema), asyncHandler(updateProject));
router.delete('/projects/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteProject));

// Publications
router.get('/publications', requireRole(...CONTENT_ROLES), asyncHandler(listAdminPublications));
router.post('/publications', requireRole(...CONTENT_ROLES), validateBody(researchPublicationSchema), asyncHandler(createPublication));
router.put('/publications/:id', requireRole(...CONTENT_ROLES), validateBody(researchPublicationSchema), asyncHandler(updatePublication));
router.delete('/publications/:id', requireRole(...CONTENT_ROLES), asyncHandler(deletePublication));

// Patents
router.get('/patents', requireRole(...CONTENT_ROLES), asyncHandler(listAdminPatents));
router.post('/patents', requireRole(...CONTENT_ROLES), validateBody(patentSchema), asyncHandler(createPatent));
router.put('/patents/:id', requireRole(...CONTENT_ROLES), validateBody(patentSchema), asyncHandler(updatePatent));
router.delete('/patents/:id', requireRole(...CONTENT_ROLES), asyncHandler(deletePatent));

// Startups
router.get('/startups', requireRole(...CONTENT_ROLES), asyncHandler(listAdminStartups));
router.post('/startups', requireRole(...CONTENT_ROLES), validateBody(startupSchema), asyncHandler(createStartup));
router.put('/startups/:id', requireRole(...CONTENT_ROLES), validateBody(startupSchema), asyncHandler(updateStartup));
router.delete('/startups/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteStartup));

// Training Programmes
router.get('/programmes', requireRole(...CONTENT_ROLES), asyncHandler(listAdminProgrammes));
router.post('/programmes', requireRole(...CONTENT_ROLES), validateBody(trainingProgrammeSchema), asyncHandler(createProgramme));
router.put('/programmes/:id', requireRole(...CONTENT_ROLES), validateBody(trainingProgrammeSchema), asyncHandler(updateProgramme));
router.delete('/programmes/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteProgramme));

// Partners
router.get('/partners', requireRole(...CONTENT_ROLES), asyncHandler(listAdminPartners));
router.post('/partners', requireRole(...CONTENT_ROLES), validateBody(partnerSchema), asyncHandler(createPartner));
router.put('/partners/:id', requireRole(...CONTENT_ROLES), validateBody(partnerSchema), asyncHandler(updatePartner));
router.delete('/partners/:id', requireRole(...CONTENT_ROLES), asyncHandler(deletePartner));

// News
router.get('/news', requireRole(...CONTENT_ROLES), asyncHandler(listAdminNews));
router.post('/news', requireRole(...CONTENT_ROLES), validateBody(newsSchema), asyncHandler(createNews));
router.put('/news/:id', requireRole(...CONTENT_ROLES), validateBody(newsSchema), asyncHandler(updateNews));
router.delete('/news/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteNews));

// Events
router.get('/events', requireRole(...CONTENT_ROLES), asyncHandler(listAdminEvents));
router.post('/events', requireRole(...CONTENT_ROLES), validateBody(eventSchema), asyncHandler(createEvent));
router.put('/events/:id', requireRole(...CONTENT_ROLES), validateBody(eventSchema), asyncHandler(updateEvent));
router.delete('/events/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteEvent));

// Gallery
router.get('/gallery', requireRole(...CONTENT_ROLES), asyncHandler(listAdminGallery));
router.post('/gallery', requireRole(...CONTENT_ROLES), validateBody(gallerySchema), asyncHandler(createGalleryItem));
router.put('/gallery/:id', requireRole(...CONTENT_ROLES), validateBody(gallerySchema), asyncHandler(updateGalleryItem));
router.delete('/gallery/:id', requireRole(...CONTENT_ROLES), asyncHandler(deleteGalleryItem));

// Applications & Enquiries (Super Admin & Application Manager)
router.get('/applications/training', requireRole(...APPLICATION_ROLES), asyncHandler(listTrainingRegistrations));
router.get('/applications/training/export', requireRole(...APPLICATION_ROLES), asyncHandler(exportTrainingRegistrationsCsv));
router.patch('/applications/training/:id', requireRole(...APPLICATION_ROLES), validateBody(applicationReviewSchema), asyncHandler(updateTrainingRegistration));
router.post('/applications/training/:id/respond', requireRole(...APPLICATION_ROLES), validateBody(sendEmailResponseSchema), asyncHandler(respondTrainingRegistration));

router.get('/applications/incubation', requireRole(...APPLICATION_ROLES), asyncHandler(listIncubationApplications));
router.get('/applications/incubation/export', requireRole(...APPLICATION_ROLES), asyncHandler(exportIncubationCsv));
router.patch('/applications/incubation/:id', requireRole(...APPLICATION_ROLES), validateBody(applicationReviewSchema), asyncHandler(updateIncubationApplication));
router.post('/applications/incubation/:id/respond', requireRole(...APPLICATION_ROLES), validateBody(sendEmailResponseSchema), asyncHandler(respondIncubationApplication));

router.get('/applications/collaborations', requireRole(...APPLICATION_ROLES), asyncHandler(listCollaborationEnquiries));
router.get('/applications/collaborations/export', requireRole(...APPLICATION_ROLES), asyncHandler(exportCollaborationCsv));
router.patch('/applications/collaborations/:id', requireRole(...APPLICATION_ROLES), validateBody(enquiryReviewSchema), asyncHandler(updateCollaborationEnquiry));
router.post('/applications/collaborations/:id/respond', requireRole(...APPLICATION_ROLES), validateBody(sendEmailResponseSchema), asyncHandler(respondCollaborationEnquiry));

router.get('/applications/contacts', requireRole(...APPLICATION_ROLES), asyncHandler(listContactEnquiries));
router.get('/applications/contacts/export', requireRole(...APPLICATION_ROLES), asyncHandler(exportContactCsv));
router.patch('/applications/contacts/:id', requireRole(...APPLICATION_ROLES), validateBody(enquiryReviewSchema), asyncHandler(updateContactEnquiry));
router.post('/applications/contacts/:id/respond', requireRole(...APPLICATION_ROLES), validateBody(sendEmailResponseSchema), asyncHandler(respondContactEnquiry));

// Audit Logs & Demo Cleanup (Super Admin only)
router.get('/audit-logs', requireRole(RoleName.SUPER_ADMIN), asyncHandler(listAuditLogs));
router.post('/demo/purge', requireRole(RoleName.SUPER_ADMIN), asyncHandler(purgeDemoRecords));

export default router;
