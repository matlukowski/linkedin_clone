import React from "react";

interface ExperienceItem {
  id: string;
  position: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string | null;
  description: string;
  logo?: string;
}

const Experience: React.FC = () => {
  const experiences: ExperienceItem[] = [
    {
      id: "1",
      position: "Senior Full Stack Developer",
      company: "TechCorp Solutions",
      location: "Wrocław, Polska",
      startDate: "Sty 2023",
      endDate: null,
      description: "Prowadzę zespół programistów przy tworzeniu aplikacji SaaS. Odpowiadam za architekturę systemów, implementację funkcjonalności w React/Node.js oraz mentoring junior developerów.",
      logo: "https://ui-avatars.com/api/?name=TC&background=0066cc&color=fff&size=48"
    },
    {
      id: "2",
      position: "Full Stack Developer",
      company: "StartupLab",
      location: "Warszawa, Polska",
      startDate: "Mar 2021",
      endDate: "Gru 2022",
      description: "Rozwijałem aplikacje webowe wykorzystując React, TypeScript i MongoDB. Współpracowałem z zespołem UX/UI przy tworzeniu intuicyjnych interfejsów użytkownika.",
      logo: "https://ui-avatars.com/api/?name=SL&background=16a34a&color=fff&size=48"
    },
    {
      id: "3",
      position: "Frontend Developer",
      company: "WebDesign Studio",
      location: "Kraków, Polska",
      startDate: "Wrz 2019",
      endDate: "Feb 2021",
      description: "Tworzyłem responsywne strony internetowe i aplikacje webowe. Specjalizowałem się w JavaScript, React oraz optimalizacji wydajności aplikacji.",
      logo: "https://ui-avatars.com/api/?name=WD&background=dc2626&color=fff&size=48"
    },
    {
      id: "4",
      position: "Junior Web Developer",
      company: "Digital Agency",
      location: "Poznań, Polska",
      startDate: "Cze 2018",
      endDate: "Sie 2019",
      description: "Rozpocząłem karierę jako junior developer, pracując nad projektami e-commerce i stronami firmowymi. Zdobywałem doświadczenie w HTML, CSS, JavaScript i PHP.",
      logo: "https://ui-avatars.com/api/?name=DA&background=7c3aed&color=fff&size=48"
    }
  ];

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Doświadczenie</h2>
      <div className="space-y-6">
        {experiences.map((exp) => (
          <div key={exp.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <img
              src={exp.logo}
              alt={exp.company}
              className="w-12 h-12 rounded-lg flex-shrink-0"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{exp.position}</h3>
              <p className="text-gray-700 font-medium">{exp.company}</p>
              <p className="text-sm text-gray-500 mb-2">
                {exp.location} • {exp.startDate} - {exp.endDate || "Obecnie"}
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                {exp.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Experience;