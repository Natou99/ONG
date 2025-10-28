import { useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { ArrowRight, Users, TrendingUp, MapPin, Calendar } from 'lucide-react';
import { api, NGO, Project, News } from '../lib/api';

interface HomeProps {
  onNavigate: (page: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [featuredNgos, setFeaturedNgos] = useState<NGO[]>([]);
  const [latestProjects, setLatestProjects] = useState<Project[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTheme();

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      // Charger les données depuis l'API Django
      const [ngosData, projectsData, newsData] = await Promise.all([
        api.getNGOs({ limit: 3 }),
        api.getProjects({ limit: 3 }),
        api.getNews ? api.getNews({ limit: 3 }) : Promise.resolve([])
      ]);

      setFeaturedNgos(ngosData || []);
      setLatestProjects(projectsData || []);
      setNews(newsData || []);
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto" />
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-16 bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
          {t('welcome')}
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
          {t('welcomeSubtitle')}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => onNavigate('search')}
            className="px-8 py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
          >
            <span>Explorer la Plateforme</span>
            <ArrowRight size={20} />
          </button>
          <button
            onClick={() => onNavigate('forms')}
            className="px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-300 dark:border-gray-600"
          >
            S'enregistrer
          </button>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg text-center">
          <Users className="mx-auto text-green-600 mb-4" size={40} />
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {featuredNgos.length}+
          </h3>
          <p className="text-gray-600 dark:text-gray-400">ONG Partenaires</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg text-center">
          <TrendingUp className="mx-auto text-blue-600 mb-4" size={40} />
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {latestProjects.length}+
          </h3>
          <p className="text-gray-600 dark:text-gray-400">Projets Actifs</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg text-center">
          <MapPin className="mx-auto text-teal-600 mb-4" size={40} />
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            15+
          </h3>
          <p className="text-gray-600 dark:text-gray-400">Pays Couverts</p>
        </div>
      </section>

      {/* Featured NGOs */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">ONG en Vedette</h2>
          <button
            onClick={() => onNavigate('ngos')}
            className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-semibold flex items-center space-x-2"
          >
            <span>Voir toutes</span>
            <ArrowRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredNgos.map((ngo) => (
            <div
              key={ngo.id}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center space-x-4 mb-4">
                {ngo.logo_url ? (
                  <img src={ngo.logo_url} alt={ngo.name} className="w-16 h-16 rounded-lg object-cover" />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                    {ngo.acronym?.substring(0, 2) || ngo.name.substring(0, 2)}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{ngo.name}</h3>
                  {ngo.acronym && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">({ngo.acronym})</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <MapPin size={16} className="mr-2" />
                  {ngo.country}
                </div>
                {ngo.domain && (
                  <span className="inline-block px-3 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 text-sm rounded-full">
                    {ngo.domain}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Projects */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{t('featuredProjects')}</h2>
          <button
            onClick={() => onNavigate('search')}
            className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-semibold flex items-center space-x-2"
          >
            <span>Voir tous les projets</span>
            <ArrowRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestProjects.map((project) => (
            <div
              key={project.id}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{project.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                {project.description || 'Projet environnemental en cours de réalisation.'}
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center text-gray-600 dark:text-gray-400">
                    <MapPin size={16} className="mr-2" />
                    {project.country}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    project.status === 'completed' 
                      ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400'
                      : project.status === 'ongoing'
                      ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400'
                      : 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400'
                  }`}>
                    {project.status}
                  </span>
                </div>
                {project.start_date && (
                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <Calendar size={16} className="mr-2" />
                    Début: {new Date(project.start_date).toLocaleDateString('fr-FR')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest News */}
      {news.length > 0 && (
        <section>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">{t('latestNews')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{item.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                    {item.excerpt || item.content.substring(0, 150)}...
                  </p>
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>{new Date(item.created_at).toLocaleDateString('fr-FR')}</span>
                    <span className="capitalize">{item.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}