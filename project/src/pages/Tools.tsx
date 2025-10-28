import { Settings, Languages, Moon, Sun, BookOpen } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function Tools() {
  const { theme, language, toggleTheme, setLanguage } = useTheme();

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Outils de Personnalisation</h1>
        <p className="text-gray-600 dark:text-gray-400">Personnalisez votre expérience sur la plateforme</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <div className="flex items-center space-x-3 mb-6">
            {theme === 'light' ? <Sun className="text-yellow-500" size={32} /> : <Moon className="text-blue-400" size={32} />}
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Thème</h2>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Choisissez entre le mode clair et le mode sombre pour adapter l'interface à vos préférences
          </p>
          <button
            onClick={toggleTheme}
            className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all shadow-lg"
          >
            Basculer vers {theme === 'light' ? 'Mode Sombre' : 'Mode Clair'}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <div className="flex items-center space-x-3 mb-6">
            <Languages className="text-green-600" size={32} />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Langue</h2>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Sélectionnez votre langue préférée pour la navigation sur le site
          </p>
          <div className="space-y-3">
            <button
              onClick={() => setLanguage('fr')}
              className={`w-full px-6 py-4 rounded-lg font-semibold transition-all ${
                language === 'fr'
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Français
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`w-full px-6 py-4 rounded-lg font-semibold transition-all ${
                language === 'en'
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
        <div className="flex items-center space-x-3 mb-6">
          <BookOpen className="text-blue-600" size={32} />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Guide d'Utilisation</h2>
        </div>
        <div className="space-y-4 text-gray-700 dark:text-gray-300">
          <div>
            <h3 className="font-bold text-lg mb-2">Navigation</h3>
            <p>
              Utilisez le menu principal en haut de la page pour accéder aux différentes sections du site. Sur mobile,
              cliquez sur l'icône menu pour afficher toutes les options.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-2">Recherche</h3>
            <p>
              La page Recherche vous permet de trouver des ONG et des projets par nom, pays, domaine d'activité et
              autres critères. Les résultats s'affichent en temps réel au fur et à mesure de votre saisie.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-2">Discussions</h3>
            <p>
              Participez aux discussions avec d'autres membres de la plateforme. Vous devez être connecté pour créer
              des discussions et envoyer des messages.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-2">Formulaires</h3>
            <p>
              Utilisez la section Identification pour enregistrer de nouvelles ONG, ajouter des projets ou inscrire des
              investisseurs. Tous les formulaires nécessitent une connexion.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-2">Statistiques</h3>
            <p>
              Consultez les données agrégées sur les ONG et les projets. Vous pouvez exporter ces données au format
              JSON pour une analyse plus approfondie.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
