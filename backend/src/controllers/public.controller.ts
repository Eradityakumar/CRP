import { Request, Response } from 'express';
import { PublishStatus, ResearchCategory, TeamCategory } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { BadRequestError, NotFoundError } from '../utils/errors.js';
import { generateReferenceNumber, stripDangerousHtml } from '../utils/sanitize.js';
import { emailService } from '../services/email.service.js';
import { storeUploadedFile } from '../services/storage.service.js';

const publicMediaSelect = {
  id: true,
  url: true,
  altText: true,
  mimeType: true,
  originalName: true,
} as const;

export async function getPublicSettings(_req: Request, res: Response): Promise<void> {
  const settings = await prisma.websiteSettings.findUnique({
    where: { key: 'primary' },
    select: {
      siteName: true,
      shortName: true,
      tagline: true,
      heroHeadline: true,
      heroSubheadline: true,
      heroAffiliationBadge: true,
      heroVerificationNote: true,
      aboutIntro: true,
      aboutVision: true,
      aboutMission: true,
      aboutObjectivesJson: true,
      aboutCitAssociation: true,
      aboutRoadmapJson: true,
      aboutGovernanceJson: true,
      impactStatsJson: true,
      incubationSupportJson: true,
      contactAddress: true,
      contactEmail: true,
      industryEmail: true,
      incubateEmail: true,
      directorEmail: true,
      contactPhone: true,
      departmentContactsJson: true,
      googleMapsEmbedUrl: true,
      businessHours: true,
      footerText: true,
      seoTitle: true,
      seoDescription: true,
      seoOgImage: true,
      updatedAt: true,
    },
  });

  if (!settings) {
    throw new NotFoundError('Website settings have not been initialized.');
  }

  res.json({ success: true, data: settings });
}

export async function getHomeBundle(_req: Request, res: Response): Promise<void> {
  const [settings, verticals, featuredPeople, projects, patents, publications, startups, programmes, news, events, partners] =
    await Promise.all([
      prisma.websiteSettings.findUnique({ where: { key: 'primary' } }),
      prisma.innovationVertical.findMany({
        where: { status: PublishStatus.PUBLISHED },
        include: { heroImage: { select: publicMediaSelect } },
        orderBy: { displayOrder: 'asc' },
      }),
      prisma.teamMember.findMany({
        where: { status: PublishStatus.PUBLISHED },
        include: { photo: { select: publicMediaSelect } },
        orderBy: { displayOrder: 'asc' },
        take: 4,
      }),
      prisma.researchProject.findMany({
        where: { status: PublishStatus.PUBLISHED },
        select: {
          id: true,
          slug: true,
          title: true,
          summary: true,
          category: true,
          year: true,
          projectStatus: true,
          researchersText: true,
          clientName: true,
          deploymentLocation: true,
          isDemo: true,
          image: { select: publicMediaSelect },
        },
        orderBy: { year: 'desc' },
        take: 2,
      }),
      prisma.patent.findMany({
        where: { status: PublishStatus.PUBLISHED },
        select: {
          id: true,
          slug: true,
          title: true,
          summary: true,
          inventorsText: true,
          patentStatus: true,
          filingYear: true,
          domain: true,
          isDemo: true,
        },
        orderBy: { filingYear: 'desc' },
        take: 1,
      }),
      prisma.researchPublication.findMany({
        where: { status: PublishStatus.PUBLISHED },
        select: {
          id: true,
          slug: true,
          title: true,
          abstract: true,
          authorsText: true,
          journalOrConference: true,
          year: true,
          impactFactor: true,
          isDemo: true,
        },
        orderBy: { year: 'desc' },
        take: 1,
      }),
      prisma.startup.findMany({
        where: { status: PublishStatus.PUBLISHED },
        select: {
          id: true,
          slug: true,
          name: true,
          tagline: true,
          domain: true,
          stage: true,
          foundedYear: true,
          foundersText: true,
          isDemo: true,
          logo: { select: publicMediaSelect },
        },
        orderBy: { foundedYear: 'desc' },
        take: 2,
      }),
      prisma.trainingProgramme.findMany({
        where: { status: PublishStatus.PUBLISHED },
        select: {
          id: true,
          slug: true,
          title: true,
          category: true,
          overview: true,
          duration: true,
          deliveryMode: true,
          enrollmentApproved: true,
          scheduleApproved: true,
          registrationDeadline: true,
          scheduleText: true,
          isDemo: true,
        },
        orderBy: { displayOrder: 'asc' },
        take: 6,
      }),
      prisma.news.findMany({
        where: { status: PublishStatus.PUBLISHED },
        include: { coverImage: { select: publicMediaSelect } },
        orderBy: { publishedAt: 'desc' },
        take: 3,
      }),
      prisma.event.findMany({
        where: { status: PublishStatus.PUBLISHED, isPast: false },
        include: { coverImage: { select: publicMediaSelect } },
        orderBy: { startDate: 'asc' },
        take: 3,
      }),
      prisma.partner.findMany({
        where: { status: PublishStatus.PUBLISHED },
        include: { logo: { select: publicMediaSelect } },
        orderBy: { displayOrder: 'asc' },
      }),
    ]);

  res.json({
    success: true,
    data: {
      settings,
      verticals,
      featuredPeople,
      highlights: { projects, patents, publications, startups },
      programmes,
      news,
      events,
      partners,
    },
  });
}

