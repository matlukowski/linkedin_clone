const API_BASE_URL = "/api";

export interface ProfileViewCount {
  userId: string;
  viewCount: number;
  message: string;
}

export interface ProfileViewer {
  id: string;
  name: string;
  avatar: string | null;
  title: string | null;
}

export interface RecentProfileView {
  viewedAt: string;
  viewer: ProfileViewer;
}

export interface RecentViewersResponse {
  userId: string;
  totalViews: number;
  recentViewers: RecentProfileView[];
}

export class ProfileViewService {
  // Record a profile view
  static async recordProfileView(profileOwnerId: string, token: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/profile-views`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ profileOwnerId }),
      });

      if (!response.ok) {
        throw new Error("Failed to record profile view");
      }
    } catch (error) {
      console.error("Error recording profile view:", error);
      // Don't throw error to avoid disrupting user experience
    }
  }

  // Get profile view count for a user
  static async getProfileViewCount(userId: string): Promise<number> {
    try {
      const response = await fetch(`${API_BASE_URL}/profile-views/count/${userId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch profile view count");
      }

      const data: ProfileViewCount = await response.json();
      return data.viewCount;
    } catch (error) {
      console.error("Error fetching profile view count:", error);
      return 0; // Return 0 on error
    }
  }

  // Get recent profile viewers
  static async getRecentViewers(userId: string, limit = 10): Promise<RecentViewersResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/profile-views/recent/${userId}?limit=${limit}`);

      if (!response.ok) {
        throw new Error("Failed to fetch recent viewers");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching recent viewers:", error);
      return {
        userId,
        totalViews: 0,
        recentViewers: [],
      };
    }
  }
}