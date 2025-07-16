import React, { useState } from "react";
import { useExperiences } from "../../hooks/useExperiences";
import AddExperienceModal from "../experience/AddExperienceModal";
import type { CreateExperienceInput } from "../../services/experienceService";

const Experience: React.FC = () => {
  const { experiences, loading, error, createExperience, deleteExperience } = useExperiences();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddExperience = async (experienceData: CreateExperienceInput) => {
    setIsSubmitting(true);
    try {
      await createExperience(experienceData);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to add experience:', error);
      alert('Nie udało się dodać doświadczenia. Spróbuj ponownie.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExperience = async (id: string) => {
    if (window.confirm('Czy na pewno chcesz usunąć to doświadczenie?')) {
      try {
        await deleteExperience(id);
      } catch (error) {
        console.error('Failed to delete experience:', error);
        alert('Nie udało się usunąć doświadczenia. Spróbuj ponownie.');
      }
    }
  };

  if (loading) {
    return (
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Doświadczenie</h2>
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Doświadczenie</h2>
        <div className="text-red-600 text-center py-4">
          Błąd: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Doświadczenie</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
        >
          Dodaj doświadczenie
        </button>
      </div>
      
      {experiences.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>Brak dodanych doświadczeń</p>
          <p className="text-sm mt-2">Kliknij "Dodaj doświadczenie" aby dodać pierwsze doświadczenie</p>
        </div>
      ) : (
        <div className="space-y-6">
          {experiences.map((exp) => (
            <div key={exp._id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <img
                src={exp.logo || `https://ui-avatars.com/api/?name=${exp.company.charAt(0)}&background=0066cc&color=fff&size=48`}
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
              <button
                onClick={() => handleDeleteExperience(exp._id)}
                className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-50 transition-colors"
                title="Usuń doświadczenie"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <AddExperienceModal
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddExperience}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
};

export default Experience;