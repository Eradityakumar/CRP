import 'dotenv/config';
import bcrypt from 'bcrypt';
import {
  PartnerType,
  PrismaClient,
  PublishStatus,
  ResearchCategory,
  RoleName,
  TeamCategory,
} from '@prisma/client';
import { seedCoreSettingsAndStructure, seedRolesAndAdmin } from './seed.prod.js';

const prisma = new PrismaClient();

async function seedDemoData() {
  console.log('[DEV SEED] Seeding clearly labeled demonstration records (isDemo: true)...');

  // Seed sample secondary roles for RBAC testing in dev
  const editorRole = await prisma.role.findUniqueOrThrow({ where: { name: RoleName.CONTENT_EDITOR } });
  const appMgrRole = await prisma.role.findUniqueOrThrow({ where: { name: RoleName.APPLICATION_MANAGER } });

  const demoStaffPass = process.env.ADMIN_INITIAL_PASSWORD || 'Crpf@Dev2026!ChangeMe';
  const staffHash = await bcrypt.hash(demoStaffPass, 12);

  await prisma.user.upsert({
    where: { email: 'editor@crpf.local' },
    update: {},
    create: {
      email: 'editor@crpf.local',
      fullName: 'CRPF Content Editor (Dev)',
      passwordHash: staffHash,
      roleId: editorRole.id,
      isActive: true,
      mustChangePassword: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'applications@crpf.local' },
    update: {},
    create: {
      email: 'applications@crpf.local',
      fullName: 'CRPF Application Manager (Dev)',
      passwordHash: staffHash,
      roleId: appMgrRole.id,
      isActive: true,
      mustChangePassword: true,
    },
  });

  // Seed Team Members matching the 8 placeholder slots in CRPF_Website.html (marked isDemo: true)
  const teamMembers = [
    {
      slug: 'director-crpf-placeholder',
      fullName: 'Prof. [Director Name — Pending Verification]',
      designation: 'Director, CRPF',
      category: TeamCategory.DIRECTOR,
      department: 'Research Leadership & Strategy',
      bio: 'Placeholder profile from the reference institutional brief representing the Director of Cambrian Research Park Foundation, overseeing strategic governance, research policy, and academic-industry translation.',
      expertiseJson: ['AI/ML', 'Innovation Strategy', 'Research Policy'],
      researchInterestsJson: ['Translational Research', 'University Innovation Ecosystems'],
      email: 'director@crpf.cit.edu.in',
      displayOrder: 1,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'head-consultancy-ece-placeholder',
      fullName: 'Dr. [Faculty Lead — ECE Consultancy]',
      designation: 'Head – Consultancy',
      category: TeamCategory.DEPARTMENT_HEAD,
      department: 'Electronics & Communication Engineering',
      bio: 'Placeholder profile representing the Head of Industry Consultancy across VLSI, Embedded Systems, and Industrial IoT mandates.',
      expertiseJson: ['VLSI', 'IoT', 'Embedded Systems'],
      researchInterestsJson: ['Low-Power Edge Hardware', 'Industrial Sensor Networks'],
      displayOrder: 2,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'head-incubation-cse-placeholder',
      fullName: 'Dr. [Faculty Lead — CSE Incubation]',
      designation: 'Head – Incubation',
      category: TeamCategory.DEPARTMENT_HEAD,
      department: 'Computer Science & Engineering',
      bio: 'Placeholder profile representing the Head of Startup Incubation & Entrepreneurship, supporting student and faculty deep-tech ventures.',
      expertiseJson: ['Startups', 'Deep Tech', 'FinTech'],
      researchInterestsJson: ['Venture Incubation', 'Distributed Software Systems'],
      email: 'incubate@crpf.cit.edu.in',
      displayOrder: 3,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'head-ip-tech-transfer-mech-placeholder',
      fullName: 'Prof. [Faculty Lead — Mechanical IP]',
      designation: 'Head – IP & Tech Transfer',
      category: TeamCategory.DEPARTMENT_HEAD,
      department: 'Mechanical Engineering',
      bio: 'Placeholder profile representing the Head of Intellectual Property & Technology Transfer, guiding patent filing, licensing, and robotics spin-offs.',
      expertiseJson: ['Patents', 'Licensing', 'Robotics'],
      researchInterestsJson: ['Mechatronics', 'IP Commercialisation'],
      displayOrder: 4,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'head-industrial-research-civil-placeholder',
      fullName: 'Dr. [Faculty Lead — Civil & Environmental]',
      designation: 'Head – Industrial Research',
      category: TeamCategory.RESEARCH_FACULTY,
      department: 'Civil & Environmental Engineering',
      bio: 'Placeholder profile representing applied research leadership in resilient structures, materials testing, and sustainable infrastructure.',
      expertiseJson: ['Structures', 'Sustainability', 'Green Materials'],
      researchInterestsJson: ['Sustainable Construction', 'Urban Infrastructure'],
      displayOrder: 5,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'head-training-ise-placeholder',
      fullName: 'Dr. [Faculty Lead — Information Science]',
      designation: 'Head – Training & Capacity Building',
      category: TeamCategory.DEPARTMENT_HEAD,
      department: 'Information Science & Engineering',
      bio: 'Placeholder profile representing executive and corporate training leadership in Data Science, Cloud Engineering, and DevOps.',
      expertiseJson: ['Data Science', 'Cloud', 'DevOps'],
      researchInterestsJson: ['Cloud-Native Engineering', 'Workforce Upskilling'],
      displayOrder: 6,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'iab-member-strategy-placeholder',
      fullName: '[Industry Advisor — Strategy]',
      designation: 'Industry Advisory Board Member',
      category: TeamCategory.IAB_MEMBER,
      department: 'Industry Advisory Board',
      bio: 'Placeholder Industry Advisory Board slot representing senior enterprise leadership advising CRPF on industry alignment and commercialisation strategy.',
      expertiseJson: ['Industry Strategy', 'Commercialisation'],
      researchInterestsJson: ['Enterprise Digital Transformation'],
      displayOrder: 7,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'iab-member-technology-placeholder',
      fullName: '[Industry Advisor — Technology & R&D]',
      designation: 'Industry Advisory Board Member',
      category: TeamCategory.MENTOR,
      department: 'Industry Advisory Board',
      bio: 'Placeholder Industry Advisory Board and Mentor slot representing CTO-level R&D mentorship for incubated startups and joint labs.',
      expertiseJson: ['Technology Architecture', 'R&D Management'],
      researchInterestsJson: ['Applied AI', 'Hardware-Software Co-Design'],
      displayOrder: 8,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  ];

  for (const tm of teamMembers) {
    await prisma.teamMember.upsert({
      where: { slug: tm.slug },
      update: {},
      create: tm,
    });
  }

  const consultancyVertical = await prisma.innovationVertical.findUnique({
    where: { slug: 'industry-consultancy-sponsored-research' },
  });
  const techTransferVertical = await prisma.innovationVertical.findUnique({
    where: { slug: 'technology-transfer-ip-commercialisation' },
  });
  const leadResearcher = await prisma.teamMember.findUnique({
    where: { slug: 'head-consultancy-ece-placeholder' },
  });

  // Sample Research Project, Patent, Publication, Startup (explicitly marked isDemo: true)
  await prisma.researchProject.upsert({
    where: { slug: 'sample-deployed-industrial-solution' },
    update: {},
    create: {
      slug: 'sample-deployed-industrial-solution',
      title: '[Sample Entry] Industrial Sensor & Edge Analytics Solution',
      summary:
        'Demonstration placeholder from the reference portfolio representing a commercially deployed solution developed in partnership with an industry sponsor.',
      description:
        'This sample portfolio entry illustrates how verified sponsored research and deployed industrial solutions appear on CRPF. Replace with verified client project details, scope, and deployment location before production release.',
      category: ResearchCategory.PRODUCT_SOLUTION,
      year: 2026,
      projectStatus: 'Sample Record — Pending Verification',
      leadResearcherId: leadResearcher?.id || null,
      researchersText: 'CRPF Applied Engineering Team (Sample Placeholder)',
      verticalId: consultancyVertical?.id || null,
      clientName: '[Industry Sponsor — Pending Verification]',
      deploymentLocation: 'Bangalore, Karnataka',
      confidentialNotes: 'INTERNAL ONLY: Client NDA terms and proprietary calibration metrics must never appear on public APIs.',
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  });

  await prisma.researchProject.upsert({
    where: { slug: 'sample-tech-transfer-initiative' },
    update: {},
    create: {
      slug: 'sample-tech-transfer-initiative',
      title: '[Sample Entry] Modular Robotics Actuator Tech-Transfer Track',
      summary:
        'Demonstration placeholder illustrating a technology transfer initiative moving from campus prototyping to industry licensing evaluation.',
      description:
        'Sample record showcasing how technology transfer initiatives link to innovation verticals and public whitepapers while keeping sensitive IP notes private.',
      category: ResearchCategory.TECHNOLOGY_TRANSFER,
      year: 2026,
      projectStatus: 'Sample Record — Pending Verification',
      researchersText: 'Mechanical & Robotics Lab (Sample Placeholder)',
      verticalId: techTransferVertical?.id || null,
      fundingAgency: '[Sponsoring Agency — Pending Verification]',
      confidentialNotes: 'INTERNAL ONLY: Licensing royalty draft terms.',
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  });

  await prisma.patent.upsert({
    where: { slug: 'sample-patent-electronics-ai' },
    update: {},
    create: {
      slug: 'sample-patent-electronics-ai',
      title: '[Sample Entry] Edge AI Diagnostic Architecture for Industrial Assets',
      summary:
        'Demonstration placeholder from the original reference file representing an Electronics / AI patent disclosure pending official filing details.',
      inventorsText: 'Dr. [Inventor Name — Pending Verification]',
      applicationNumber: 'Pending Official Filing Reference',
      patentStatus: 'Sample Record',
      filingYear: 2026,
      domain: 'Electronics / AI',
      confidentialIpDetails: 'INTERNAL ONLY: Provisional claims and prior-art attorney correspondence.',
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  });

  await prisma.researchPublication.upsert({
    where: { slug: 'sample-research-publication' },
    update: {},
    create: {
      slug: 'sample-research-publication',
      title: '[Sample Entry] Scalable Industry-Academia Translational Frameworks in Engineering',
      abstract:
        'Demonstration placeholder representing peer-reviewed research publications produced by CRPF-affiliated faculty and research scholars.',
      authorsText: '[Author Names — Pending Verification]',
      journalOrConference: '[Peer-Reviewed Journal — Pending Verification]',
      year: 2026,
      impactFactor: 'Pending',
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  });

  await prisma.startup.upsert({
    where: { slug: 'sample-incubated-startup' },
    update: {},
    create: {
      slug: 'sample-incubated-startup',
      name: '[Sample Venture] Cambrian DeepTech Venture',
      tagline: 'Demonstration placeholder representing an incubated student/faculty startup at CRPF.',
      description:
        'Replace this demonstration entry with verified startup cohorts once onboarded through the CRPF Incubation Committee.',
      foundersText: '[Founder Names — Pending Verification]',
      domain: 'Industrial IoT & Automation',
      stage: 'Pre-Incubation (Sample)',
      foundedYear: 2026,
      fundingSummary: 'Pending Verification',
      supportProvidedJson: ['Pre-Incubation Workspace', 'Faculty Mentorship', 'Lab Access'],
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  });

  // 6 Training Programmes matching CRPF_Website.html
  // 2 open in dev so registration flow can be tested end-to-end; 4 marked pending schedule approval
  const programmes = [
    {
      slug: 'ai-machine-learning',
      title: 'AI & Machine Learning',
      category: 'Artificial Intelligence & Data',
      overview:
        'Hands-on programme covering machine learning fundamentals, deep neural networks, natural language processing, and model deployment — built for engineers and data professionals.',
      curriculumJson: [
        { module: 'Module 1: Foundations & Feature Engineering', topics: ['Supervised & Unsupervised Learning', 'Evaluation Metrics', 'Data Pipelines'] },
        { module: 'Module 2: Deep Learning & NLP', topics: ['Neural Architectures', 'Transformers & Applied NLP', 'Computer Vision Workflows'] },
        { module: 'Module 3: MLOps & Deployment', topics: ['Model Packaging', 'Inference APIs', 'Monitoring & Responsible AI'] },
      ],
      duration: '4–8 Weeks · Certificate',
      eligibility: 'Engineering graduates, working software/data professionals, and final-year students.',
      learningOutcomesJson: [
        'Design, train, and evaluate production-grade ML models',
        'Deploy inference services with reproducible experiment tracking',
        'Apply ethical AI and data governance practices',
      ],
      trainerName: 'CRPF AI & Data Science Faculty (Schedule Pending Verification)',
      trainerBio: 'Delivered by faculty specialists from Information Science and Computer Science alongside industry practitioners.',
      scheduleText: 'Sample Cohort — Pending Final Client Dates',
      deliveryMode: 'Hybrid / Campus Labs at CIT Bangalore',
      feesText: 'Pending Client Fee Approval',
      feesApproved: false,
      registrationDeadline: new Date('2027-03-31T23:59:59Z'),
      enrollmentApproved: true,
      scheduleApproved: true,
      displayOrder: 1,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'cloud-devops-engineering',
      title: 'Cloud & DevOps Engineering',
      category: 'Cloud Infrastructure & Automation',
      overview:
        'AWS/Azure architecture, CI/CD pipelines, and containerisation with Docker & Kubernetes — designed for IT teams and software developers.',
      curriculumJson: [
        { module: 'Module 1: Cloud Architecture & IAM', topics: ['Compute, VPC & Storage', 'Least-Privilege IAM', 'Cost Governance'] },
        { module: 'Module 2: Containers & Kubernetes', topics: ['Docker Multi-Stage Builds', 'Kubernetes Orchestration', 'Observability'] },
        { module: 'Module 3: Automated CI/CD', topics: ['Infrastructure as Code', 'Zero-Downtime Releases', 'Security Scanning'] },
      ],
      duration: '6 Weeks · Certification',
      eligibility: 'Developers, system administrators, and final-year CS/IT students.',
      learningOutcomesJson: [
        'Architect resilient, secure cloud workloads',
        'Build automated CI/CD and container orchestration pipelines',
      ],
      trainerName: 'CRPF Cloud & Systems Lab (Schedule Pending Verification)',
      scheduleText: 'Sample Cohort — Pending Final Client Dates',
      deliveryMode: 'Hybrid / Weekend Intensive',
      feesApproved: false,
      registrationDeadline: new Date('2027-04-15T23:59:59Z'),
      enrollmentApproved: true,
      scheduleApproved: true,
      displayOrder: 2,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
    {
      slug: 'cybersecurity-ethical-hacking',
      title: 'Cybersecurity & Ethical Hacking',
      category: 'Information Security',
      overview:
        'Penetration testing, vulnerability assessment, SIEM tools, and compliance frameworks — designed for security professionals and engineers.',
      curriculumJson: [
        { module: 'Module 1: Threat Modelling & VAPT', topics: ['Network Reconnaissance', 'OWASP Top 10 Testing', 'API Security'] },
        { module: 'Module 2: Blue Team & SIEM', topics: ['Log Correlation', 'Incident Response', 'Compliance Frameworks'] },
      ],
      duration: '8 Weeks · Certificate',
      eligibility: 'IT engineers, network administrators, and security aspirants.',
      learningOutcomesJson: ['Perform structured vulnerability assessments', 'Configure SIEM alerts and incident response playbooks'],
      trainerName: 'CRPF Cybersecurity Faculty (Pending Approval)',
      scheduleText: 'Upcoming — Schedule Pending Approval',
      deliveryMode: 'On-Campus Security Lab',
      feesApproved: false,
      enrollmentApproved: false,
      scheduleApproved: false,
      displayOrder: 3,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
    {
      slug: 'embedded-systems-iot',
      title: 'Embedded Systems & IoT',
      category: 'Hardware & Industrial IoT',
      overview:
        'RTOS, sensor integration, edge computing, and industrial IoT protocols — built for electronics and automation engineers.',
      curriculumJson: [
        { module: 'Module 1: RTOS & Firmware', topics: ['Real-Time Scheduling', 'Peripheral Drivers', 'Power Optimisation'] },
        { module: 'Module 2: Industrial IoT', topics: ['MQTT / Modbus / OPC-UA', 'Edge Telemetry', 'Hardware Security'] },
      ],
      duration: '4 Weeks · Workshop',
      eligibility: 'ECE, EEE, and Mechatronics engineers and graduates.',
      learningOutcomesJson: ['Develop deterministic RTOS firmware', 'Integrate industrial sensors with secure edge gateways'],
      trainerName: 'CRPF ECE & Embedded Lab (Pending Approval)',
      scheduleText: 'Upcoming — Schedule Pending Approval',
      deliveryMode: 'On-Campus Hardware Lab',
      feesApproved: false,
      enrollmentApproved: false,
      scheduleApproved: false,
      displayOrder: 4,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
    {
      slug: 'sustainable-technologies',
      title: 'Sustainable Technologies',
      category: 'Clean Energy & ESG',
      overview:
        'Green energy systems, waste management tech, environmental compliance, and ESG reporting for industry leaders.',
      curriculumJson: [
        { module: 'Module 1: Clean Energy & Circular Systems', topics: ['Microgrids & Storage', 'Waste-to-Resource Tech', 'Water Treatment'] },
        { module: 'Module 2: ESG & Compliance', topics: ['Carbon Accounting', 'Regulatory Reporting', 'CSR Impact Design'] },
      ],
      duration: '2 Weeks · Executive',
      eligibility: 'Industry managers, sustainability leads, and civil/environmental engineers.',
      learningOutcomesJson: ['Evaluate clean-tech feasibility', 'Implement verifiable ESG reporting metrics'],
      trainerName: 'CRPF Civil & Sustainability Group (Pending Approval)',
      scheduleText: 'Upcoming — Schedule Pending Approval',
      deliveryMode: 'Executive Workshop',
      feesApproved: false,
      enrollmentApproved: false,
      scheduleApproved: false,
      displayOrder: 5,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
    {
      slug: 'research-methodology-ip',
      title: 'Research Methodology & IP',
      category: 'Academic & IP Leadership',
      overview:
        'For faculty and PhD scholars: research design, writing for impact, patent drafting, and commercialisation pathways.',
      curriculumJson: [
        { module: 'Module 1: Research Design & Publishing', topics: ['Experimental Rigour', 'High-Impact Manuscripts', 'Grant Writing'] },
        { module: 'Module 2: Patenting & Commercialisation', topics: ['Prior-Art Search', 'Claims Structuring', 'Licensing & Spin-offs'] },
      ],
      duration: '1 Week · Workshop',
      eligibility: 'Faculty members, PhD scholars, and R&D engineers.',
      learningOutcomesJson: ['Structure rigorous research proposals', 'Prepare invention disclosures and patent drafts'],
      trainerName: 'CRPF IP & Research Council (Pending Approval)',
      scheduleText: 'Upcoming — Schedule Pending Approval',
      deliveryMode: 'On-Campus Seminar & Clinic',
      feesApproved: false,
      enrollmentApproved: false,
      scheduleApproved: false,
      displayOrder: 6,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
  ];

  for (const prog of programmes) {
    await prisma.trainingProgramme.upsert({
      where: { slug: prog.slug },
      update: {},
      create: prog,
    });
  }

  // Partner slots (explicitly labeled as unverified placeholder slots)
  const existingPartners = await prisma.partner.count();
  if (existingPartners === 0) {
    const partnerSlots = [
      { name: 'Industry Partner Slot 1', partnerType: PartnerType.INDUSTRY, description: 'Reserved directory slot for verified enterprise R&D partner.', displayOrder: 1 },
      { name: 'Academic Partner — CIT', partnerType: PartnerType.ACADEMIC, description: 'Cambridge Institute of Technology — foundational academic partner.', displayOrder: 2, isDemo: false },
      { name: 'Government Agency Slot', partnerType: PartnerType.GOVERNMENT, description: 'Reserved slot for verified public-sector research and skilling collaborator.', displayOrder: 3 },
      { name: 'Research Institution Slot', partnerType: PartnerType.RESEARCH_INSTITUTE, description: 'Reserved slot for national or international research institution MOU.', displayOrder: 4 },
      { name: 'CSR Partner Slot', partnerType: PartnerType.CSR, description: 'Reserved slot for verified corporate social responsibility outreach partner.', displayOrder: 5 },
    ];
    for (const ps of partnerSlots) {
      await prisma.partner.create({
        data: {
          ...ps,
          status: PublishStatus.PUBLISHED,
          isDemo: ps.isDemo ?? true,
        },
      });
    }
  }

  // Sample News & Events (clearly labeled isDemo: true)
  await prisma.news.upsert({
    where: { slug: 'crpf-digital-innovation-portal-launch-2026' },
    update: {},
    create: {
      slug: 'crpf-digital-innovation-portal-launch-2026',
      title: 'CRPF Establishes Six-Vertical Innovation Framework at CIT Campus',
      category: 'Institutional Update',
      summary:
        'Overview of Cambrian Research Park Foundation’s six operational verticals connecting academic research, startup incubation, and industry collaboration.',
      content:
        'Cambrian Research Park Foundation (CRPF), associated with Cambridge Institute of Technology in Bangalore, outlines its six-vertical model spanning Industry Consultancy, Startup Incubation, Capacity Building, Industrial Research, IP & Technology Transfer, and CSR Outreach.\n\nThis demonstration announcement is editable in the Admin CMS portal and can be updated with verified institutional press releases and event milestones.',
      publishedAt: new Date('2026-12-01T09:00:00Z'),
      authorName: 'CRPF Editorial Desk',
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  });

  await prisma.event.upsert({
    where: { slug: 'industry-academia-roundtable-2027' },
    update: {},
    create: {
      slug: 'industry-academia-roundtable-2027',
      title: '[Sample Event] Industry–Academia R&D & Incubation Roundtable',
      eventType: 'Symposium / Roundtable',
      description:
        'Demonstration event listing showcasing how upcoming conferences, workshops, and incubation demo days appear with dates, venue, and registration details.',
      venue: 'Cambridge Institute of Technology Campus, Bangalore',
      startDate: new Date('2027-02-18T10:00:00Z'),
      endDate: new Date('2027-02-18T16:30:00Z'),
      isPast: false,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  });

  await prisma.event.upsert({
    where: { slug: 'ip-commercialisation-clinic-2026' },
    update: {},
    create: {
      slug: 'ip-commercialisation-clinic-2026',
      title: '[Sample Past Event] Faculty IP & Patent Disclosure Clinic',
      eventType: 'Workshop',
      description:
        'Demonstration past event archive entry illustrating how completed workshops and research conclaves are documented on CRPF.',
      venue: 'CIT Innovation Seminar Hall, Bangalore',
      startDate: new Date('2026-10-15T09:30:00Z'),
      endDate: new Date('2026-10-15T13:30:00Z'),
      isPast: true,
      status: PublishStatus.PUBLISHED,
      isDemo: true,
    },
  });
}

async function main() {
  await seedRolesAndAdmin(true);
  await seedCoreSettingsAndStructure();
  if (process.env.SEED_DEMO_DATA !== 'false') {
    await seedDemoData();
  }
  console.log('Development seed completed.');
}

main()
  .catch((err) => {
    console.error('Development seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
