
const technicalSkills = [
  "Java",
  "Spring Boot",
  "Spring Security",
  "Microservices",
  "REST API",
  "Hibernate",
  "JPA",
  "SQL",
  "MySQL",
  "PostgreSQL",
  "MongoDB",
  "Angular",
  "React",
  "JavaScript",
  "TypeScript",
  "HTML",
  "CSS",
  "Git",
  "Docker",
  "Kubernetes",
  "AWS",
  "Kafka",
  "JUnit",
  "Mockito",
  "Maven",
  "Jenkins",
  "CI/CD",
  "Agile",
  "Vue.js",
  "C#",
  "ASP.NET Core"
];

export function analyzeResume(text) {
  const resumeText = text.toLowerCase();

  const matchedSkills = technicalSkills.filter(skill =>
    resumeText.includes(skill.toLowerCase())
  );

  const missingSkills = technicalSkills.filter(skill =>
    !resumeText.includes(skill.toLowerCase())
  );

  const score = Math.round(
    (matchedSkills.length / technicalSkills.length) * 100
  );

  return {
    score,
    matchedSkills,
    missingSkills
  };
}
