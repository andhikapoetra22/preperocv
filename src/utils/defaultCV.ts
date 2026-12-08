import { CV } from "../types";

export const createNewEmptyCV = (): CV => ({
  id: Math.random().toString(36).substring(2, 9),
  name: "Untitled CV",
  updatedAt: new Date().toISOString(),
  personalData: {
    fullName: "",
    jobTitle: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    linkedin: "",
    github: ""
  },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  achievements: [],
  organizations: [],
  sectionOrder: ["summary", "experience", "education", "skills", "projects", "certifications", "languages", "achievements", "organizations"]
});

export const sampleCV: CV = {
  id: "sample-dev-cv",
  name: "General Professional Profile (Sample)",
  updatedAt: new Date().toISOString(),
  personalData: {
    fullName: "Alex Rivera",
    jobTitle: "Senior Operations & Project Manager",
    email: "alex.rivera@email.com",
    phone: "+1 (555) 019-2834",
    location: "Austin, TX",
    website: "https://alexrivera.com",
    linkedin: "https://linkedin.com/in/alexrivera-professional",
    github: ""
  },
  summary: "Results-driven Senior Operations & Project Manager with 5+ years of experience directing cross-functional teams, overseeing complex projects, and optimizing operational workflows. Expert in strategic planning, budgeting, agile project methodologies, and resource allocation. Proven track record of improving process efficiency by 30%, cutting overhead costs by 15%, and consistently delivering high-impact initiatives ahead of schedule.",
  experience: [
    {
      id: "exp-1",
      role: "Senior Project Manager",
      company: "Apex Enterprise Solutions",
      location: "Austin, TX",
      startDate: "2023-01",
      endDate: "",
      current: true,
      bullets: [
        "Led the planning and end-to-end execution of multiple high-priority cross-departmental projects, managing budgets up to $250,000.",
        "Restructured team communication channels and operational workflows, boosting overall team productivity and sprint velocity by 25%.",
        "Streamlined internal vendor management and procurement protocols, reducing contract turnaround times by 35%.",
        "Facilitated risk assessment and mitigation strategies, successfully completing 98% of target milestones ahead of schedule."
      ]
    },
    {
      id: "exp-2",
      role: "Operations & Project Specialist",
      company: "Beacon Global Systems",
      location: "Denver, CO",
      startDate: "2021-03",
      endDate: "2022-12",
      current: false,
      bullets: [
        "Coordinated daily business operations and resource scheduling, supporting over 150 corporate clients globally.",
        "Analyzed operational Key Performance Indicators (KPIs) to identify critical workflow bottlenecks, resulting in a 20% process speedup.",
        "Partnered with product and finance units to manage client invoicing systems, processing over $500,000 in monthly transactions."
      ]
    }
  ],
  education: [
    {
      id: "edu-1",
      degree: "Bachelor of Business Administration (B.B.A.)",
      school: "State University",
      location: "Austin, TX",
      startDate: "2017-09",
      endDate: "2021-05",
      current: false,
      gpaOrDetails: "GPA: 3.8/4.0. Graduated with Honors. Specialized in Operations Management, Strategic Planning, and Data Analysis."
    }
  ],
  skills: [
    {
      id: "skill-1",
      category: "Project & Operations Management",
      items: ["Strategic Planning", "Resource Allocation", "Budgeting & Forecasting", "Process Optimization", "Risk Mitigation"]
    },
    {
      id: "skill-2",
      category: "Tools & Technologies",
      items: ["Asana / Jira / Trello", "Microsoft Excel & PowerPoint", "Google Workspace", "SQL (Basic)", "Slack / Teams"]
    },
    {
      id: "skill-3",
      category: "Methodologies & Soft Skills",
      items: ["Agile (Scrum / Kanban)", "Cross-Functional Collaboration", "Stakeholder Communication", "Problem Solving", "Team Leadership"]
    }
  ],
  projects: [
    {
      id: "proj-1",
      title: "Digital Workflow Migration",
      role: "Project Leader",
      technologies: ["Asana", "Jira", "Miro", "Slack"],
      description: [
        "Directed the successful transition of 200+ employees to a modern unified collaboration suite, finishing 2 weeks ahead of schedule.",
        "Conducted company-wide workshops and training sessions, which accelerated tool adoption rates to 95% within the first month."
      ],
      url: "https://example.com/project-workflow"
    },
    {
      id: "proj-2",
      title: "Operational Cost Reduction Plan",
      role: "Lead Analyst",
      technologies: ["Excel", "Tableau", "SQL", "Google Analytics"],
      description: [
        "Analyzed department-wide procurement patterns and designed a lean resource allocation model to eliminate repetitive licenses.",
        "Identified key operational redundancies, ultimately saving the organization over $45,000 annually in recurring SaaS expenses."
      ],
      url: "https://example.com/project-cost-savings"
    }
  ],
  certifications: [
    {
      id: "cert-1",
      name: "Project Management Professional (PMP)",
      issuer: "Project Management Institute (PMI)",
      date: "2023-08"
    },
    {
      id: "cert-2",
      name: "Certified ScrumMaster (CSM)",
      issuer: "Scrum Alliance",
      date: "2022-11"
    }
  ],
  languages: [
    {
      id: "lang-1",
      name: "English",
      proficiency: "Native"
    },
    {
      id: "lang-2",
      name: "Spanish",
      proficiency: "Conversational"
    }
  ],
  achievements: [
    "Received the 'Excellence in Leadership' Award at Apex Enterprise Solutions (2024) for leading high-priority client campaigns.",
    "First place winner at Regional Case Study Competition (2023) focused on sustainable corporate growth strategies.",
    "Guest speaker at Local Business Accelerator workshops, teaching agile frameworks to 100+ aspiring startup founders."
  ],
  organizations: [
    {
      id: "org-1",
      organization: "State Young Professionals Association",
      role: "Local Chapter Secretary",
      location: "Austin, TX",
      startDate: "2022-01",
      endDate: "",
      current: true,
      description: [
        "Organized monthly networking events and business workshops for a growing membership of 500+ local professionals.",
        "Launched a community-focused mentorship program connecting recent university graduates with industry managers."
      ]
    },
    {
      id: "org-2",
      organization: "Community Food Bank Initiative",
      role: "Volunteer Operations Lead",
      location: "Austin, TX",
      startDate: "2020-05",
      endDate: "2021-12",
      current: false,
      description: [
        "Coordinated logistics and distribution streams for food delivery channels serving over 2,000 families in need monthly."
      ]
    }
  ],
  sectionOrder: ["summary", "experience", "education", "skills", "projects", "certifications", "languages", "achievements", "organizations"]
};
