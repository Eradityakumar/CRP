import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient, PublishStatus, RoleName } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedRolesAndAdmin(allowDevGeneratedPassword = false) {
  const roles = [
    {
      name: RoleName.SUPER_ADMIN,
      label: 'Super Administrator',
      description: 'Full institutional CMS, application management, user RBAC, and audit log access.',
      permissions: ['*'],
    },
    {
      name: RoleName.CONTENT_EDITOR,
      label: 'Content Editor',
      description: 'Manage public website copy, verticals, people directory, research outcomes, news, events, and gallery.',
      permissions: ['content:read', 'content:write', 'media:write'],
    },
    {
      name: RoleName.APPLICATION_MANAGER,
      label: 'Application Manager',
      description: 'Review training registrations, incubation applications, collaboration requests, contact enquiries, and export CSVs.',
      permissions: ['applications:read', 'applications:write', 'applications:export', 'private_media:read'],
    },
  ];

  for (const r of roles) {
    await prisma.role.upsert({
      where: { name: r.name },
      update: { label: r.label, description: r.description, permissions: r.permissions },
      create: r,
    });
  }

  const adminEmail = (process.env.ADMIN_INITIAL_EMAIL || 'admin@crpf.local').toLowerCase().trim();
  let adminPassword = process.env.ADMIN_INITIAL_PASSWORD || '';

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    if (!adminPassword) {
      if (!allowDevGeneratedPassword || process.env.NODE_ENV === 'production') {
        throw new Error('ADMIN_INITIAL_PASSWORD must be set in environment variables to bootstrap the initial Super Admin.');
      }
      adminPassword = 'Crpf@Dev2026!ChangeMe';
      console.log(`[DEV SEED] Bootstrapped Super Admin ${adminEmail} with temporary dev password: ${adminPassword}`);
    }
    const superRole = await prisma.role.findUniqueOrThrow({ where: { name: RoleName.SUPER_ADMIN } });
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        fullName: 'CRPF System Administrator',
        passwordHash,
        roleId: superRole.id,
        isActive: true,
        mustChangePassword: true,
      },
    });
  }
}

