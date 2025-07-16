// frontend/src/services/userService.ts
const API_BASE_URL = "/api";

export interface CreateUserData {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
}

export class UserService {
  static async createUser(userData: CreateUserData) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error("Failed to create user");
    }

    return response.json();
  }

  static async getUserByClerkId(clerkId: string) {
    const response = await fetch(`${API_BASE_URL}/users/${clerkId}`);

    if (response.status === 404) {
      return null; // User not found
    }

    if (!response.ok) {
      throw new Error("Failed to fetch user");
    }

    return response.json();
  }

  static async updateUser(clerkId: string, userData: Partial<CreateUserData>) {
    const response = await fetch(`${API_BASE_URL}/users/${clerkId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error("Failed to update user");
    }

    return response.json();
  }

  static async uploadProfilePhoto(clerkId: string, file: File) {
    const formData = new FormData();
    formData.append('photo', file);

    const response = await fetch(`${API_BASE_URL}/users/${clerkId}/photo`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to upload photo");
    }

    return response.json();
  }

  static async deleteProfilePhoto(clerkId: string) {
    const response = await fetch(`${API_BASE_URL}/users/${clerkId}/photo`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete photo");
    }

    return response.json();
  }
}
