
const SKILL_ALIASES = {
  Java: ["Java"],
  "Spring Boot": ["Spring Boot", "SpringBoot"],
  Microservices: ["Microservices", "Microservice Architecture"],
  "REST API": [
    "REST API",
    "REST APIs",
    "RESTful API",
    "RESTful APIs",
    "RESTful Services"
  ],
  SQL: ["SQL", "Structured Query Language"],
  Hibernate: ["Hibernate", "JPA"],
  Git: ["Git", "GitHub", "GitLab"],
  Angular: ["Angular", "AngularJS"],
  JavaScript: ["JavaScript", "JS"],
  MySQL: ["MySQL", "My SQL"],
  Kafka: ["Kafka", "Apache Kafka"],
  Docker: ["Docker", "Docker Containers"],
  AWS: ["AWS", "Amazon Web Services"],
  React: ["React", "ReactJS", "React.js"],
  "Spring Security": ["Spring Security"],
  JWT: ["JWT", "JSON Web Token", "JSON Web Tokens"],
  TypeScript: ["TypeScript", "TS"],
  Vue: ["Vue", "Vue.js", "VueJS"],
  ".NET": [".NET", "ASP.NET", "ASP.NET Core"],
  "C#": ["C#", "C Sharp"]
};

function normalizeText(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9+#.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSkillVariants(skill) {
  const normalizedSkill = normalizeText(skill);

  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    const variants = [canonical, ...aliases];

    if (
      variants.some(
        variant => normalizeText(variant) === normalizedSkill
      )
    ) {
      return variants;
    }
  }

  return [skill];
}

function containsSkill(resume, skill) {
  const normalizedResume = ` ${normalizeText(resume)} `;

  return getSkillVariants(skill).some(variant => {
    const normalizedVariant = normalizeText(variant);

    return normalizedVariant &&
      normalizedResume.includes(` ${normalizedVariant} `);
  });
}

export function calculateJobMatch(resumeText = "", job) {
  const skills = Array.isArray(job.skills) ? job.skills : [];

  const matchedSkills = skills.filter(skill =>
    containsSkill(resumeText, skill)
  );

  const missingSkills = skills.filter(skill =>
    !containsSkill(resumeText, skill)
  );

  const score = skills.length
    ? Math.round((matchedSkills.length / skills.length) * 100)
    : 0;

  return {
    ...job,
    matchScore: score,
    matchedSkills,
    missingSkills
  };
}

export function matchJobs(resumeText = "", jobs = []) {
  if (!Array.isArray(jobs)) return [];

  return jobs
    .map(job => calculateJobMatch(resumeText, job))
    .sort((a, b) => b.matchScore - a.matchScore);
}