export async function listVerticals(_req: Request, res: Response): Promise<void> {
  const verticals = await prisma.innovationVertical.findMany({
    where: { status: PublishStatus.PUBLISHED },
    include: { heroImage: { select: publicMediaSelect } },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ success: true, data: verticals });
}

export async function getVerticalBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug);
  const vertical = await prisma.innovationVertical.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    include: {
      heroImage: { select: publicMediaSelect },
      researchProjects: {
        where: { status: PublishStatus.PUBLISHED },
        select: {
          id: true,
          slug: true,
          title: true,
          summary: true,
          category: true,
          year: true,
          projectStatus: true,
          researchersText: true,
          isDemo: true,
          image: { select: publicMediaSelect },
        },
        orderBy: { year: 'desc' },
      },
    },
  });

  if (!vertical) throw new NotFoundError('Innovation vertical not found.');

  const experts = await prisma.teamMember.findMany({
    where: { status: PublishStatus.PUBLISHED },
    include: { photo: { select: publicMediaSelect } },
    orderBy: { displayOrder: 'asc' },
    take: 4,
  });

  res.json({ success: true, data: { ...vertical, relatedExperts: experts } });
}

export async function listTeamMembers(req: Request, res: Response): Promise<void> {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const department = typeof req.query.department === 'string' ? req.query.department.trim() : undefined;
  const expertise = typeof req.query.expertise === 'string' ? req.query.expertise.trim() : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;

  const where: Record<string, unknown> = { status: PublishStatus.PUBLISHED };
  if (category && Object.values(TeamCategory).includes(category as TeamCategory)) {
    where.category = category;
  }
  if (department && department !== 'ALL') {
    where.department = { contains: department, mode: 'insensitive' };
  }
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { designation: { contains: search, mode: 'insensitive' } },
      { department: { contains: search, mode: 'insensitive' } },
      { bio: { contains: search, mode: 'insensitive' } },
    ];
  }

  let members = await prisma.teamMember.findMany({
    where,
    include: { photo: { select: publicMediaSelect } },
    orderBy: { displayOrder: 'asc' },
  });

  if (expertise && expertise !== 'ALL') {
    const expLower = expertise.toLowerCase();
    members = members.filter((m) => {
      const list = Array.isArray(m.expertiseJson) ? (m.expertiseJson as string[]) : [];
      return list.some((item) => item.toLowerCase().includes(expLower));
    });
  }

  res.json({ success: true, data: members });
}

export async function getTeamMemberBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug);
  const member = await prisma.teamMember.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    include: {
      photo: { select: publicMediaSelect },
      ledProjects: {
        where: { status: PublishStatus.PUBLISHED },
        select: {
          id: true,
          slug: true,
          title: true,
          summary: true,
          category: true,
          year: true,
          projectStatus: true,
          isDemo: true,
        },
      },
    },
  });

  if (!member) throw new NotFoundError('Profile not found.');
  res.json({ success: true, data: member });
}

