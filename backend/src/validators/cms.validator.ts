import { z } from 'zod';
import {
  ApplicationStatus,
  EnquiryStatus,
  PartnerType,
  PublishStatus,
  ResearchCategory,
  TeamCategory,
} from '@prisma/client';

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || v.startsWith('/') || /^https?:\/\//i.test(v), 'Must be a valid http(s) URL or relative path')
  .optional()
  .nullable();

export const websiteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(160).optional(),
  shortName: z.string().trim().min(2).max(32).optional(),
  tagline: z.string().trim().min(2).max(200).optional(),
  heroHeadline: z.string().trim().min(5).max(200).optional(),
  heroSubheadline: z.string().trim().min(10).max(800).optional(),
  heroAffiliationBadge: z.string().trim().min(2).max(200).optional(),
  heroVerificationNote: z.string().trim().max(400).optional().nullable(),
  aboutIntro: z.string().trim().min(10).max(4000).optional(),
  aboutVision: z.string().trim().min(10).max(2000).optional(),
  aboutMission: z.string().trim().min(10).max(2000).optional(),
  aboutObjectivesJson: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  aboutCitAssociation: z.string().trim().min(10).max(3000).optional(),
  aboutRoadmapJson: z.array(z.object({ phase: z.string(), period: z.string(), title: z.string(), milestones: z.array(z.string()) })).optional(),
  aboutGovernanceJson: z.array(z.object({ name: z.string(), role: z.string(), description: z.string() })).optional(),
  impactStatsJson: z.array(z.object({ label: z.string(), value: z.string(), note: z.string().optional(), verified: z.boolean().optional() })).optional(),
  incubationSupportJson: z.array(z.object({ title: z.string(), description: z.string(), icon: z.string().optional() })).optional(),
  contactAddress: z.string().trim().min(5).max(500).optional(),
  contactEmail: z.string().trim().email().optional(),
  industryEmail: z.string().trim().email().optional(),
  incubateEmail: z.string().trim().email().optional(),
  directorEmail: z.string().trim().email().optional(),
  contactPhone: z.string().trim().max(40).optional().nullable(),
  departmentContactsJson: z.array(z.object({ department: z.string(), email: z.string(), phone: z.string().optional(), lead: z.string().optional() })).optional(),
  googleMapsEmbedUrl: optionalUrl,
  businessHours: z.string().trim().max(200).optional().nullable(),
  footerText: z.string().trim().min(5).max(600).optional(),
  seoTitle: z.string().trim().min(3).max(160).optional(),
  seoDescription: z.string().trim().min(10).max(320).optional(),
  seoOgImage: optionalUrl,
});