export async function seedCoreSettingsAndStructure() {
  await prisma.websiteSettings.upsert({
    where: { key: 'primary' },
    update: {},
    create: {
      key: 'primary',
      siteName: 'Cambrian Research Park Foundation',
      shortName: 'CRPF',
      tagline: 'Innovation · Research · Training',
      heroHeadline: 'Where Research Meets Real-World Impact',
      heroSubheadline:
        'Cambrian Research Park Foundation drives innovation, commercialises intellectual property, nurtures startups, and bridges academia with industry — fuelling the next generation of solutions.',
      heroAffiliationBadge: 'Section 8 Company · Not-for-Profit · Cambridge Institute of Technology',
      heroVerificationNote:
        'Incorporation under Section 8 of the Companies Act, 2013 and institutional metrics are subject to client verification prior to public release.',
      aboutIntro:
        'The Cambrian Research Park Foundation (CRPF) was established to solve a critical gap — brilliant research that never leaves the laboratory, and industry challenges that never find academic solutions. Operating as the commercial and innovation arm associated with Cambridge Institute of Technology, CRPF channels applied research into societal and economic value, and value back into learning.',
      aboutVision:
        'To build a self-sustaining research, innovation, and entrepreneurship ecosystem that converts intellectual capital into measurable societal and industrial value.',
      aboutMission:
        'To bridge academia and industry through sponsored research, startup incubation, intellectual property commercialisation, executive capacity building, and responsible community outreach.',
      aboutObjectivesJson: [
        {
          title: 'Research Commercialisation',
          description: 'Translate laboratory prototypes and faculty inventions into licensed technologies and market-ready products.',
        },
        {
          title: 'Startup Incubation',
          description: 'Provide pre-incubation, laboratory access, mentorship, and IP guidance for student and faculty ventures.',
        },
        {
          title: 'Industry–Academia Partnership',
          description: 'Establish joint R&D laboratories, technical consultancy engagements, and co-funded industrial solutions.',
        },
        {
          title: 'Professional Training',
          description: 'Deliver industry-aligned certification programmes, workshops, and executive capacity building.',
        },
      ],
      aboutCitAssociation:
        'An initiative associated with Cambridge Institute of Technology (CIT), Bangalore — leveraging multidisciplinary engineering departments, laboratory infrastructure, and academic talent to solve real-world problems.',
      aboutRoadmapJson: [
        {
          phase: 'Phase I',
          period: 'Foundation & Governance (2026)',
          title: 'Institutional Infrastructure & Governance Setup',
          milestones: [
            'Formalisation of Section 8 governance framework and Industry Advisory Board',
            'Launch of six dedicated innovation verticals and digital portal',
            'Activation of faculty consultancy and pre-incubation intake pipelines',
          ],
        },
        {
          phase: 'Phase II',
          period: 'Growth & Co-Creation',
          title: 'Industry Labs & Capacity Building Expansion',
          milestones: [
            'Establishment of co-funded joint industry-academia R&D laboratories',
            'Structured IP filing, technology transfer, and seed incubation cohorts',
            'Expansion of corporate upskilling and CSR technology outreach programmes',
          ],
        },
        {
          phase: 'Phase III',
          period: 'Scale & Sustainable Impact',
          title: 'Commercialisation & Regional Innovation Hub',
          milestones: [
            'Self-sustaining cycle of sponsored research, spin-offs, and licensing',
            'National and international research & industry consortium partnerships',
            'Measurable economic and community impact across Karnataka and beyond',
          ],
        },
      ],
      aboutGovernanceJson: [
        {
          name: 'Board of Directors',
          role: 'Fiduciary & Strategic Governance',
          description: 'Oversees Section 8 compliance, institutional ethics, financial stewardship, and academic alignment.',
        },
        {
          name: 'Industry Advisory Board (IAB)',
          role: 'Industry Alignment & Commercialisation',
          description: 'Senior industry leaders guiding research priorities, curriculum relevance, and market translation.',
        },
        {
          name: 'Vertical Heads & Research Council',
          role: 'Operational & Technical Execution',
          description: 'Faculty and domain leaders directing consultancy, incubation, IP management, training, and CSR projects.',
        },
      ],
      impactStatsJson: [
        { label: 'Innovation Verticals', value: '6', note: 'Core operational pillars', verified: true },
        { label: 'Legal Structure', value: 'Section 8', note: 'Subject to client verification', verified: true },
        { label: 'Academic Partner', value: 'CIT', note: 'Cambridge Institute of Technology', verified: true },
        { label: 'Year of Establishment', value: '2026', note: 'Foundational cohort year', verified: true },
      ],
      incubationSupportJson: [
        { title: 'Pre-Incubation', description: 'Idea validation, problem-solution fit clinics, and prototype scoping for early founders.' },
        { title: 'Mentorship', description: 'Structured guidance from academic researchers, domain specialists, and IAB industry leaders.' },
        { title: 'Funding Opportunities', description: 'Readiness support for government grants, seed schemes, CSR innovation funds, and angel networks.' },
        { title: 'Laboratory Access', description: 'Access to specialised engineering, computing, IoT, and testing facilities at CIT campus.' },
        { title: 'Business Guidance', description: 'Company incorporation, compliance orientation, go-to-market planning, and customer discovery.' },
        { title: 'Intellectual Property Support', description: 'Prior-art search assistance, patent drafting workflows, and technology licensing strategy.' },
      ],
      contactAddress: 'Cambridge Institute of Technology Campus, Krishnarajapuram, Bangalore, Karnataka — 560036, India',
      contactEmail: 'director@crpf.cit.edu.in',
      industryEmail: 'industry@crpf.cit.edu.in',
      incubateEmail: 'incubate@crpf.cit.edu.in',
      directorEmail: 'director@crpf.cit.edu.in',
      contactPhone: 'Pending client verification',
      departmentContactsJson: [
        { department: 'Directorate & General Governance', email: 'director@crpf.cit.edu.in', lead: 'Director, CRPF (Pending Verification)' },
        { department: 'Industry Partnerships & Consultancy', email: 'industry@crpf.cit.edu.in', lead: 'Consultancy & Industrial Research Desk' },
        { department: 'Startup Incubation Cell', email: 'incubate@crpf.cit.edu.in', lead: 'Incubation & Entrepreneurship Desk' },
      ],
      googleMapsEmbedUrl: 'https://www.google.com/maps?q=Cambridge+Institute+of+Technology+Bangalore+560036&output=embed',
      businessHours: 'Monday – Saturday, 9:00 AM – 5:00 PM IST (Subject to institutional calendar)',
      footerText: 'Cambrian Research Park Foundation · Section 8 Company under Companies Act 2013 (Subject to verification) · An initiative of Cambridge Institute of Technology',
      seoTitle: 'Cambrian Research Park Foundation (CRPF) | Innovation, Research & Incubation',
      seoDescription:
        'Cambrian Research Park Foundation bridges academia and industry through sponsored research, startup incubation, technology transfer, and professional training at Cambridge Institute of Technology, Bangalore.',
      seoOgImage: '/images/hero-research-lab.png',
    },
  });

  const verticals = [
    {
      slug: 'industry-consultancy-sponsored-research',
      title: 'Industry Consultancy & Sponsored Research',
      shortDescription:
        'Faculty-led problem-solving for industry. We take on real engineering challenges, conduct sponsored research, and deliver actionable insights with measurable outcomes.',
      fullDescription:
        'CRPF connects enterprise R&D challenges directly with specialised multidisciplinary faculty teams at Cambridge Institute of Technology. Through structured consultancy engagements and sponsored research projects, organisations gain access to deep technical expertise, testing laboratories, and rigorous analytical validation without building internal overhead from scratch.',
      objectivesJson: [
        'Solve complex industrial engineering, software, and process challenges with academic rigour',
        'Enable structured sponsored R&D mandates with transparent milestones and deliverables',
        'Translate domain expertise across ECE, CSE, Mechanical, and Civil engineering into measurable client value',
      ],
      servicesJson: ['R&D Services', 'Technical Consulting', 'Feasibility Studies', 'Failure & Root-Cause Analysis'],
      capabilitiesJson: [
        'Multidisciplinary faculty and postgraduate research teams',
        'Simulation, prototyping, and empirical benchmarking laboratories',
        'Milestone-driven project governance and NDA-compliant workflows',
      ],
      stakeholderBenefitsJson: [
        'Cost-effective access to specialised engineering talent and lab equipment',
        'Independent technical validation and feasibility reports',
        'Pipeline for long-term talent recruitment and joint IP creation',
      ],
      tagsJson: ['R&D Services', 'Technical Consulting', 'Feasibility Studies'],
      iconName: 'Factory',
      accentColor: '#0D7B74',
      displayOrder: 1,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
    {
      slug: 'incubation-entrepreneurship',
      title: 'Incubation & Entrepreneurship',
      shortDescription:
        'From idea to market. We provide seed support, mentorship, legal guidance, and co-working space for student and faculty startups across technology domains.',
      fullDescription:
        'Our Incubation & Entrepreneurship vertical nurtures early-stage student, alumni, and faculty founders transforming technical insights into scalable ventures. We combine pre-incubation workshops, domain mentorship, access to campus fabrication and computing labs, and IP readiness into a cohesive founder support ecosystem.',
      objectivesJson: [
        'Cultivate deep-tech entrepreneurship among students, researchers, and alumni',
        'De-risk early product development through lab access and technical mentoring',
        'Connect validated startups with grant agencies, institutional partners, and early adopters',
      ],
      servicesJson: ['Pre-Incubation Cohort Support', 'Seed Readiness & Grant Advisory', '1:1 Technical & Business Mentorship', 'Co-working & Lab Access'],
      capabilitiesJson: [
        'Structured stage-gate venture evaluation from concept to MVP',
        'Access to campus prototyping, electronics, and cloud sandboxes',
        'IP strategy and compliance orientation for early ventures',
      ],
      stakeholderBenefitsJson: [
        'Reduced capital expenditure during early R&D and prototyping stages',
        'Direct guidance from Industry Advisory Board leaders and faculty domain experts',
        'Credible institutional backing when approaching pilot customers',
      ],
      tagsJson: ['Pre-incubation', 'Seed Funding', 'Mentorship'],
      iconName: 'Rocket',
      accentColor: '#10243D',
      displayOrder: 2,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
    {
      slug: 'training-capacity-building',
      title: 'Training & Capacity Building',
      shortDescription:
        'Upskilling programmes for industry professionals, fresh graduates, and government employees. Certifications, workshops, and customised corporate training.',
      fullDescription:
        'CRPF designs and delivers hands-on technical upskilling and executive capacity-building programmes tailored to emerging industry workflows. From AI & Machine Learning and Cloud/DevOps to Cybersecurity, Embedded IoT, Sustainable Technologies, and Research Methodology, every curriculum balances conceptual mastery with applied laboratory practice.',
      objectivesJson: [
        'Bridge workforce skill gaps in high-growth engineering and digital domains',
        'Deliver customised corporate and public-sector training cohorts',
        'Strengthen academic research quality and IP literacy among scholars and faculty',
      ],
      servicesJson: ['Corporate Training', 'Certification Programmes', 'Hands-on Technical Workshops', 'Customised Institutional Bootcamps'],
      capabilitiesJson: [
        'Instructor-led laboratory cohorts and hybrid delivery infrastructure',
        'Curriculum co-designed with industry practitioners',
        'Assessment-backed certification and cohort tracking',
      ],
      stakeholderBenefitsJson: [
        'Job-ready engineering competencies validated through practical projects',
        'Tailored enterprise upskilling aligned with internal technology stacks',
        'Access to faculty specialists and real industrial case studies',
      ],
      tagsJson: ['Corporate Training', 'Certification', 'Workshops'],
      iconName: 'GraduationCap',
      accentColor: '#0D7B74',
      displayOrder: 3,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
    {
      slug: 'industrial-research-solutions',
      title: 'Industrial Research & Solutions',
      shortDescription:
        'Deep-dive applied research with industry co-funding. Joint labs, long-term partnerships, and solution development for manufacturing, IT, and infrastructure sectors.',
      fullDescription:
        'Built for sustained, multi-quarter co-development, this vertical establishes joint research laboratories and dedicated applied-research programmes with industrial partners across manufacturing, IT, energy, and urban infrastructure.',
      objectivesJson: [
        'Establish long-horizon joint industry-academia laboratories on campus',
        'Co-develop deployable engineering systems for manufacturing, IT, and infrastructure',
        'Accelerate applied R&D from TRL-3 prototypes to field-tested pilots',
      ],
      servicesJson: ['Joint Laboratories', 'Applied Research Mandates', 'Co-Development & Pilot Testing', 'Systems Integration'],
      capabilitiesJson: [
        'Dedicated research tracks in embedded automation, structural engineering, and AI systems',
        'Collaborative governance with industry technical leads',
        'Field deployment validation and performance benchmarking',
      ],
      stakeholderBenefitsJson: [
        'Shared R&D infrastructure and risk-mitigated technology exploration',
        'Custom engineering solutions owned or licensed under clear agreements',
        'Continuous pipeline of industry-trained researchers',
      ],
      tagsJson: ['Joint Labs', 'Applied Research', 'Co-development'],
      iconName: 'Cog',
      accentColor: '#C99B46',
      displayOrder: 4,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
    {
      slug: 'technology-transfer-ip-commercialisation',
      title: 'Technology Transfer & IP Commercialisation',
      shortDescription:
        'Turning patents into products. We manage the entire IP lifecycle — from filing and licensing to spin-off creation and technology sale to industry partners.',
      fullDescription:
        'CRPF safeguards and commercialises intellectual property emerging from institutional research. We guide inventors through invention disclosure, prior-art assessment, patent filing coordination, technology readiness packaging, and licensing or spin-off formation with commercial partners.',
      objectivesJson: [
        'Increase high-quality patent filings and protect institutional innovations',
        'Structure transparent IP licensing frameworks for industry adoption',
        'Support faculty and student spin-offs built on proprietary research',
      ],
      servicesJson: ['Patent Filing Coordination', 'Technology Licensing', 'Spin-off Structuring', 'IP Portfolio Valuation'],
      capabilitiesJson: [
        'Invention disclosure triage and prior-art screening',
        'Standardised confidentiality and licensing documentation',
        'Industry matchmaking for technology adoption',
      ],
      stakeholderBenefitsJson: [
        'Clear IP ownership and licensing pathways for commercial licensees',
        'Reduced administrative friction for academic inventors',
        'Accelerated transition from patent grant to commercial deployment',
      ],
      tagsJson: ['Patent Filing', 'Licensing', 'Spin-offs'],
      iconName: 'Lightbulb',
      accentColor: '#10243D',
      displayOrder: 5,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
    {
      slug: 'csr-community-outreach',
      title: 'CSR & Community Outreach',
      shortDescription:
        'Channelling corporate social responsibility into measurable community impact — rural technology, skill development, and sustainability initiatives.',
      fullDescription:
        'CRPF partners with corporate CSR programmes, public agencies, and non-profits to deploy appropriate technology, digital literacy, clean energy, and livelihood skill-development programmes with transparent impact tracking.',
      objectivesJson: [
        'Channel CSR capital into verifiable engineering and educational interventions',
        'Empower rural and underserved communities through skill and technology transfer',
        'Advance local environmental sustainability, clean water, and energy resilience',
      ],
      servicesJson: ['Rural Technology Deployment', 'Skill Development Cohorts', 'Sustainability & Clean-Tech Pilots', 'CSR Impact Assessment'],
      capabilitiesJson: [
        'Community-centric engineering design and field deployment',
        'Structured monitoring, beneficiary tracking, and CSR reporting',
        'Student and faculty civic innovation participation',
      ],
      stakeholderBenefitsJson: [
        'Transparent, auditable execution for corporate CSR partners',
        'Tangible skill and livelihood upliftment in local communities',
        'Practical social innovation exposure for young engineers',
      ],
      tagsJson: ['Rural Tech', 'Skill India', 'Sustainability'],
      iconName: 'Sprout',
      accentColor: '#0D7B74',
      displayOrder: 6,
      status: PublishStatus.PUBLISHED,
      isDemo: false,
    },
  ];

  for (const v of verticals) {
    await prisma.innovationVertical.upsert({
      where: { slug: v.slug },
      update: {},
      create: v,
    });
  }
}

async function main() {
  await seedRolesAndAdmin(false);
  await seedCoreSettingsAndStructure();
  console.log('Production baseline seed completed cleanly.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
    .catch((err) => {
      console.error('Production seed failed:', err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
