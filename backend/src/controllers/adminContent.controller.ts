import { Request, Response } from 'express';
import { PublishStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { BadRequestError, NotFoundError } from '../utils/errors.js';
import { slugify } from '../utils/sanitize.js';
import { recordAuditLog } from '../services/audit.service.js';
import { deleteStoredAsset, storeUploadedFile } from '../services/storage.service.js';

function getPagination(req: Request) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const statusParam = typeof req.query.status === 'string' ? req.query.status : '';
  const status = Object.values(PublishStatus).includes(statusParam as PublishStatus)
    ? (statusParam as PublishStatus)
    : undefined;
  return { page, limit, skip, search, status };
}

async function generateUniqueSlug(
  baseText: string,
  existsFn: (candidate: string) => Promise<boolean>
): Promise<string> {
  const base = slugify(baseText) || 'item';
  let candidate = base;
  let counter = 2;
  while (await existsFn(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

// ─── WEBSITE SETTINGS ────────────────────────────────────────────────────────

export async function getAdminSettings(_req: Request, res: Response): Promise<void> {
  const settings = await prisma.websiteSettings.findUnique({ where: { key: 'primary' } });
  if (!settings) throw new NotFoundError('Website settings not initialized.');
  res.json({ success: true, data: settings });
}

export async function updateAdminSettings(req: Request, res: Response): Promise<void> {
  const existing = await prisma.websiteSettings.findUnique({ where: { key: 'primary' } });
  if (!existing) throw new NotFoundError('Website settings not initialized.');

  const updated = await prisma.websiteSettings.update({
    where: { key: 'primary' },
    data: {
      ...req.body,
      updatedById: req.currentUser?.id,
    },
  });

  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'SETTINGS_UPDATED',
    entityType: 'WebsiteSettings',
    entityId: updated.id,
    req,
  });

  res.json({ success: true, data: updated });
}

// ─── MEDIA ASSETS ────────────────────────────────────────────────────────────

export async function uploadAdminMedia(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    throw new BadRequestError('Please attach a file to upload.');
  }
  const allowedTypes = req.body.allowedTypes === 'document' ? 'document' : req.body.allowedTypes === 'both' ? 'both' : 'image';
  const altText = typeof req.body.altText === 'string' ? req.body.altText : undefined;

  const asset = await storeUploadedFile({
    file: req.file,
    isPrivate: false,
    allowedTypes,
    altText,
    uploadedById: req.currentUser?.id,
  });

  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'MEDIA_UPLOADED',
    entityType: 'MediaAsset',
    entityId: asset.id,
    details: { filename: asset.originalName, mimeType: asset.mimeType, sizeBytes: asset.sizeBytes },
    req,
  });

  res.status(201).json({ success: true, data: asset });
}

export async function listAdminMedia(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.mediaAsset.findMany({
      where: { isPrivate: false },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.mediaAsset.count({ where: { isPrivate: false } }),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total } });
}

export async function deleteAdminMedia(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) throw new NotFoundError('Media asset not found.');
  await deleteStoredAsset(id);

  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'MEDIA_DELETED',
    entityType: 'MediaAsset',
    entityId: id,
    details: { originalName: asset.originalName },
    req,
  });
  res.json({ success: true, message: 'Media asset deleted.' });
}

// ─── INNOVATION VERTICALS ────────────────────────────────────────────────────

export async function listAdminVerticals(req: Request, res: Response): Promise<void> {
  const { status, search } = getPagination(req);
  const items = await prisma.innovationVertical.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
    },
    include: { heroImage: true },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ success: true, data: items });
}

