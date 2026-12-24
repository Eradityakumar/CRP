export type RoleName = 'SUPER_ADMIN' | 'CONTENT_EDITOR' | 'APPLICATION_MANAGER';
export type PublishStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type ApplicationStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'ACCEPTED' | 'REJECTED';
export type EnquiryStatus = 'NEW' | 'IN_PROGRESS' | 'RESPONDED' | 'CLOSED';

export interface MediaAsset {
  id: string;
  filename?: string;
  originalName: string;
  mimeType: string;
  sizeBytes?: number;
  url: string;
  altText?: string | null;
}

export interface WebsiteSettings {
  siteName: string;
  shortName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroAffiliationBadge: string;
  heroVerificationNote?: string | null;
  aboutIntro: string;
  aboutVision: string;
  aboutMission: string;
  aboutObjectivesJson: { title: string; description: string }[];
  aboutCitAssociation: string;
  aboutRoadmapJson: { phase: string; period: string; title: string; milestones: string[] }[];
  aboutGovernanceJson: { name: string; role: string; description: string }[];
  impactStatsJson: { label: string; value: string; note?: string; verified?: boolean }[];
  incubationSupportJson: { title: string; description: string; icon?: string }[];
  contactAddress: string;
  contactEmail: string;
  industryEmail: string;
  incubateEmail: string;
  directorEmail: string;
  contactPhone?: string | null;
  departmentContactsJson: { department: string; email: string; phone?: string; lead?: string }[];
  googleMapsEmbedUrl?: string | null;
  businessHours?: string | null;
  footerText: string;
  seoTitle: string;
  seoDescription: string;
  seoOgImage?: string | null;
}

export interface InnovationVertical {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  objectivesJson: string[];
  servicesJson: string[];
  capabilitiesJson: string[];
  stakeholderBenefitsJson: string[];
  tagsJson: string[];
  iconName: string;
  accentColor: string;
  heroImageId?: string | null;
  heroImage?: MediaAsset | null;
  displayOrder: number;
  status: PublishStatus;
  isDemo: boolean;
}

export interface TeamMember {
  id: string;
  slug: string;
  fullName: string;
  designation: string;
  category: 'DIRECTOR' | 'DEPARTMENT_HEAD' | 'RESEARCH_FACULTY' | 'IAB_MEMBER' | 'INDUSTRY_EXPERT' | 'MENTOR';
  department: string;
  bio: string;
  expertiseJson: string[];
  researchInterestsJson: string[];
  email?: string | null;
  phone?: string | null;
  linkedinUrl?: string | null;
  scholarUrl?: string | null;
  orcidUrl?: string | null;
  photoId?: string | null;
  photo?: MediaAsset | null;
  displayOrder: number;
  status: PublishStatus;
  isDemo: boolean;
}

export interface ResearchPortfolioItem {
  id: string;
  slug: string;
  recordType: 'PATENT' | 'PUBLICATION' | 'STARTUP' | 'SPONSORED_RESEARCH' | 'PRODUCT_SOLUTION' | 'TECHNOLOGY_TRANSFER' | 'APPLIED_RESEARCH';
  categoryLabel: string;
  title: string;
  summary: string;
  year: number;
  statusBadge: string;
  contributors: string;
  domainOrVenue: string;
  externalUrl?: string | null;
  documentUrl?: string | null;
  imageUrl?: string | null;
  isDemo: boolean;
  meta?: Record<string, unknown>;
}

export interface TrainingProgramme {
  id: string;
  slug: string;
  title: string;
  category: string;
  overview: string;
  curriculumJson: { module: string; topics: string[] }[];
  duration: string;
  eligibility: string;
  learningOutcomesJson: string[];
  trainerName: string;
  trainerBio?: string | null;
  scheduleText?: string | null;
  deliveryMode: string;
  feesText?: string | null;
  feesApproved: boolean;
  registrationDeadline?: string | null;
  enrollmentApproved: boolean;
  scheduleApproved: boolean;
  isRegistrationOpen?: boolean;
  brochureId?: string | null;
  brochure?: MediaAsset | null;
  imageId?: string | null;
  image?: MediaAsset | null;
  displayOrder: number;
  status: PublishStatus;
  isDemo: boolean;
}

export interface Partner {
  id: string;
  name: string;
  partnerType: 'INDUSTRY' | 'ACADEMIC' | 'GOVERNMENT' | 'RESEARCH_INSTITUTE' | 'STARTUP_ECOSYSTEM' | 'CSR' | 'INTERNATIONAL';
  description: string;
  websiteUrl?: string | null;
  logoId?: string | null;
  logo?: MediaAsset | null;
  displayOrder: number;
  status: PublishStatus;
  isDemo: boolean;
}

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  publishedAt?: string | null;
  coverImageId?: string | null;
  coverImage?: MediaAsset | null;
  authorName?: string | null;
  status: PublishStatus;
  isDemo: boolean;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  eventType: string;
  description: string;
  venue: string;
  startDate: string;
  endDate?: string | null;
  registrationUrl?: string | null;
  coverImageId?: string | null;
  coverImage?: MediaAsset | null;
  isPast: boolean;
  status: PublishStatus;
  isDemo: boolean;
}

export interface GalleryItem {
  id: string;
  slug: string;
  title: string;
  albumName: string;
  category: string;
  caption?: string | null;
  eventDate?: string | null;
  mediaAssetId: string;
  mediaAsset: MediaAsset;
  displayOrder: number;
  status: PublishStatus;
  isDemo: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: RoleName;
  roleLabel: string;
  mustChangePassword: boolean;
  lastLoginAt?: string | null;
}
