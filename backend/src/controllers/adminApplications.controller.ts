import { Request, Response } from 'express';
import { ApplicationStatus, EnquiryStatus, PublishStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { NotFoundError } from '../utils/errors.js';
import { buildCsv } from '../utils/sanitize.js';
import { recordAuditLog } from '../services/audit.service.js';
import { emailService } from '../services/email.service.js';

export async function getDashboardStats(_req: Request, res: Response): Promise<void> {
  const [
    trainingCount,
    incubationCount,
    collaborationCount,
    contactCount,
    pendingTraining,
    pendingIncubation,
    pendingCollab,
    pendingContacts,
    publishedProjects,
    publishedPatents,
    publishedPublications,
    publishedStartups,
    upcomingEvents,
    recentAuditLogs,
    trainingByStatus,
    incubationByStatus,
    recentTraining,
    recentIncubation,
    recentCollabs,
    recentContacts,
  ] = await Promise.all([
    prisma.trainingRegistration.count(),
    prisma.incubationApplication.count(),
    prisma.collaborationEnquiry.count(),
    prisma.contactEnquiry.count(),
    prisma.trainingRegistration.count({ where: { status: { in: [ApplicationStatus.SUBMITTED, ApplicationStatus.UNDER_REVIEW] } } }),
    prisma.incubationApplication.count({ where: { status: { in: [ApplicationStatus.SUBMITTED, ApplicationStatus.UNDER_REVIEW] } } }),
    prisma.collaborationEnquiry.count({ where: { status: { in: [EnquiryStatus.NEW, EnquiryStatus.IN_PROGRESS] } } }),
    prisma.contactEnquiry.count({ where: { status: { in: [EnquiryStatus.NEW, EnquiryStatus.IN_PROGRESS] } } }),
    prisma.researchProject.count({ where: { status: PublishStatus.PUBLISHED } }),
    prisma.patent.count({ where: { status: PublishStatus.PUBLISHED } }),
    prisma.researchPublication.count({ where: { status: PublishStatus.PUBLISHED } }),
    prisma.startup.count({ where: { status: PublishStatus.PUBLISHED } }),
    prisma.event.count({ where: { status: PublishStatus.PUBLISHED, isPast: false } }),
    prisma.auditLog.findMany({
      include: { user: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 12,
    }),
    prisma.trainingRegistration.groupBy({ by: ['status'], _count: true }),
    prisma.incubationApplication.groupBy({ by: ['status'], _count: true }),
    prisma.trainingRegistration.findMany({
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.incubationApplication.findMany({
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.collaborationEnquiry.findMany({
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.contactEnquiry.findMany({
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
  ]);

  // Build last 6 months chart series from live database timestamps
  const monthBuckets = new Map<string, { month: string; training: number; incubation: number; partnership: number; contact: number }>();
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    monthBuckets.set(key, { month: label, training: 0, incubation: 0, partnership: 0, contact: 0 });
  }

  const bucketAdd = (items: { createdAt: Date }[], field: 'training' | 'incubation' | 'partnership' | 'contact') => {
    for (const item of items) {
      const key = `${item.createdAt.getFullYear()}-${String(item.createdAt.getMonth() + 1).padStart(2, '0')}`;
      const bucket = monthBuckets.get(key);
      if (bucket) bucket[field] += 1;
    }
  };
  bucketAdd(recentTraining, 'training');
  bucketAdd(recentIncubation, 'incubation');
  bucketAdd(recentCollabs, 'partnership');
  bucketAdd(recentContacts, 'contact');

  res.json({
    success: true,
    data: {
      summary: {
        totalEnquiries: collaborationCount + contactCount,
        trainingRegistrations: trainingCount,
        incubationApplications: incubationCount,
        partnershipRequests: collaborationCount,
        contactEnquiries: contactCount,
        publishedResearchProjects: publishedProjects + publishedPatents + publishedPublications + publishedStartups,
        upcomingEvents,
        pendingApplications: pendingTraining + pendingIncubation + pendingCollab + pendingContacts,
      },
      monthlyActivity: Array.from(monthBuckets.values()),
      pipelineBreakdown: [
        { category: 'Training', total: trainingCount, pending: pendingTraining },
        { category: 'Incubation', total: incubationCount, pending: pendingIncubation },
        { category: 'Partnerships', total: collaborationCount, pending: pendingCollab },
        { category: 'Contact', total: contactCount, pending: pendingContacts },
      ],
      statusDistributions: {
        training: trainingByStatus,
        incubation: incubationByStatus,
      },
      recentActivity: recentAuditLogs,
      emailStatus: emailService.getStatus(),
    },
  });
}

// ─── TRAINING REGISTRATIONS ──────────────────────────────────────────────────

export async function listTrainingRegistrations(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' && req.query.status !== 'ALL' ? (req.query.status as ApplicationStatus) : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const items = await prisma.trainingRegistration.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { applicantName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { referenceNumber: { contains: search, mode: 'insensitive' } },
              { organization: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      programme: { select: { id: true, title: true, category: true } },
      reviewedBy: { select: { fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, data: items });
}

export async function updateTrainingRegistration(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status, internalNotes } = req.body;
  const updated = await prisma.trainingRegistration.update({
    where: { id },
    data: { status, internalNotes, reviewedById: req.currentUser?.id },
    include: { programme: { select: { title: true } } },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'TRAINING_APPLICATION_REVIEWED',
    entityType: 'TrainingRegistration',
    entityId: id,
    details: { referenceNumber: updated.referenceNumber, status },
    req,
  });
  res.json({ success: true, data: updated });
}

export async function respondTrainingRegistration(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const item = await prisma.trainingRegistration.findUnique({ where: { id } });
  if (!item) throw new NotFoundError('Registration not found.');

  const result = await emailService.sendCustomResponse({
    to: item.email,
    recipientName: item.applicantName,
    subject: req.body.subject,
    message: req.body.message,
    referenceNumber: item.referenceNumber,
  });

  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'TRAINING_EMAIL_SENT',
    entityType: 'TrainingRegistration',
    entityId: id,
    details: { to: item.email, mode: result.mode },
    req,
  });

  res.json({ success: true, data: result, message: 'Response email processed.' });
}

export async function exportTrainingRegistrationsCsv(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' && req.query.status !== 'ALL' ? (req.query.status as ApplicationStatus) : undefined;
  const items = await prisma.trainingRegistration.findMany({
    where: status ? { status } : undefined,
    include: { programme: { select: { title: true } } },
    orderBy: { createdAt: 'desc' },
  });

  const csv = buildCsv(
    ['Reference', 'Applicant Name', 'Email', 'Phone', 'Organisation', 'Qualification', 'Programme', 'Status', 'Submitted At'],
    items.map((r) => [
      r.referenceNumber,
      r.applicantName,
      r.email,
      r.phone,
      r.organization,
      r.qualification,
      r.programme.title,
      r.status,
      r.createdAt.toISOString(),
    ])
  );

  await recordAuditLog({ userId: req.currentUser?.id, action: 'TRAINING_CSV_EXPORTED', entityType: 'TrainingRegistration', req });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="crpf-training-registrations.csv"');
  res.send(csv);
}

// ─── INCUBATION APPLICATIONS ─────────────────────────────────────────────────

export async function listIncubationApplications(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' && req.query.status !== 'ALL' ? (req.query.status as ApplicationStatus) : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const items = await prisma.incubationApplication.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { founderName: { contains: search, mode: 'insensitive' } },
              { startupName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { referenceNumber: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      pitchDeckAsset: { select: { id: true, filename: true, originalName: true, url: true, sizeBytes: true } },
      reviewedBy: { select: { fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, data: items });
}

export async function updateIncubationApplication(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status, internalNotes } = req.body;
  const updated = await prisma.incubationApplication.update({
    where: { id },
    data: { status, internalNotes, reviewedById: req.currentUser?.id },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'INCUBATION_APPLICATION_REVIEWED',
    entityType: 'IncubationApplication',
    entityId: id,
    details: { referenceNumber: updated.referenceNumber, status },
    req,
  });
  res.json({ success: true, data: updated });
}

export async function respondIncubationApplication(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const item = await prisma.incubationApplication.findUnique({ where: { id } });
  if (!item) throw new NotFoundError('Incubation application not found.');

  const result = await emailService.sendCustomResponse({
    to: item.email,
    recipientName: item.founderName,
    subject: req.body.subject,
    message: req.body.message,
    referenceNumber: item.referenceNumber,
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'INCUBATION_EMAIL_SENT', entityType: 'IncubationApplication', entityId: id, req });
  res.json({ success: true, data: result, message: 'Response email processed.' });
}

export async function exportIncubationCsv(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' && req.query.status !== 'ALL' ? (req.query.status as ApplicationStatus) : undefined;
  const items = await prisma.incubationApplication.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
  });

  const csv = buildCsv(
    ['Reference', 'Startup Name', 'Founder', 'Email', 'Phone', 'Domain', 'Stage', 'Support Required', 'Status', 'Submitted At'],
    items.map((a) => [
      a.referenceNumber,
      a.startupName,
      a.founderName,
      a.email,
      a.phone,
      a.domain,
      a.stage,
      Array.isArray(a.supportRequiredJson) ? (a.supportRequiredJson as string[]).join('; ') : '',
      a.status,
      a.createdAt.toISOString(),
    ])
  );
  await recordAuditLog({ userId: req.currentUser?.id, action: 'INCUBATION_CSV_EXPORTED', entityType: 'IncubationApplication', req });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="crpf-incubation-applications.csv"');
  res.send(csv);
}

// ─── COLLABORATION ENQUIRIES ─────────────────────────────────────────────────

export async function listCollaborationEnquiries(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' && req.query.status !== 'ALL' ? (req.query.status as EnquiryStatus) : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const items = await prisma.collaborationEnquiry.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { organizationName: { contains: search, mode: 'insensitive' } },
              { contactPerson: { contains: search, mode: 'insensitive' } },
              { businessEmail: { contains: search, mode: 'insensitive' } },
              { referenceNumber: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      supportingDoc: { select: { id: true, filename: true, originalName: true, url: true } },
      reviewedBy: { select: { fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: items });
}

export async function updateCollaborationEnquiry(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status, internalNotes } = req.body;
  const updated = await prisma.collaborationEnquiry.update({
    where: { id },
    data: { status, internalNotes, reviewedById: req.currentUser?.id },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'COLLABORATION_ENQUIRY_REVIEWED',
    entityType: 'CollaborationEnquiry',
    entityId: id,
    details: { referenceNumber: updated.referenceNumber, status },
    req,
  });
  res.json({ success: true, data: updated });
}

export async function respondCollaborationEnquiry(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const item = await prisma.collaborationEnquiry.findUnique({ where: { id } });
  if (!item) throw new NotFoundError('Collaboration enquiry not found.');

  const result = await emailService.sendCustomResponse({
    to: item.businessEmail,
    recipientName: item.contactPerson,
    subject: req.body.subject,
    message: req.body.message,
    referenceNumber: item.referenceNumber,
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'COLLABORATION_EMAIL_SENT', entityType: 'CollaborationEnquiry', entityId: id, req });
  res.json({ success: true, data: result, message: 'Response email processed.' });
}

export async function exportCollaborationCsv(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' && req.query.status !== 'ALL' ? (req.query.status as EnquiryStatus) : undefined;
  const items = await prisma.collaborationEnquiry.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
  });

  const csv = buildCsv(
    ['Reference', 'Organisation', 'Contact Person', 'Email', 'Phone', 'Type', 'Area', 'Status', 'Submitted At'],
    items.map((c) => [
      c.referenceNumber,
      c.organizationName,
      c.contactPerson,
      c.businessEmail,
      c.phone,
      c.organizationType,
      c.areaOfCollaboration,
      c.status,
      c.createdAt.toISOString(),
    ])
  );
  await recordAuditLog({ userId: req.currentUser?.id, action: 'COLLABORATION_CSV_EXPORTED', entityType: 'CollaborationEnquiry', req });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="crpf-collaboration-enquiries.csv"');
  res.send(csv);
}

// ─── CONTACT ENQUIRIES ───────────────────────────────────────────────────────

export async function listContactEnquiries(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' && req.query.status !== 'ALL' ? (req.query.status as EnquiryStatus) : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const items = await prisma.contactEnquiry.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { subject: { contains: search, mode: 'insensitive' } },
              { referenceNumber: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: { reviewedBy: { select: { fullName: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: items });
}

export async function updateContactEnquiry(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status, internalNotes } = req.body;
  const updated = await prisma.contactEnquiry.update({
    where: { id },
    data: { status, internalNotes, reviewedById: req.currentUser?.id },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'CONTACT_ENQUIRY_REVIEWED',
    entityType: 'ContactEnquiry',
    entityId: id,
    details: { referenceNumber: updated.referenceNumber, status },
    req,
  });
  res.json({ success: true, data: updated });
}

export async function respondContactEnquiry(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const item = await prisma.contactEnquiry.findUnique({ where: { id } });
  if (!item) throw new NotFoundError('Contact enquiry not found.');

  const result = await emailService.sendCustomResponse({
    to: item.email,
    recipientName: item.name,
    subject: req.body.subject,
    message: req.body.message,
    referenceNumber: item.referenceNumber,
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'CONTACT_EMAIL_SENT', entityType: 'ContactEnquiry', entityId: id, req });
  res.json({ success: true, data: result, message: 'Response email processed.' });
}

export async function exportContactCsv(req: Request, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' && req.query.status !== 'ALL' ? (req.query.status as EnquiryStatus) : undefined;
  const items = await prisma.contactEnquiry.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
  });

  const csv = buildCsv(
    ['Reference', 'Name', 'Email', 'Phone', 'Department', 'Subject', 'Status', 'Submitted At'],
    items.map((c) => [
      c.referenceNumber,
      c.name,
      c.email,
      c.phone || '',
      c.department || '',
      c.subject,
      c.status,
      c.createdAt.toISOString(),
    ])
  );
  await recordAuditLog({ userId: req.currentUser?.id, action: 'CONTACT_CSV_EXPORTED', entityType: 'ContactEnquiry', req });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="crpf-contact-enquiries.csv"');
  res.send(csv);
}

// ─── AUDIT LOGS ──────────────────────────────────────────────────────────────

export async function listAuditLogs(req: Request, res: Response): Promise<void> {
  const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { fullName: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
  res.json({ success: true, data: logs });
}