export async function listResearchPortfolio(req: Request, res: Response): Promise<void> {
  const type = typeof req.query.type === 'string' ? req.query.type : 'ALL';
  const yearParam = typeof req.query.year === 'string' ? Number(req.query.year) : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

  const [projects, patents, publications, startups] = await Promise.all([
    prisma.researchProject.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(yearParam ? { year: yearParam } : {}),
      },
      select: {
        id: true,
        slug: true,
        title: true,
        summary: true,
        description: true,
        category: true,
        year: true,
        projectStatus: true,
        researchersText: true,
        fundingAgency: true,
        clientName: true,
        deploymentLocation: true,
        externalUrl: true,
        isDemo: true,
        image: { select: publicMediaSelect },
        publicDocument: { select: publicMediaSelect },
        vertical: { select: { id: true, slug: true, title: true } },
      },
      orderBy: { year: 'desc' },
    }),
    prisma.patent.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(yearParam ? { filingYear: yearParam } : {}),
      },
      select: {
        id: true,
        slug: true,
        title: true,
        summary: true,
        inventorsText: true,
        applicationNumber: true,
        patentStatus: true,
        filingYear: true,
        domain: true,
        externalUrl: true,
        isDemo: true,
        publicDocument: { select: publicMediaSelect },
      },
      orderBy: { filingYear: 'desc' },
    }),
    prisma.researchPublication.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(yearParam ? { year: yearParam } : {}),
      },
      select: {
        id: true,
        slug: true,
        title: true,
        abstract: true,
        authorsText: true,
        journalOrConference: true,
        year: true,
        doiOrUrl: true,
        impactFactor: true,
        citationsCount: true,
        isDemo: true,
        publicDocument: { select: publicMediaSelect },
      },
      orderBy: { year: 'desc' },
    }),
    prisma.startup.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(yearParam ? { foundedYear: yearParam } : {}),
      },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        description: true,
        foundersText: true,
        domain: true,
        stage: true,
        foundedYear: true,
        fundingSummary: true,
        websiteUrl: true,
        supportProvidedJson: true,
        isDemo: true,
        logo: { select: publicMediaSelect },
      },
      orderBy: { foundedYear: 'desc' },
    }),
  ]);

  const items = [
    ...patents.map((p) => ({
      id: p.id,
      slug: p.slug,
      recordType: 'PATENT' as const,
      categoryLabel: 'Patents',
      title: p.title,
      summary: p.summary,
      year: p.filingYear,
      statusBadge: p.patentStatus,
      contributors: p.inventorsText,
      domainOrVenue: p.domain,
      externalUrl: p.externalUrl,
      documentUrl: p.publicDocument?.url || null,
      imageUrl: null,
      isDemo: p.isDemo,
      meta: { applicationNumber: p.applicationNumber },
    })),
    ...projects.map((pr) => ({
      id: pr.id,
      slug: pr.slug,
      recordType: pr.category,
      categoryLabel:
        pr.category === ResearchCategory.PRODUCT_SOLUTION
          ? 'Products & Deployed Solutions'
          : pr.category === ResearchCategory.TECHNOLOGY_TRANSFER
            ? 'Technology Transfer'
            : 'Sponsored Research',
      title: pr.title,
      summary: pr.summary,
      year: pr.year,
      statusBadge: pr.projectStatus,
      contributors: pr.researchersText,
      domainOrVenue: pr.clientName || pr.fundingAgency || pr.vertical?.title || 'Applied Research',
      externalUrl: pr.externalUrl,
      documentUrl: pr.publicDocument?.url || null,
      imageUrl: pr.image?.url || null,
      isDemo: pr.isDemo,
      meta: { deploymentLocation: pr.deploymentLocation },
    })),
    ...publications.map((pub) => ({
      id: pub.id,
      slug: pub.slug,
      recordType: 'PUBLICATION' as const,
      categoryLabel: 'Research Publications',
      title: pub.title,
      summary: pub.abstract,
      year: pub.year,
      statusBadge: pub.impactFactor ? `IF ${pub.impactFactor}` : 'Published',
      contributors: pub.authorsText,
      domainOrVenue: pub.journalOrConference,
      externalUrl: pub.doiOrUrl,
      documentUrl: pub.publicDocument?.url || null,
      imageUrl: null,
      isDemo: pub.isDemo,
      meta: { citationsCount: pub.citationsCount },
    })),
    ...startups.map((st) => ({
      id: st.id,
      slug: st.slug,
      recordType: 'STARTUP' as const,
      categoryLabel: 'Incubated Startups',
      title: st.name,
      summary: st.tagline,
      year: st.foundedYear,
      statusBadge: st.stage,
      contributors: st.foundersText,
      domainOrVenue: st.domain,
      externalUrl: st.websiteUrl,
      documentUrl: null,
      imageUrl: st.logo?.url || null,
      isDemo: st.isDemo,
      meta: { fundingSummary: st.fundingSummary },
    })),
  ].filter((item) => {
    const matchesType = type === 'ALL' || item.recordType === type;
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search) ||
      item.summary.toLowerCase().includes(search) ||
      item.contributors.toLowerCase().includes(search) ||
      item.domainOrVenue.toLowerCase().includes(search);
    return matchesType && matchesSearch;
  });

  res.json({ success: true, data: items });
}

