import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, User, Profile } from '../lib/api';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await api.getCurrentUser();
      
      // Transformer les données Django en format Profile
      const profileData: Profile = {
        ...userData,
        full_name: `${userData.first_name} ${userData.last_name}`.trim() || userData.username,
      };
      
      setUser(userData);
      setProfile(profileData);
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const userData = await api.login(email, password);
      
      // Transformer les données Django en format Profile
      const profileData: Profile = {
        ...userData,
        full_name: `${userData.first_name} ${userData.last_name}`.trim() || userData.username,
      };
      
      setUser(userData);
      setProfile(profileData);
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const [firstName, ...lastNameParts] = fullName.split(' ');
      const lastName = lastNameParts.join(' ') || '';
      
      const userData = await api.register({
        email,
        password,
        username: email.split('@')[0], // Générer un username basé sur l'email
        first_name: firstName,
        last_name: lastName,
      });
      
      // Transformer les données Django en format Profile
      const profileData: Profile = {
        ...userData,
        full_name: fullName,
      };
      
      setUser(userData);
      setProfile(profileData);
    } catch (error) {
      console.error('Sign up failed:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setProfile(null);
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}