export async function createVertical(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.title, async (c) =>
    Boolean(await prisma.innovationVertical.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.innovationVertical.create({
    data: { ...req.body, slug },
    include: { heroImage: true },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'VERTICAL_CREATED',
    entityType: 'InnovationVertical',
    entityId: created.id,
    details: { title: created.title, status: created.status },
    req,
  });
  res.status(201).json({ success: true, data: created });
}

export async function updateVertical(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.innovationVertical.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Vertical not found.');

  const updated = await prisma.innovationVertical.update({
    where: { id },
    data: { ...req.body, slug: req.body.slug || existing.slug },
    include: { heroImage: true },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'VERTICAL_UPDATED',
    entityType: 'InnovationVertical',
    entityId: updated.id,
    details: { title: updated.title, status: updated.status },
    req,
  });
  res.json({ success: true, data: updated });
}

export async function reorderVerticals(req: Request, res: Response): Promise<void> {
  const { orderedIds } = req.body as { orderedIds: string[] };
  await prisma.$transaction(
    orderedIds.map((id, idx) =>
      prisma.innovationVertical.update({
        where: { id },
        data: { displayOrder: idx + 1 },
      })
    )
  );
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'VERTICALS_REORDERED',
    entityType: 'InnovationVertical',
    details: { orderedIds },
    req,
  });
  res.json({ success: true, message: 'Vertical order updated.' });
}

export async function deleteVertical(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.innovationVertical.delete({ where: { id } });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'VERTICAL_DELETED',
    entityType: 'InnovationVertical',
    entityId: id,
    req,
  });
  res.json({ success: true, message: 'Vertical deleted.' });
}

// ─── TEAM MEMBERS ────────────────────────────────────────────────────────────

export async function listAdminTeam(req: Request, res: Response): Promise<void> {
  const { page, limit, skip, search, status } = getPagination(req);
  const where = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' as const } },
            { designation: { contains: search, mode: 'insensitive' as const } },
            { department: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.teamMember.findMany({
      where,
      include: { photo: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.teamMember.count({ where }),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total } });
}

export async function createTeamMember(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.fullName, async (c) =>
    Boolean(await prisma.teamMember.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.teamMember.create({
    data: { ...req.body, email: req.body.email || null, slug },
    include: { photo: true },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'TEAM_MEMBER_CREATED',
    entityType: 'TeamMember',
    entityId: created.id,
    details: { fullName: created.fullName },
    req,
  });
  res.status(201).json({ success: true, data: created });
}

export async function updateTeamMember(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.teamMember.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Profile not found.');
  const updated = await prisma.teamMember.update({
    where: { id },
    data: { ...req.body, email: req.body.email || null, slug: req.body.slug || existing.slug },
    include: { photo: true },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'TEAM_MEMBER_UPDATED',
    entityType: 'TeamMember',
    entityId: updated.id,
    details: { fullName: updated.fullName, status: updated.status },
    req,
  });
  res.json({ success: true, data: updated });
}

export async function deleteTeamMember(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.teamMember.delete({ where: { id } });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'TEAM_MEMBER_DELETED',
    entityType: 'TeamMember',
    entityId: id,
    req,
  });
  res.json({ success: true, message: 'Profile deleted.' });
}

// ─── RESEARCH PROJECTS, PUBLICATIONS, PATENTS, STARTUPS ──────────────────────

export async function listAdminProjects(req: Request, res: Response): Promise<void> {
  const { page, limit, skip, search, status } = getPagination(req);
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { title: { contains: search, mode: 'insensitive' as const } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.researchProject.findMany({
      where,
      include: { image: true, publicDocument: true, vertical: true, leadResearcher: true },
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.researchProject.count({ where }),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total } });
}

export async function createProject(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.title, async (c) =>
    Boolean(await prisma.researchProject.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.researchProject.create({
    data: { ...req.body, slug },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'PROJECT_CREATED',
    entityType: 'ResearchProject',
    entityId: created.id,
    req,
  });
  res.status(201).json({ success: true, data: created });
}

export async function updateProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.researchProject.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Research project not found.');
  const updated = await prisma.researchProject.update({
    where: { id },
    data: { ...req.body, slug: req.body.slug || existing.slug },
  });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'PROJECT_UPDATED',
    entityType: 'ResearchProject',
    entityId: updated.id,
    req,
  });
  res.json({ success: true, data: updated });
}