export async function getResearchDetail(req: Request, res: Response): Promise<void> {
  const type = String(req.params.type).toUpperCase();
  const slug = String(req.params.slug);

  if (type === 'PATENT') {
    const patent = await prisma.patent.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        title: true,
        summary: true,
        inventorsText: true,
        applicationNumber: true,
        patentStatus: true,
        filingYear: true,
        domain: true,
        externalUrl: true,
        isDemo: true,
        publicDocument: { select: publicMediaSelect },
      },
    });
    if (!patent) throw new NotFoundError('Patent record not found.');
    res.json({ success: true, data: { recordType: 'PATENT', ...patent } });
    return;
  }

  if (type === 'PUBLICATION') {
    const pub = await prisma.researchPublication.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        title: true,
        abstract: true,
        authorsText: true,
        journalOrConference: true,
        year: true,
        doiOrUrl: true,
        impactFactor: true,
        citationsCount: true,
        isDemo: true,
        publicDocument: { select: publicMediaSelect },
      },
    });
    if (!pub) throw new NotFoundError('Publication not found.');
    res.json({ success: true, data: { recordType: 'PUBLICATION', ...pub } });
    return;
  }

  if (type === 'STARTUP') {
    const startup = await prisma.startup.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        description: true,
        foundersText: true,
        domain: true,
        stage: true,
        foundedYear: true,
        fundingSummary: true,
        websiteUrl: true,
        supportProvidedJson: true,
        isDemo: true,
        logo: { select: publicMediaSelect },
      },
    });
    if (!startup) throw new NotFoundError('Startup record not found.');
    res.json({ success: true, data: { recordType: 'STARTUP', ...startup } });
    return;
  }

  const project = await prisma.researchProject.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    select: {
      id: true,
      slug: true,
      title: true,
      summary: true,
      description: true,
      category: true,
      year: true,
      projectStatus: true,
      researchersText: true,
      fundingAgency: true,
      clientName: true,
      deploymentLocation: true,
      externalUrl: true,
      isDemo: true,
      image: { select: publicMediaSelect },
      publicDocument: { select: publicMediaSelect },
      vertical: { select: { id: true, slug: true, title: true } },
      leadResearcher: { select: { id: true, slug: true, fullName: true, designation: true } },
    },
  });
  if (!project) throw new NotFoundError('Research outcome not found.');
  res.json({ success: true, data: { recordType: project.category, ...project } });
}

export async function listTrainingProgrammes(_req: Request, res: Response): Promise<void> {
  const programmes = await prisma.trainingProgramme.findMany({
    where: { status: PublishStatus.PUBLISHED },
    include: {
      image: { select: publicMediaSelect },
      brochure: { select: publicMediaSelect },
    },
    orderBy: { displayOrder: 'asc' },
  });

  const now = new Date();
  const data = programmes.map((p) => {
    const deadlineOk = !p.registrationDeadline || p.registrationDeadline > now;
    const isRegistrationOpen = p.enrollmentApproved && p.scheduleApproved && deadlineOk;
    return {
      ...p,
      feesText: p.feesApproved ? p.feesText : null,
      isRegistrationOpen,
    };
  });

  res.json({ success: true, data });
}

