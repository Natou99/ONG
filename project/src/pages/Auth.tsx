import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Leaf } from 'lucide-react';

export default function Auth({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [isSignIn, setIsSignIn] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const { t } = useTheme();

  // Fonction pour traduire les messages d'erreur
  const getErrorMessage = (error: any): string => {
    const message = error.message || '';
    
    if (message.includes('Invalid credentials')) {
      return 'Email ou mot de passe incorrect';
    }
    
    if (message.includes('email') && message.includes('already exists')) {
      return 'Un compte avec cet email existe déjà';
    }
    
    if (message.includes('password') && message.includes('too short')) {
      return 'Le mot de passe doit contenir au moins 6 caractères';
    }
    
    if (message.includes('email') && message.includes('required')) {
      return 'L\'email est requis';
    }
    
    if (message.includes('username') && message.includes('already exists')) {
      return 'Ce nom d\'utilisateur est déjà pris';
    }
    
    // Messages d'erreur génériques
    if (message.includes('Unable to log in')) {
      return 'Impossible de se connecter. Vérifiez vos identifiants';
    }
    
    if (message.includes('User not found')) {
      return 'Aucun compte trouvé avec cet email';
    }
    
    // Pour l'inscription
    if (!isSignIn) {
      if (message.includes('email') || message.includes('Email')) {
        return 'Email invalide ou déjà utilisé';
      }
      if (message.includes('password')) {
        return 'Le mot de passe doit contenir au moins 6 caractères';
      }
    }
    
    // Message par défaut
    return 'Une erreur est survenue lors de l\'authentification. Veuillez réessayer.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignIn) {
        await signIn(email, password);
      } else {
        if (!fullName.trim()) {
          setError('Le nom complet est requis');
          setLoading(false);
          return;
        }
        
        if (password.length < 6) {
          setError('Le mot de passe doit contenir au moins 6 caractères');
          setLoading(false);
          return;
        }
        
        await signUp(email, password, fullName);
      }
      onNavigate('home');
    } catch (err: any) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setError('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Leaf className="text-white" size={32} />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {isSignIn ? t('signIn') : t('signUp')}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {isSignIn ? 'Connectez-vous à votre compte' : 'Créez un nouveau compte'}
            </p>
          </div>

          {error && (
            <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 px-4 py-3 rounded-lg mb-6">
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isSignIn && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom Complet *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  placeholder="Entrez votre nom complet"
                  required={!isSignIn}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="votre@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Mot de passe *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="••••••••"
                required
                minLength={6}
              />
              {!isSignIn && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Le mot de passe doit contenir au moins 6 caractères
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Chargement...
                </>
              ) : isSignIn ? t('signIn') : t('signUp')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsSignIn(!isSignIn);
                clearForm();
              }}
              className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium"
            >
              {isSignIn
                ? "Pas encore de compte ? S'inscrire"
                : 'Déjà un compte ? Se connecter'}
            </button>
          </div>

          {isSignIn && (
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Email de test: <span className="font-mono">test@example.com</span>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Mot de passe: <span className="font-mono">password123</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}