import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark';
type Language = 'fr' | 'en';

interface ThemeContextType {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  fr: {
    home: 'Accueil',
    search: 'Recherche',
    discussions: 'Discussions',
    ngos: 'Identité des ONG',
    tools: 'Outils',
    statistics: 'Infos STAT',
    localization: 'Localisation',
    forms: 'Identification',
    vip: 'VIP',
    signIn: 'Connexion',
    signOut: 'Déconnexion',
    signUp: 'Inscription',
    admin: 'Administration',
    dashboard: 'Tableau de bord',
    projects: 'Projets',
    news: 'Actualités',
    welcome: 'Bienvenue sur Gouvernance Améliorée',
    welcomeSubtitle: 'Plateforme de gouvernance environnementale et de promotion des ONG',
    latestNews: 'Dernières Actualités',
    featuredProjects: 'Projets en Vedette',
    aboutUs: 'À Propos',
    contact: 'Contact',
    allRightsReserved: 'Tous droits réservés',
  },
  en: {
    home: 'Home',
    search: 'Search',
    discussions: 'Discussions',
    ngos: 'NGO Identity',
    tools: 'Tools',
    statistics: 'Statistics',
    localization: 'Localization',
    forms: 'Registration',
    vip: 'VIP',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    signUp: 'Sign Up',
    admin: 'Administration',
    dashboard: 'Dashboard',
    projects: 'Projects',
    news: 'News',
    welcome: 'Welcome to Improved Governance',
    welcomeSubtitle: 'Environmental governance and NGO promotion platform',
    latestNews: 'Latest News',
    featuredProjects: 'Featured Projects',
    aboutUs: 'About Us',
    contact: 'Contact',
    allRightsReserved: 'All rights reserved',
  },
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [language, setLanguage] = useState<Language>('fr');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedTheme) setTheme(savedTheme);
    if (savedLanguage) setLanguage(savedLanguage);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <ThemeContext.Provider value={{ theme, language, toggleTheme, setLanguage, t }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
