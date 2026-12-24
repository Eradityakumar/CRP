import { z } from 'zod';

const phoneRegex = /^[+]?[0-9\s\-().]{7,20}$/;

export const trainingRegistrationSchema = z.object({
  programmeId: z.string().min(1, 'Please select a training programme'),
  applicantName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().regex(phoneRegex, 'Please enter a valid phone number'),
  organization: z.string().trim().min(2, 'Institution or organisation is required').max(180),
  qualification: z.string().trim().min(2, 'Qualification is required').max(120),
  notes: z.string().trim().max(1000).optional().default(''),
  websiteUrl: z.string().optional().default(''),
});

export const incubationApplicationSchema = z.object({
  founderName: z.string().trim().min(2, 'Founder name is required').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().regex(phoneRegex, 'Please enter a valid phone number'),
  startupName: z.string().trim().min(2, 'Startup or venture name is required').max(150),
  domain: z.string().trim().min(2, 'Domain is required').max(120),
  businessIdea: z.string().trim().min(20, 'Please describe your business idea (at least 20 characters)').max(4000),
  stage: z.enum(['Idea / Concept', 'Prototype / MVP', 'Early Traction', 'Revenue / Scaling']),
  supportRequired: z.union([z.array(z.string().trim().max(100)), z.string()]).transform((val) => {
    if (Array.isArray(val)) return val;
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [val];
    } catch {
      return val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }),
  websiteUrl: z.string().optional().default(''),
});

export const collaborationEnquirySchema = z.object({
  organizationName: z.string().trim().min(2, 'Organisation name is required').max(180),
  contactPerson: z.string().trim().min(2, 'Contact person name is required').max(120),
  businessEmail: z.string().trim().email('Please enter a valid business email').max(160),
  phone: z.string().trim().regex(phoneRegex, 'Please enter a valid phone number'),
  organizationType: z.enum([
    'Industry / Enterprise',
    'MSME / Startup',
    'Academic Institution',
    'Government / Public Sector',
    'NGO / CSR Foundation',
    'Research Organisation',
  ]),
  areaOfCollaboration: z.string().trim().min(2, 'Area of collaboration is required').max(160),
  requirements: z.string().trim().min(15, 'Please describe your project requirements (at least 15 characters)').max(4000),
  websiteUrl: z.string().optional().default(''),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().max(20).optional().default(''),
  subject: z.string().trim().min(3, 'Subject is required').max(180),
  department: z.string().trim().max(120).optional().default('General Enquiry'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
  websiteUrl: z.string().optional().default(''),
});