export async function getTrainingProgrammeBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug);
  const p = await prisma.trainingProgramme.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    include: {
      image: { select: publicMediaSelect },
      brochure: { select: publicMediaSelect },
    },
  });
  if (!p) throw new NotFoundError('Training programme not found.');

  const now = new Date();
  const deadlineOk = !p.registrationDeadline || p.registrationDeadline > now;
  const isRegistrationOpen = p.enrollmentApproved && p.scheduleApproved && deadlineOk;

  res.json({
    success: true,
    data: {
      ...p,
      feesText: p.feesApproved ? p.feesText : null,
      isRegistrationOpen,
    },
  });
}

export async function submitTrainingRegistration(req: Request, res: Response): Promise<void> {
  const { programmeId, applicantName, email, phone, organization, qualification, notes } = req.body;

  const programme = await prisma.trainingProgramme.findFirst({
    where: { id: programmeId, status: PublishStatus.PUBLISHED },
  });

  if (!programme) {
    throw new NotFoundError('Selected training programme was not found.');
  }

  if (!programme.enrollmentApproved || !programme.scheduleApproved) {
    throw new BadRequestError('Registrations for this programme are not yet open pending schedule approval.');
  }

  if (programme.registrationDeadline && programme.registrationDeadline < new Date()) {
    throw new BadRequestError('The registration deadline for this cohort has passed.');
  }

  const referenceNumber = generateReferenceNumber('TRN');

  const registration = await prisma.trainingRegistration.create({
    data: {
      referenceNumber,
      programmeId: programme.id,
      applicantName: stripDangerousHtml(applicantName),
      email: email.toLowerCase(),
      phone,
      organization: stripDangerousHtml(organization),
      qualification: stripDangerousHtml(qualification),
      notes: notes ? stripDangerousHtml(notes) : null,
    },
  });

  await emailService.sendTrainingConfirmation({
    applicantName: registration.applicantName,
    email: registration.email,
    programmeTitle: programme.title,
    referenceNumber: registration.referenceNumber,
    organization: registration.organization,
  });

  res.status(201).json({
    success: true,
    data: {
      id: registration.id,
      referenceNumber: registration.referenceNumber,
      programmeTitle: programme.title,
    },
    message: 'Your training programme registration has been submitted.',
  });
}

export async function submitIncubationApplication(req: Request, res: Response): Promise<void> {
  const { founderName, email, phone, startupName, domain, businessIdea, stage, supportRequired } = req.body;

  let pitchDeckAssetId: string | null = null;
  if (req.file) {
    const asset = await storeUploadedFile({
      file: req.file,
      isPrivate: true,
      allowedTypes: 'document',
      altText: `Pitch deck for ${startupName}`,
    });
    pitchDeckAssetId = asset.id;
  }

  const referenceNumber = generateReferenceNumber('INC');
  const application = await prisma.incubationApplication.create({
    data: {
      referenceNumber,
      founderName: stripDangerousHtml(founderName),
      email: email.toLowerCase(),
      phone,
      startupName: stripDangerousHtml(startupName),
      domain: stripDangerousHtml(domain),
      businessIdea: stripDangerousHtml(businessIdea),
      stage,
      supportRequiredJson: supportRequired,
      pitchDeckAssetId,
    },
  });

  await emailService.sendAdminNotification({
    category: 'Startup Incubation Application',
    referenceNumber: application.referenceNumber,
    senderName: application.founderName,
    senderEmail: application.email,
    summary: `${application.startupName} (${application.domain} · ${application.stage})`,
  });

  res.status(201).json({
    success: true,
    data: {
      id: application.id,
      referenceNumber: application.referenceNumber,
    },
    message: 'Your startup incubation application has been received.',
  });
}

