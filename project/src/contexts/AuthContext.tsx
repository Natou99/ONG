import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, User, Profile } from '../lib/api';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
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
      updateAuthState(userData);
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour mettre à jour l'état d'authentification
  const updateAuthState = (userData: User) => {
    const profileData: Profile = {
      ...userData,
      full_name: `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || userData.username || userData.email,
    };
    
    setUser(userData);
    setProfile(profileData);
  };

  const signIn = async (email: string, password: string) => {
    try {
      const userData = await api.login(email, password);
      updateAuthState(userData); // Utiliser la fonction de mise à jour
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const [firstName, ...lastNameParts] = fullName.split(' ');
      const lastName = lastNameParts.join(' ') || '';
      
      const baseUsername = email.split('@')[0];
      const timestamp = Date.now();
      const username = `${baseUsername}_${timestamp}`;
      
      const userData = await api.register({
        email,
        password,
        username: username,
        first_name: firstName,
        last_name: lastName,
        role: 'user'
      });
      
      updateAuthState(userData); // Utiliser la fonction de mise à jour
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

  const refreshUser = async () => {
    try {
      const userData = await api.getCurrentUser();
      updateAuthState(userData); // Utiliser la fonction de mise à jour
      return userData;
    } catch (error) {
      console.error('Error refreshing user:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    refreshUser,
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