export async function deleteProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.researchProject.delete({ where: { id } });
  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'PROJECT_DELETED',
    entityType: 'ResearchProject',
    entityId: id,
    req,
  });
  res.json({ success: true, message: 'Research project deleted.' });
}

export async function listAdminPublications(req: Request, res: Response): Promise<void> {
  const { page, limit, skip, search, status } = getPagination(req);
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { title: { contains: search, mode: 'insensitive' as const } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.researchPublication.findMany({ where, orderBy: { year: 'desc' }, skip, take: limit }),
    prisma.researchPublication.count({ where }),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total } });
}

export async function createPublication(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.title, async (c) =>
    Boolean(await prisma.researchPublication.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.researchPublication.create({ data: { ...req.body, slug } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PUBLICATION_CREATED', entityType: 'ResearchPublication', entityId: created.id, req });
  res.status(201).json({ success: true, data: created });
}

export async function updatePublication(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.researchPublication.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Publication not found.');
  const updated = await prisma.researchPublication.update({ where: { id }, data: { ...req.body, slug: req.body.slug || existing.slug } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PUBLICATION_UPDATED', entityType: 'ResearchPublication', entityId: updated.id, req });
  res.json({ success: true, data: updated });
}

export async function deletePublication(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.researchPublication.delete({ where: { id } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PUBLICATION_DELETED', entityType: 'ResearchPublication', entityId: id, req });
  res.json({ success: true, message: 'Publication deleted.' });
}

export async function listAdminPatents(req: Request, res: Response): Promise<void> {
  const { page, limit, skip, search, status } = getPagination(req);
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { title: { contains: search, mode: 'insensitive' as const } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.patent.findMany({ where, orderBy: { filingYear: 'desc' }, skip, take: limit }),
    prisma.patent.count({ where }),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total } });
}

export async function createPatent(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.title, async (c) =>
    Boolean(await prisma.patent.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.patent.create({ data: { ...req.body, slug } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PATENT_CREATED', entityType: 'Patent', entityId: created.id, req });
  res.status(201).json({ success: true, data: created });
}

export async function updatePatent(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.patent.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Patent not found.');
  const updated = await prisma.patent.update({ where: { id }, data: { ...req.body, slug: req.body.slug || existing.slug } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PATENT_UPDATED', entityType: 'Patent', entityId: updated.id, req });
  res.json({ success: true, data: updated });
}

export async function deletePatent(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.patent.delete({ where: { id } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PATENT_DELETED', entityType: 'Patent', entityId: id, req });
  res.json({ success: true, message: 'Patent deleted.' });
}

export async function listAdminStartups(req: Request, res: Response): Promise<void> {
  const { page, limit, skip, search, status } = getPagination(req);
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { name: { contains: search, mode: 'insensitive' as const } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.startup.findMany({ where, include: { logo: true }, orderBy: { foundedYear: 'desc' }, skip, take: limit }),
    prisma.startup.count({ where }),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total } });
}

export async function createStartup(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.name, async (c) =>
    Boolean(await prisma.startup.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.startup.create({ data: { ...req.body, slug } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'STARTUP_CREATED', entityType: 'Startup', entityId: created.id, req });
  res.status(201).json({ success: true, data: created });
}

export async function updateStartup(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.startup.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Startup not found.');
  const updated = await prisma.startup.update({ where: { id }, data: { ...req.body, slug: req.body.slug || existing.slug } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'STARTUP_UPDATED', entityType: 'Startup', entityId: updated.id, req });
  res.json({ success: true, data: updated });
}

export async function deleteStartup(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.startup.delete({ where: { id } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'STARTUP_DELETED', entityType: 'Startup', entityId: id, req });
  res.json({ success: true, message: 'Startup deleted.' });
}

// ─── TRAINING PROGRAMMES ─────────────────────────────────────────────────────

export async function listAdminProgrammes(req: Request, res: Response): Promise<void> {
  const { status, search } = getPagination(req);
  const items = await prisma.trainingProgramme.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
    },
    include: { image: true, brochure: true, _count: { select: { registrations: true } } },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ success: true, data: items });
}

export async function createProgramme(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.title, async (c) =>
    Boolean(await prisma.trainingProgramme.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.trainingProgramme.create({
    data: {
      ...req.body,
      slug,
      registrationDeadline: req.body.registrationDeadline ? new Date(req.body.registrationDeadline) : null,
    },
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PROGRAMME_CREATED', entityType: 'TrainingProgramme', entityId: created.id, req });
  res.status(201).json({ success: true, data: created });
}

export async function updateProgramme(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.trainingProgramme.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Training programme not found.');
  const updated = await prisma.trainingProgramme.update({
    where: { id },
    data: {
      ...req.body,
      slug: req.body.slug || existing.slug,
      registrationDeadline: req.body.registrationDeadline ? new Date(req.body.registrationDeadline) : null,
    },
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PROGRAMME_UPDATED', entityType: 'TrainingProgramme', entityId: updated.id, req });
  res.json({ success: true, data: updated });
}

export async function deleteProgramme(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.trainingProgramme.delete({ where: { id } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PROGRAMME_DELETED', entityType: 'TrainingProgramme', entityId: id, req });
  res.json({ success: true, message: 'Training programme deleted.' });
}

// ─── PARTNERS, NEWS, EVENTS, GALLERY ─────────────────────────────────────────

export async function listAdminPartners(req: Request, res: Response): Promise<void> {
  const { status, search } = getPagination(req);
  const items = await prisma.partner.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    },
    include: { logo: true },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ success: true, data: items });
}

export async function createPartner(req: Request, res: Response): Promise<void> {
  const created = await prisma.partner.create({ data: req.body, include: { logo: true } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PARTNER_CREATED', entityType: 'Partner', entityId: created.id, req });
  res.status(201).json({ success: true, data: created });
}

export async function updatePartner(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const updated = await prisma.partner.update({ where: { id }, data: req.body, include: { logo: true } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PARTNER_UPDATED', entityType: 'Partner', entityId: updated.id, req });
  res.json({ success: true, data: updated });
}

export async function deletePartner(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.partner.delete({ where: { id } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'PARTNER_DELETED', entityType: 'Partner', entityId: id, req });
  res.json({ success: true, message: 'Partner deleted.' });
}

export async function listAdminNews(req: Request, res: Response): Promise<void> {
  const { page, limit, skip, search, status } = getPagination(req);
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { title: { contains: search, mode: 'insensitive' as const } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.news.findMany({ where, include: { coverImage: true }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.news.count({ where }),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total } });
}

export async function createNews(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.title, async (c) =>
    Boolean(await prisma.news.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.news.create({
    data: {
      ...req.body,
      slug,
      publishedAt: req.body.publishedAt ? new Date(req.body.publishedAt) : req.body.status === 'PUBLISHED' ? new Date() : null,
    },
    include: { coverImage: true },
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'NEWS_CREATED', entityType: 'News', entityId: created.id, req });
  res.status(201).json({ success: true, data: created });
}

export async function updateNews(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.news.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('News article not found.');
  const updated = await prisma.news.update({
    where: { id },
    data: {
      ...req.body,
      slug: req.body.slug || existing.slug,
      publishedAt: req.body.publishedAt
        ? new Date(req.body.publishedAt)
        : req.body.status === 'PUBLISHED' && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
    },
    include: { coverImage: true },
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'NEWS_UPDATED', entityType: 'News', entityId: updated.id, req });
  res.json({ success: true, data: updated });
}

export async function deleteNews(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.news.delete({ where: { id } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'NEWS_DELETED', entityType: 'News', entityId: id, req });
  res.json({ success: true, message: 'News item deleted.' });
}

export async function listAdminEvents(req: Request, res: Response): Promise<void> {
  const { page, limit, skip, search, status } = getPagination(req);
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { title: { contains: search, mode: 'insensitive' as const } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.event.findMany({ where, include: { coverImage: true }, orderBy: { startDate: 'desc' }, skip, take: limit }),
    prisma.event.count({ where }),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total } });
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.title, async (c) =>
    Boolean(await prisma.event.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.event.create({
    data: {
      ...req.body,
      slug,
      startDate: new Date(req.body.startDate),
      endDate: req.body.endDate ? new Date(req.body.endDate) : null,
    },
    include: { coverImage: true },
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'EVENT_CREATED', entityType: 'Event', entityId: created.id, req });
  res.status(201).json({ success: true, data: created });
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Event not found.');
  const updated = await prisma.event.update({
    where: { id },
    data: {
      ...req.body,
      slug: req.body.slug || existing.slug,
      startDate: new Date(req.body.startDate),
      endDate: req.body.endDate ? new Date(req.body.endDate) : null,
    },
    include: { coverImage: true },
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'EVENT_UPDATED', entityType: 'Event', entityId: updated.id, req });
  res.json({ success: true, data: updated });
}

export async function deleteEvent(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.event.delete({ where: { id } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'EVENT_DELETED', entityType: 'Event', entityId: id, req });
  res.json({ success: true, message: 'Event deleted.' });
}

export async function listAdminGallery(req: Request, res: Response): Promise<void> {
  const { status, search } = getPagination(req);
  const items = await prisma.gallery.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
    },
    include: { mediaAsset: true },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
  });
  res.json({ success: true, data: items });
}

export async function createGalleryItem(req: Request, res: Response): Promise<void> {
  const slug = await generateUniqueSlug(req.body.slug || req.body.title, async (c) =>
    Boolean(await prisma.gallery.findUnique({ where: { slug: c } }))
  );
  const created = await prisma.gallery.create({
    data: {
      ...req.body,
      slug,
      eventDate: req.body.eventDate ? new Date(req.body.eventDate) : null,
    },
    include: { mediaAsset: true },
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'GALLERY_CREATED', entityType: 'Gallery', entityId: created.id, req });
  res.status(201).json({ success: true, data: created });
}

export async function updateGalleryItem(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.gallery.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Gallery item not found.');
  const updated = await prisma.gallery.update({
    where: { id },
    data: {
      ...req.body,
      slug: req.body.slug || existing.slug,
      eventDate: req.body.eventDate ? new Date(req.body.eventDate) : null,
    },
    include: { mediaAsset: true },
  });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'GALLERY_UPDATED', entityType: 'Gallery', entityId: updated.id, req });
  res.json({ success: true, data: updated });
}

export async function deleteGalleryItem(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await prisma.gallery.delete({ where: { id } });
  await recordAuditLog({ userId: req.currentUser?.id, action: 'GALLERY_DELETED', entityType: 'Gallery', entityId: id, req });
  res.json({ success: true, message: 'Gallery item deleted.' });
}

export async function purgeDemoRecords(req: Request, res: Response): Promise<void> {
  const results = await prisma.$transaction([
    prisma.gallery.deleteMany({ where: { isDemo: true } }),
    prisma.event.deleteMany({ where: { isDemo: true } }),
    prisma.news.deleteMany({ where: { isDemo: true } }),
    prisma.partner.deleteMany({ where: { isDemo: true } }),
    prisma.startup.deleteMany({ where: { isDemo: true } }),
    prisma.patent.deleteMany({ where: { isDemo: true } }),
    prisma.researchPublication.deleteMany({ where: { isDemo: true } }),
    prisma.researchProject.deleteMany({ where: { isDemo: true } }),
    prisma.teamMember.deleteMany({ where: { isDemo: true } }),
  ]);

  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'DEMO_DATA_PURGED',
    entityType: 'System',
    details: { deletedCounts: results.map((r) => r.count) },
    req,
  });

  res.json({
    success: true,
    message: 'All unverified demonstration records have been removed.',
    data: { removedTotal: results.reduce((acc, r) => acc + r.count, 0) },
  });
}
