export interface ExperienceInput {
    role: string;
    company?: string;
    location?: string;
    period?: string;
    bullets?: string[];
}

export interface ProjectInput {
    name: string;
    tech?: string;
    link?: string;
    description?: string;
}

export interface EducationInput {
    degree: string;
    school?: string;
    location?: string;
    period?: string;
    details?: string;
}

export interface SkillInput {
    label: string;
    items?: string;
}

export interface CvPayload {
    username: string;
    fullName: string;
    title?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    website?: string;
    profileImageUrl?: string;
    summary?: string;
    experience?: ExperienceInput[];
    projects?: ProjectInput[];
    education?: EducationInput[];
    skills?: SkillInput[];
}