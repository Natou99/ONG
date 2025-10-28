import { useState, useEffect } from 'react';
import { Search as SearchIcon, Filter, MapPin, Calendar } from 'lucide-react';
import { api, NGO, Project } from '../lib/api';

export default function Search() {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'ngos' | 'projects'>('all');
  const [country, setCountry] = useState('');
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);

  // Remplacer les appels Supabase par des appels API
  const handleSearch = async () => {
    setLoading(true);
    try {
      if (searchType === 'all' || searchType === 'ngos') {
        const ngoData = await api.getNGOs({ search: query, country });
        setNgos(ngoData);
      }

      if (searchType === 'all' || searchType === 'projects') {
        const projectData = await api.getProjects({ search: query, country });
        setProjects(projectData);
      }
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query || country) {
      const timer = setTimeout(() => {
        handleSearch();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [query, country, searchType]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Recherche Avancée</h1>

        <div className="space-y-4">
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par nom, domaine, description..."
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value as any)}
              className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
            >
              <option value="all">Tout</option>
              <option value="ngos">ONG uniquement</option>
              <option value="projects">Projets uniquement</option>
            </select>

            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Pays"
              className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
            />

            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all shadow-lg"
            >
              <Filter className="inline mr-2" size={18} />
              Filtrer
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto" />
        </div>
      ) : (
        <div className="space-y-8">
          {(searchType === 'all' || searchType === 'ngos') && ngos.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">ONG ({ngos.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {ngos.map((ngo) => (
                  <div
                    key={ngo.id}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-start space-x-4">
                      {ngo.logo_url ? (
                        <img src={ngo.logo_url} alt={ngo.name} className="w-16 h-16 rounded-lg object-cover" />
                      ) : (
                        <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                          {ngo.acronym?.substring(0, 2) || ngo.name.substring(0, 2)}
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{ngo.name}</h3>
                        {ngo.acronym && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">({ngo.acronym})</p>
                        )}
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center">
                            <MapPin size={14} className="mr-1" />
                            {ngo.country}
                          </span>
                          {ngo.domain && (
                            <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded">
                              {ngo.domain}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(searchType === 'all' || searchType === 'projects') && projects.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Projets ({projects.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{project.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                      {project.description || 'Projet environnemental'}
                    </p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center text-gray-600 dark:text-gray-400">
                          <MapPin size={14} className="mr-1" />
                          {project.country}
                        </span>
                        <span className={`px-2 py-1 rounded ${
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
                          <Calendar size={14} className="mr-1" />
                          {new Date(project.start_date).toLocaleDateString('fr-FR')}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && ngos.length === 0 && projects.length === 0 && (query || country) && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              Aucun résultat trouvé pour votre recherche
            </div>
          )}
        </div>
      )}
    </div>
  );
}