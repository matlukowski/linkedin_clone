// frontend/src/hooks/useUserSync.ts
import { useUser } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { UserService } from "../services/userService";

interface MongoUser {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
  role?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export const useUserSync = () => {
  const { user, isLoaded, isSignedIn } = useUser();
  const [mongoUser, setMongoUser] = useState<MongoUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const syncUser = async () => {
      if (!isLoaded || !isSignedIn || !user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Sprawdź czy użytkownik istnieje
        let mongoUser = await UserService.getUserByClerkId(user.id);

        if (!mongoUser) {
          // Utwórz nowego użytkownika
          mongoUser = await UserService.createUser({
            clerkId: user.id,
            email: user.emailAddresses[0]?.emailAddress || "",
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            imageUrl: user.imageUrl || "",
          });
        }

        setMongoUser(mongoUser);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Nieznany błąd");
      } finally {
        setLoading(false);
      }
    };

    syncUser();
  }, [user, isLoaded, isSignedIn]);

  const refreshUser = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const updatedUser = await UserService.getUserByClerkId(user.id);
      console.log('Refreshed user data:', updatedUser);
      setMongoUser(updatedUser);
    } catch (err) {
      console.error('Error refreshing user:', err);
      setError(err instanceof Error ? err.message : "Nieznany błąd");
    } finally {
      setLoading(false);
    }
  };

  return { mongoUser, loading, error, refreshUser };
};