export async function submitCollaborationEnquiry(req: Request, res: Response): Promise<void> {
  const { organizationName, contactPerson, businessEmail, phone, organizationType, areaOfCollaboration, requirements } =
    req.body;

  let supportingDocId: string | null = null;
  if (req.file) {
    const asset = await storeUploadedFile({
      file: req.file,
      isPrivate: true,
      allowedTypes: 'both',
      altText: `Collaboration supporting document for ${organizationName}`,
    });
    supportingDocId = asset.id;
  }

  const referenceNumber = generateReferenceNumber('COL');
  const enquiry = await prisma.collaborationEnquiry.create({
    data: {
      referenceNumber,
      organizationName: stripDangerousHtml(organizationName),
      contactPerson: stripDangerousHtml(contactPerson),
      businessEmail: businessEmail.toLowerCase(),
      phone,
      organizationType,
      areaOfCollaboration: stripDangerousHtml(areaOfCollaboration),
      requirements: stripDangerousHtml(requirements),
      supportingDocId,
    },
  });

  await emailService.sendAdminNotification({
    category: 'Industry Collaboration Enquiry',
    referenceNumber: enquiry.referenceNumber,
    senderName: `${enquiry.contactPerson} (${enquiry.organizationName})`,
    senderEmail: enquiry.businessEmail,
    summary: `${enquiry.organizationType} — ${enquiry.areaOfCollaboration}`,
  });

  res.status(201).json({
    success: true,
    data: {
      id: enquiry.id,
      referenceNumber: enquiry.referenceNumber,
    },
    message: 'Your partnership enquiry has been submitted successfully.',
  });
}

export async function submitContactEnquiry(req: Request, res: Response): Promise<void> {
  const { name, email, phone, subject, department, message } = req.body;
  const referenceNumber = generateReferenceNumber('CNT');

  const enquiry = await prisma.contactEnquiry.create({
    data: {
      referenceNumber,
      name: stripDangerousHtml(name),
      email: email.toLowerCase(),
      phone: phone || null,
      subject: stripDangerousHtml(subject),
      department: department ? stripDangerousHtml(department) : 'General Enquiry',
      message: stripDangerousHtml(message),
    },
  });

  await emailService.sendAdminNotification({
    category: 'Contact Enquiry',
    referenceNumber: enquiry.referenceNumber,
    senderName: enquiry.name,
    senderEmail: enquiry.email,
    summary: `${enquiry.subject} (${enquiry.department})`,
  });

  res.status(201).json({
    success: true,
    data: {
      id: enquiry.id,
      referenceNumber: enquiry.referenceNumber,
    },
    message: 'Thank you for contacting CRPF. Your enquiry has been recorded.',
  });
}

export async function listPartners(_req: Request, res: Response): Promise<void> {
  const partners = await prisma.partner.findMany({
    where: { status: PublishStatus.PUBLISHED },
    include: { logo: { select: publicMediaSelect } },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ success: true, data: partners });
}

export async function listNews(req: Request, res: Response): Promise<void> {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const news = await prisma.news.findMany({
    where: {
      status: PublishStatus.PUBLISHED,
      ...(category && category !== 'ALL' ? { category } : {}),
    },
    include: { coverImage: { select: publicMediaSelect } },
    orderBy: { publishedAt: 'desc' },
  });
  res.json({ success: true, data: news });
}

export async function getNewsBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug);
  const item = await prisma.news.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    include: { coverImage: { select: publicMediaSelect } },
  });
  if (!item) throw new NotFoundError('News article not found.');
  res.json({ success: true, data: item });
}

export async function listEvents(req: Request, res: Response): Promise<void> {
  const filter = typeof req.query.filter === 'string' ? req.query.filter : 'ALL';
  const where: Record<string, unknown> = { status: PublishStatus.PUBLISHED };
  if (filter === 'upcoming') where.isPast = false;
  if (filter === 'past') where.isPast = true;

  const events = await prisma.event.findMany({
    where,
    include: { coverImage: { select: publicMediaSelect } },
    orderBy: { startDate: filter === 'past' ? 'desc' : 'asc' },
  });
  res.json({ success: true, data: events });
}

export async function getEventBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug);
  const event = await prisma.event.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    include: { coverImage: { select: publicMediaSelect } },
  });
  if (!event) throw new NotFoundError('Event not found.');
  res.json({ success: true, data: event });
}

export async function listGallery(req: Request, res: Response): Promise<void> {
  const album = typeof req.query.album === 'string' ? req.query.album : undefined;
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;

  const items = await prisma.gallery.findMany({
    where: {
      status: PublishStatus.PUBLISHED,
      ...(album && album !== 'ALL' ? { albumName: album } : {}),
      ...(category && category !== 'ALL' ? { category } : {}),
    },
    include: { mediaAsset: { select: publicMediaSelect } },
    orderBy: { displayOrder: 'asc' },
  });

  res.json({ success: true, data: items });
}
