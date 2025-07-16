import React, { useState, useRef } from "react";
import { X, Upload, Camera, Trash2 } from "lucide-react";
import { UserService } from "../../services/userService";
import { useAuth } from "@clerk/clerk-react";

interface ProfilePhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPhoto?: string;
  onPhotoUpdate: () => void;
}

const ProfilePhotoModal: React.FC<ProfilePhotoModalProps> = ({
  isOpen,
  onClose,
  currentPhoto,
  onPhotoUpdate,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { userId } = useAuth();

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (file.type.startsWith("image/")) {
      if (file.size > 10 * 1024 * 1024) {
        alert("Plik jest za duży. Maksymalny rozmiar to 10MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setPreview(result);
        setSelectedFile(file);
      };
      reader.readAsDataURL(file);
    } else {
      alert("Proszę wybrać plik obrazu");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleConfirm = async () => {
    if (!selectedFile || !userId) return;

    setUploading(true);
    try {
      const result = await UserService.uploadProfilePhoto(userId, selectedFile);
      console.log('Upload result:', result);
      await onPhotoUpdate();
      handleClose();
    } catch (error) {
      console.error("Failed to upload photo:", error);
      alert("Nie udało się przesłać zdjęcia. Spróbuj ponownie.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!userId) return;

    if (confirm("Czy na pewno chcesz usunąć zdjęcie profilowe?")) {
      setUploading(true);
      try {
        await UserService.deleteProfilePhoto(userId);
        onPhotoUpdate();
        handleClose();
      } catch (error) {
        console.error("Failed to delete photo:", error);
        alert("Nie udało się usunąć zdjęcia. Spróbuj ponownie.");
      } finally {
        setUploading(false);
      }
    }
  };

  const handleClose = () => {
    setPreview(null);
    setSelectedFile(null);
    setDragActive(false);
    onClose();
  };

  const displayPhoto = preview || currentPhoto;
  
  // Debug logging
  console.log('ProfilePhotoModal debug:', {
    preview,
    currentPhoto,
    displayPhoto,
    hasFile: !!selectedFile
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn" onClick={!uploading ? handleClose : undefined}>
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 animate-slideIn" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Zdjęcie profilowe</h2>
          <button
            onClick={handleClose}
            disabled={uploading}
            className="text-gray-500 hover:text-gray-700 transition-all duration-200 hover:scale-110 hover:rotate-90 disabled:opacity-50"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {displayPhoto ? (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={displayPhoto}
                  alt="Zdjęcie profilowe"
                  className="w-full h-64 object-cover rounded-lg"
                />
                {preview && (
                  <button
                    onClick={() => {
                      setPreview(null);
                      setSelectedFile(null);
                    }}
                    disabled={uploading}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-all duration-200 hover:scale-110 hover:rotate-90 disabled:opacity-50"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              {selectedFile && (
                <p className="text-sm text-gray-600 text-center">
                  Nowe zdjęcie: {selectedFile.name}
                </p>
              )}
              
              {/* Action buttons for existing photo */}
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 hover:scale-105 hover:shadow-lg disabled:opacity-50"
                >
                  <Camera size={20} className="mr-2" />
                  Zmień zdjęcie
                </button>
                {currentPhoto && !preview && (
                  <button
                    onClick={handleDelete}
                    disabled={uploading}
                    className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 hover:scale-105 hover:shadow-lg disabled:opacity-50"
                  >
                    <Trash2 size={20} className="mr-2" />
                    {uploading ? "Usuwanie..." : "Usuń"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Camera size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">
                Dodaj zdjęcie profilowe
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Przeciągnij i upuść zdjęcie tutaj lub
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 hover:scale-105 hover:shadow-lg disabled:opacity-50"
              >
                <Upload size={20} className="mr-2 transition-transform duration-200" />
                Wybierz plik
              </button>
              <p className="text-sm text-gray-500 mt-2">
                Obsługiwane formaty: JPG, PNG, GIF (max 10MB)
              </p>
            </div>
          )}
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleInputChange}
            disabled={uploading}
            className="hidden"
          />
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-4 border-t">
          <button
            onClick={handleClose}
            disabled={uploading}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:scale-105 disabled:opacity-50"
          >
            Anuluj
          </button>
          {selectedFile && (
            <button
              onClick={handleConfirm}
              disabled={uploading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 hover:scale-105 hover:shadow-lg disabled:opacity-50"
            >
              {uploading ? "Zapisywanie..." : "Zapisz zdjęcie"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePhotoModal;