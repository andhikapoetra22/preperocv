export interface CustomContactField {
  id: string;
  label: string;
  value: string;
}

export interface PersonalData {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  showContactIcons?: boolean;
  customFields?: CustomContactField[];
}

export interface WorkExperience {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface Education {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  gpaOrDetails: string;
}

export interface SkillCategory {
  id: string;
  category: string;
  items: string[];
}

export interface Project {
  id: string;
  title: string;
  role: string;
  technologies: string[];
  description: string[];
  url: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface Language {
  id: string;
  name: string;
  proficiency: string;
}

export interface OrganizationalExperience {
  id: string;
  organization: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string[];
}

export interface CV {
  id: string;
  name: string;
  updatedAt: string;
  personalData: PersonalData;
  summary: string;
  experience: WorkExperience[];
  education: Education[];
  skills: SkillCategory[];
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
  achievements?: string[];
  organizations?: OrganizationalExperience[];
  sectionOrder?: string[];
}

export interface TailoredSuggestion {
  originalText: string;
  suggestedText: string;
  reasoning: string;
  section: string; // e.g. "summary", "experience[0]", "projects[1]"
  field: string; // e.g. "summary", "bullets[2]"
}

export interface MatchAnalysis {
  matchScore: number; // 0-100
  matchingSkills: string[];
  missingSkills: string[];
  suggestions: TailoredSuggestion[];
  reasoning: string;
}

export interface CoverLetterTemplate {
  id: string;
  name: string;
  content: string;
  company: string;
  role: string;
  industry: string;
}

export interface ProposalTemplate {
  id: string;
  platform: 'Upwork' | 'Fiverr';
  title: string;
  proposalText: string;
  industry: string;
}

export interface MockQuestion {
  id: string;
  question: string;
  bestPracticeTip: string;
}

export interface InterviewFeedback {
  score: number; // 0-100
  feedback: string;
  sampleAnswer: string;
}

export type JobType = 'Full-Time' | 'Part-Time' | 'Freelance' | 'Internship';
export type WorkArrangement = 'WFO' | 'WFH' | 'Hybrid' | 'Remote';
export type JobStatus = 'No Update' | 'Applied' | 'HR Interview' | 'Technical Interview' | 'User Interview' | 'Offering' | 'Rejected';

export interface TrackedJob {
  id: string;
  dateApply: string;
  companyName: string;
  jobPosition: string;
  jobPortalUsed: string;
  location: string;
  jobType: JobType;
  workArrangement: WorkArrangement;
  status: JobStatus;
  portalLink: string;
  notes?: string;
}