export const verticalSchema = z.object({
  slug: z.string().trim().min(2).max(120).optional(),
  title: z.string().trim().min(3).max(160),
  shortDescription: z.string().trim().min(10).max(600),
  fullDescription: z.string().trim().min(20).max(5000),
  objectivesJson: z.array(z.string().trim().min(1)).default([]),
  servicesJson: z.array(z.string().trim().min(1)).default([]),
  capabilitiesJson: z.array(z.string().trim().min(1)).default([]),
  stakeholderBenefitsJson: z.array(z.string().trim().min(1)).default([]),
  tagsJson: z.array(z.string().trim().min(1)).default([]),
  iconName: z.string().trim().min(1).max(60).default('Layers'),
  accentColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/).default('#0D7B74'),
  heroImageId: z.string().optional().nullable(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const reorderVerticalsSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export const teamMemberSchema = z.object({
  slug: z.string().trim().min(2).max(120).optional(),
  fullName: z.string().trim().min(2).max(140),
  designation: z.string().trim().min(2).max(160),
  category: z.nativeEnum(TeamCategory),
  department: z.string().trim().min(2).max(160),
  bio: z.string().trim().min(10).max(4000),
  expertiseJson: z.array(z.string().trim().min(1)).default([]),
  researchInterestsJson: z.array(z.string().trim().min(1)).default([]),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  phone: z.string().trim().max(40).optional().nullable(),
  linkedinUrl: optionalUrl,
  scholarUrl: optionalUrl,
  orcidUrl: optionalUrl,
  photoId: z.string().optional().nullable(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const researchProjectSchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  title: z.string().trim().min(3).max(220),
  summary: z.string().trim().min(10).max(600),
  description: z.string().trim().min(20).max(6000),
  category: z.nativeEnum(ResearchCategory),
  year: z.coerce.number().int().min(2000).max(2100),
  projectStatus: z.string().trim().min(2).max(60).default('Ongoing'),
  leadResearcherId: z.string().optional().nullable(),
  researchersText: z.string().trim().min(2).max(400),
  verticalId: z.string().optional().nullable(),
  fundingAgency: z.string().trim().max(200).optional().nullable(),
  clientName: z.string().trim().max(200).optional().nullable(),
  deploymentLocation: z.string().trim().max(200).optional().nullable(),
  externalUrl: optionalUrl,
  publicDocumentId: z.string().optional().nullable(),
  imageId: z.string().optional().nullable(),
  confidentialNotes: z.string().trim().max(4000).optional().nullable(),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const researchPublicationSchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  title: z.string().trim().min(3).max(260),
  abstract: z.string().trim().min(10).max(5000),
  authorsText: z.string().trim().min(2).max(400),
  journalOrConference: z.string().trim().min(2).max(240),
  year: z.coerce.number().int().min(2000).max(2100),
  doiOrUrl: optionalUrl,
  impactFactor: z.string().trim().max(40).optional().nullable(),
  citationsCount: z.coerce.number().int().min(0).optional().nullable(),
  projectId: z.string().optional().nullable(),
  publicDocumentId: z.string().optional().nullable(),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const patentSchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  title: z.string().trim().min(3).max(240),
  summary: z.string().trim().min(10).max(3000),
  inventorsText: z.string().trim().min(2).max(400),
  applicationNumber: z.string().trim().max(120).optional().nullable(),
  patentStatus: z.string().trim().min(2).max(60).default('Filed'),
  filingYear: z.coerce.number().int().min(2000).max(2100),
  domain: z.string().trim().min(2).max(120),
  externalUrl: optionalUrl,
  publicDocumentId: z.string().optional().nullable(),
  confidentialIpDetails: z.string().trim().max(4000).optional().nullable(),
  projectId: z.string().optional().nullable(),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const startupSchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  name: z.string().trim().min(2).max(180),
  tagline: z.string().trim().min(3).max(240),
  description: z.string().trim().min(10).max(4000),
  foundersText: z.string().trim().min(2).max(300),
  domain: z.string().trim().min(2).max(120),
  stage: z.string().trim().min(2).max(80),
  foundedYear: z.coerce.number().int().min(2000).max(2100),
  fundingSummary: z.string().trim().max(120).optional().nullable(),
  websiteUrl: optionalUrl,
  logoId: z.string().optional().nullable(),
  supportProvidedJson: z.array(z.string()).default([]),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const trainingProgrammeSchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  title: z.string().trim().min(3).max(180),
  category: z.string().trim().min(2).max(120),
  overview: z.string().trim().min(15).max(5000),
  curriculumJson: z.array(z.object({ module: z.string(), topics: z.array(z.string()) })).default([]),
  duration: z.string().trim().min(2).max(80),
  eligibility: z.string().trim().min(3).max(400),
  learningOutcomesJson: z.array(z.string()).default([]),
  trainerName: z.string().trim().min(2).max(160),
  trainerBio: z.string().trim().max(1500).optional().nullable(),
  scheduleText: z.string().trim().max(300).optional().nullable(),
  deliveryMode: z.string().trim().min(2).max(120).default('Hybrid / On-Campus'),
  feesText: z.string().trim().max(120).optional().nullable(),
  feesApproved: z.boolean().default(false),
  registrationDeadline: z.string().datetime().optional().nullable().or(z.literal('')),
  enrollmentApproved: z.boolean().default(false),
  scheduleApproved: z.boolean().default(false),
  brochureId: z.string().optional().nullable(),
  imageId: z.string().optional().nullable(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const partnerSchema = z.object({
  name: z.string().trim().min(2).max(180),
  partnerType: z.nativeEnum(PartnerType),
  description: z.string().trim().min(5).max(1000),
  websiteUrl: optionalUrl,
  logoId: z.string().optional().nullable(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const newsSchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  title: z.string().trim().min(3).max(220),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20).max(12000),
  publishedAt: z.string().datetime().optional().nullable().or(z.literal('')),
  coverImageId: z.string().optional().nullable(),
  authorName: z.string().trim().max(120).optional().nullable(),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const eventSchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  title: z.string().trim().min(3).max(220),
  eventType: z.string().trim().min(2).max(80),
  description: z.string().trim().min(15).max(6000),
  venue: z.string().trim().min(2).max(240),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional().nullable().or(z.literal('')),
  registrationUrl: optionalUrl,
  coverImageId: z.string().optional().nullable(),
  isPast: z.boolean().default(false),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const gallerySchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  title: z.string().trim().min(2).max(180),
  albumName: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  caption: z.string().trim().max(500).optional().nullable(),
  eventDate: z.string().datetime().optional().nullable().or(z.literal('')),
  mediaAssetId: z.string().min(1, 'Media asset is required'),
  displayOrder: z.coerce.number().int().min(0).default(0),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isDemo: z.boolean().default(false),
});

export const applicationReviewSchema = z.object({
  status: z.nativeEnum(ApplicationStatus),
  internalNotes: z.string().trim().max(3000).optional().nullable(),
});

export const enquiryReviewSchema = z.object({
  status: z.nativeEnum(EnquiryStatus),
  internalNotes: z.string().trim().max(3000).optional().nullable(),
});

export const sendEmailResponseSchema = z.object({
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
});
