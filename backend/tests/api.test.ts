import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { execSync } from 'node:child_process';
import bcrypt from 'bcrypt';
import { PrismaClient, PublishStatus, RoleName } from '@prisma/client';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL || 'postgresql://sidhant@localhost:5432/crpf_test_db?schema=public';
process.env.SESSION_SECRET = 'test-session-secret-crpf-at-least-32-characters-long';

const { createApp } = await import('../src/app.js');

const prisma = new PrismaClient();
const app = createApp();

let openProgrammeId = '';
let closedProgrammeId = '';
let privatePitchDeckFilename = '';

describe('CRPF Full-Stack REST API Integration Tests', () => {
  beforeAll(async () => {
    execSync('npx prisma migrate deploy', {
      env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL },
      stdio: 'inherit',
    });

    // Clean test DB
    await prisma.auditLog.deleteMany();
    await prisma.trainingRegistration.deleteMany();
    await prisma.incubationApplication.deleteMany();
    await prisma.collaborationEnquiry.deleteMany();
    await prisma.contactEnquiry.deleteMany();
    await prisma.trainingProgramme.deleteMany();
    await prisma.patent.deleteMany();
    await prisma.researchProject.deleteMany();
    await prisma.innovationVertical.deleteMany();
    await prisma.user.deleteMany();
    await prisma.role.deleteMany();
    await prisma.websiteSettings.deleteMany();

    const superRole = await prisma.role.create({
      data: { name: RoleName.SUPER_ADMIN, label: 'Super Admin', description: 'All' },
    });
    const editorRole = await prisma.role.create({
      data: { name: RoleName.CONTENT_EDITOR, label: 'Content Editor', description: 'Content' },
    });
    const appMgrRole = await prisma.role.create({
      data: { name: RoleName.APPLICATION_MANAGER, label: 'Application Manager', description: 'Apps' },
    });

    const hash = await bcrypt.hash('TestAdmin@2026!', 10);
    await prisma.user.createMany({
      data: [
        { email: 'super@test.local', fullName: 'Super', passwordHash: hash, roleId: superRole.id },
        { email: 'editor@test.local', fullName: 'Editor', passwordHash: hash, roleId: editorRole.id },
        { email: 'apps@test.local', fullName: 'Apps', passwordHash: hash, roleId: appMgrRole.id },
      ],
    });

    await prisma.websiteSettings.create({
      data: {
        key: 'primary',
        siteName: 'Cambrian Research Park Foundation',
        tagline: 'Innovation · Research · Training',
        heroHeadline: 'Where Research Meets Real-World Impact',
        heroSubheadline: 'Test institutional summary',
        heroAffiliationBadge: 'Section 8 · CIT',
        aboutIntro: 'Test intro',
        aboutVision: 'Test vision',
        aboutMission: 'Test mission',
        aboutCitAssociation: 'CIT Bangalore',
        contactAddress: 'Bangalore 560036',
        contactEmail: 'director@crpf.cit.edu.in',
        industryEmail: 'industry@crpf.cit.edu.in',
        incubateEmail: 'incubate@crpf.cit.edu.in',
        directorEmail: 'director@crpf.cit.edu.in',
        footerText: 'CRPF Footer',
        seoTitle: 'CRPF',
        seoDescription: 'CRPF Description',
      },
    });

    await prisma.innovationVertical.create({
      data: {
        slug: 'consultancy-test',
        title: 'Industry Consultancy',
        shortDescription: 'Faculty-led problem solving for industry partners.',
        fullDescription: 'Full consultancy description with details.',
        displayOrder: 1,
        status: PublishStatus.PUBLISHED,
      },
    });

    await prisma.innovationVertical.create({
      data: {
        slug: 'draft-vertical-hidden',
        title: 'Hidden Draft Vertical',
        shortDescription: 'Should never be returned publicly.',
        fullDescription: 'Draft vertical full description.',
        displayOrder: 2,
        status: PublishStatus.DRAFT,
      },
    });

    await prisma.patent.create({
      data: {
        slug: 'test-patent',
        title: 'Edge Diagnostic Patent',
        summary: 'Public abstract for test patent.',
        inventorsText: 'Dr. Test',
        patentStatus: 'Filed',
        filingYear: 2026,
        domain: 'Electronics',
        confidentialIpDetails: 'SECRET_ATTORNEY_CLAIMS_DO_NOT_LEAK',
        status: PublishStatus.PUBLISHED,
      },
    });

    const openProg = await prisma.trainingProgramme.create({
      data: {
        slug: 'ai-ml-test',
        title: 'AI & ML Test Cohort',
        category: 'AI',
        overview: 'Hands-on AI programme overview for engineers.',
        duration: '6 Weeks',
        eligibility: 'Graduates',
        trainerName: 'Prof. Test',
        enrollmentApproved: true,
        scheduleApproved: true,
        status: PublishStatus.PUBLISHED,
      },
    });
    openProgrammeId = openProg.id;

    const closedProg = await prisma.trainingProgramme.create({
      data: {
        slug: 'cyber-pending-test',
        title: 'Cybersecurity Pending Cohort',
        category: 'Security',
        overview: 'Pending schedule approval.',
        duration: '8 Weeks',
        eligibility: 'Engineers',
        trainerName: 'Prof. Test',
        enrollmentApproved: false,
        scheduleApproved: false,
        status: PublishStatus.PUBLISHED,
      },
    });
    closedProgrammeId = closedProg.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('Public endpoints exclude DRAFT items and strip confidential IP fields', async () => {
    const vRes = await request(app).get('/api/public/verticals');
    expect(vRes.status).toBe(200);
    expect(vRes.body.data).toHaveLength(1);
    expect(vRes.body.data[0].slug).toBe('consultancy-test');

    const pRes = await request(app).get('/api/public/research/PATENT/test-patent');
    expect(pRes.status).toBe(200);
    expect(pRes.body.data.title).toBe('Edge Diagnostic Patent');
    expect(pRes.body.data.confidentialIpDetails).toBeUndefined();
    expect(JSON.stringify(pRes.body)).not.toContain('SECRET_ATTORNEY_CLAIMS_DO_NOT_LEAK');
  });

  it('Training registration rejects unapproved programmes and persists approved registrations', async () => {
    const failRes = await request(app).post('/api/public/training-registrations').send({
      programmeId: closedProgrammeId,
      applicantName: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '+91 9876543210',
      organization: 'CIT',
      qualification: 'B.E.',
    });
    expect(failRes.status).toBe(400);

    const okRes = await request(app).post('/api/public/training-registrations').send({
      programmeId: openProgrammeId,
      applicantName: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '+91 9876543210',
      organization: 'CIT',
      qualification: 'B.E.',
    });
    expect(okRes.status).toBe(201);
    expect(okRes.body.data.referenceNumber).toMatch(/^CRPF-TRN-/);
  });

  it('Public forms enforce honeypot spam protection and store private incubation pitch decks', async () => {
    const spamRes = await request(app).post('/api/public/contact-enquiries').send({
      name: 'Bot',
      email: 'bot@spam.com',
      subject: 'Spam',
      message: 'Buy stuff now please',
      websiteUrl: 'http://spam.example',
    });
    expect(spamRes.status).toBe(400);

    const pdfHeader = Buffer.from('%PDF-1.4\n%Test Pitch Deck Content\n%%EOF');
    const incRes = await request(app)
      .post('/api/public/incubation-applications')
      .field('founderName', 'Meera Nair')
      .field('email', 'meera@venture.in')
      .field('phone', '+91 9876500001')
      .field('startupName', 'AgroSense Robotics')
      .field('domain', 'AgriTech & IoT')
      .field('stage', 'Prototype / MVP')
      .field('businessIdea', 'Autonomous soil nutrient telemetry and precision irrigation controller.')
      .field('supportRequired', JSON.stringify(['Laboratory & Testing Access']))
      .attach('pitchDeck', pdfHeader, { filename: 'pitch.pdf', contentType: 'application/pdf' });

    expect(incRes.status).toBe(201);
    expect(incRes.body.data.referenceNumber).toMatch(/^CRPF-INC-/);

    const saved = await prisma.incubationApplication.findUnique({
      where: { referenceNumber: incRes.body.data.referenceNumber },
      include: { pitchDeckAsset: true },
    });
    expect(saved?.pitchDeckAsset?.isPrivate).toBe(true);
    privatePitchDeckFilename = saved?.pitchDeckAsset?.filename || '';

    // Unauthenticated download of private pitch deck MUST be blocked
    const unauthFile = await request(app).get(`/api/media/private/${privatePitchDeckFilename}`);
    expect(unauthFile.status).toBe(401);
  });

  it('Enforces session auth, CSRF protection, RBAC permissions, CSV export, and private file access', async () => {
    const editorAgent = request.agent(app);
    const loginEd = await editorAgent.post('/api/auth/login').send({
      email: 'editor@test.local',
      password: 'TestAdmin@2026!',
    });
    expect(loginEd.status).toBe(200);
    const edCsrf = loginEd.body.data.csrfToken;

    // Editor CANNOT read applications or private pitch decks
    const edApps = await editorAgent.get('/api/admin/applications/incubation');
    expect(edApps.status).toBe(403);
    const edPrivateFile = await editorAgent.get(`/api/media/private/${privatePitchDeckFilename}`);
    expect(edPrivateFile.status).toBe(403);

    // Mutation without CSRF token is rejected with 403
    const noCsrf = await editorAgent.post('/api/admin/verticals').send({
      title: 'Blocked No CSRF',
      shortDescription: 'Should fail without CSRF token',
      fullDescription: 'Long enough full description for validation.',
    });
    expect(noCsrf.status).toBe(403);

    // Editor CAN create vertical with valid CSRF token
    const withCsrf = await editorAgent
      .post('/api/admin/verticals')
      .set('X-CSRF-Token', edCsrf)
      .send({
        title: 'Editor Vertical',
        shortDescription: 'Created by authorized content editor.',
        fullDescription: 'Detailed overview of the new vertical created by content editor.',
        status: 'PUBLISHED',
      });
    expect(withCsrf.status).toBe(201);

    // Application Manager CAN review applications, export CSV, and download private pitch deck
    const appAgent = request.agent(app);
    const loginMgr = await appAgent.post('/api/auth/login').send({
      email: 'apps@test.local',
      password: 'TestAdmin@2026!',
    });
    expect(loginMgr.status).toBe(200);
    const mgrCsrf = loginMgr.body.data.csrfToken;

    const listInc = await appAgent.get('/api/admin/applications/incubation');
    expect(listInc.status).toBe(200);
    expect(listInc.body.data.length).toBeGreaterThan(0);
    const appId = listInc.body.data[0].id;

    const patchRes = await appAgent
      .patch(`/api/admin/applications/incubation/${appId}`)
      .set('X-CSRF-Token', mgrCsrf)
      .send({ status: 'SHORTLISTED', internalNotes: 'Strong hardware validation.' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('SHORTLISTED');

    const csvRes = await appAgent.get('/api/admin/applications/incubation/export');
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('AgroSense Robotics');

    const mgrPrivateFile = await appAgent.get(`/api/media/private/${privatePitchDeckFilename}`);
    expect(mgrPrivateFile.status).toBe(200);

    // Application Manager CANNOT edit CMS verticals
    const forbiddenCms = await appAgent
      .post('/api/admin/verticals')
      .set('X-CSRF-Token', mgrCsrf)
      .send({
        title: 'Unauthorized',
        shortDescription: 'Should be blocked by RBAC',
        fullDescription: 'Blocked for application manager role.',
      });
    expect(forbiddenCms.status).toBe(403);
  });
});
