import { ReactNode, useState } from 'react';
import { Menu, X, Globe, Moon, Sun, LogOut, User, Settings } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, language, toggleTheme, setLanguage, t } = useTheme();
  const { user, profile, signOut } = useAuth();

  const menuItems = [
    { id: 'home', label: t('home') },
    { id: 'search', label: t('search') },
    { id: 'discussions', label: t('discussions') },
    { id: 'ngos', label: t('ngos') },
    { id: 'tools', label: t('tools') },
    { id: 'statistics', label: t('statistics') },
    { id: 'localization', label: t('localization') },
    { id: 'forms', label: t('forms') },
    { id: 'vip', label: t('vip') },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-green-900 transition-colors duration-300">
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('home')}>
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">GA</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-green-700 dark:text-green-400">Gouvernance Améliorée</h1>
                <p className="text-xs text-gray-600 dark:text-gray-400">Environmental Governance</p>
              </div>
            </div>

            <nav className="hidden lg:flex items-center space-x-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                    currentPage === item.id
                      ? 'bg-green-600 text-white shadow-lg'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center space-x-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
              </button>

              <button
                onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center space-x-1"
              >
                <Globe size={20} />
                <span className="text-sm font-medium">{language.toUpperCase()}</span>
              </button>

              {user ? (
                <div className="flex items-center space-x-2">
                  {profile?.role === 'admin' && (
                    <button
                      onClick={() => onNavigate('admin')}
                      className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-400 transition-colors"
                      aria-label="Admin"
                    >
                      <Settings size={20} />
                    </button>
                  )}
                  <button
                    onClick={() => onNavigate('profile')}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Profile"
                  >
                    <User size={20} />
                  </button>
                  <button
                    onClick={signOut}
                    className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900 text-red-600 dark:text-red-400 transition-colors"
                    aria-label="Sign out"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onNavigate('auth')}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {t('signIn')}
                </button>
              )}

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav className="lg:hidden py-4 border-t dark:border-gray-700">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`block w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'bg-green-600 text-white'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">{children}</main>

      <footer className="bg-gradient-to-r from-green-700 via-green-600 to-blue-700 text-white py-8 mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-4">Gouvernance Améliorée (G.A)</h3>
              <p className="text-sm text-green-100">
                Plateforme dédiée à la gouvernance environnementale et à la promotion des activités des ONG.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">{t('contact')}</h4>
              <p className="text-sm text-green-100">Email: contact@ga-gov.org</p>
              <p className="text-sm text-green-100">Tel: +243 XXX XXX XXX</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Liens Rapides</h4>
              <div className="space-y-2">
                <button
                  onClick={() => onNavigate('home')}
                  className="block text-sm text-green-100 hover:text-white transition-colors"
                >
                  {t('home')}
                </button>
                <button
                  onClick={() => onNavigate('ngos')}
                  className="block text-sm text-green-100 hover:text-white transition-colors"
                >
                  {t('ngos')}
                </button>
                <button
                  onClick={() => onNavigate('projects')}
                  className="block text-sm text-green-100 hover:text-white transition-colors"
                >
                  {t('projects')}
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-green-600 mt-6 pt-6 text-center text-sm text-green-100">
            © 2025 Gouvernance Améliorée. {t('allRightsReserved')}
          </div>
        </div>
      </footer>
    </div>
  );
}
