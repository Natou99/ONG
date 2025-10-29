import { useEffect, useState } from 'react';
import { MapPin, Maximize2 } from 'lucide-react';
import { api } from '../lib/api';

interface Project {
  id: string;
  ngo?: string;
  ngo_name?: string;
  title: string;
  description?: string;
  domain?: string;
  country: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  start_date?: string;
  end_date?: string;
  budget?: number;
  status: 'planned' | 'ongoing' | 'completed';
  images?: any[];
  documents?: any[];
  partners?: any[];
  created_by?: string;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export default function Localization() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const data = await api.getProjects();
      
      // Filtrer les projets qui ont des coordonnées GPS et convertir en nombres
      const projectsWithLocation = (data || []).filter(
        (project: Project) => project.latitude != null && project.longitude != null
      ).map((project: Project) => ({
        ...project,
        // Convertir les coordonnées en nombres
        latitude: typeof project.latitude === 'string' ? parseFloat(project.latitude) : project.latitude,
        longitude: typeof project.longitude === 'string' ? parseFloat(project.longitude) : project.longitude
      }));
      
      setProjects(projectsWithLocation);
      
      // Sélectionner le premier projet par défaut s'il y en a
      if (projectsWithLocation.length > 0) {
        setSelectedProject(projectsWithLocation[0]);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
      setError('Erreur lors du chargement des projets');
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'planned': 'Planifié',
      'ongoing': 'En cours',
      'completed': 'Terminé'
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'planned': 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400',
      'ongoing': 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400',
      'completed': 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400'
    };
    return colors[status] || 'bg-gray-100 text-gray-600 dark:bg-gray-900 dark:text-gray-400';
  };

  // Fonction pour formater les coordonnées
  const formatCoordinate = (coord: number | string | undefined): string => {
    if (coord == null) return 'N/A';
    
    const num = typeof coord === 'string' ? parseFloat(coord) : coord;
    if (isNaN(num)) return 'N/A';
    
    return num.toFixed(6);
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Localisation des Projets</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Carte interactive des projets environnementaux à travers le monde
          </p>
        </div>
        <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 px-6 py-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Localisation des Projets</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Carte interactive des projets environnementaux à travers le monde
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="aspect-video bg-gradient-to-br from-green-100 to-blue-100 dark:from-gray-700 dark:to-gray-600 rounded-xl flex items-center justify-center relative overflow-hidden border-2 border-dashed border-green-300 dark:border-green-700">
            <div className="absolute inset-0 opacity-20">
              <div className="w-full h-full" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }} />
            </div>
            
            {projects.length > 0 ? (
              <div className="relative text-center z-10">
                <MapPin className="mx-auto text-green-600 mb-4" size={48} />
                <p className="text-gray-700 dark:text-gray-300 font-medium text-lg">
                  Carte Interactive des Projets
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {projects.length} projet{projects.length > 1 ? 's' : ''} géolocalisé{projects.length > 1 ? 's' : ''}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400 rounded-full text-sm">
                    {projects.filter(p => p.status === 'planned').length} Planifié(s)
                  </span>
                  <span className="px-3 py-1 bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400 rounded-full text-sm">
                    {projects.filter(p => p.status === 'ongoing').length} En cours
                  </span>
                  <span className="px-3 py-1 bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400 rounded-full text-sm">
                    {projects.filter(p => p.status === 'completed').length} Terminé(s)
                  </span>
                </div>
              </div>
            ) : (
              <div className="relative text-center z-10">
                <MapPin className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-500 dark:text-gray-400 font-medium">
                  {loading ? 'Chargement...' : 'Aucun projet géolocalisé'}
                </p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                  {loading ? 'Recherche des projets...' : 'Ajoutez des coordonnées GPS aux projets pour les voir sur la carte'}
                </p>
              </div>
            )}
          </div>

          {selectedProject && (
            <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{selectedProject.title}</h3>
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                {selectedProject.description || 'Aucune description disponible'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <MapPin size={16} className="text-green-600 flex-shrink-0" />
                  <span className="text-gray-600 dark:text-gray-400">
                    {selectedProject.country}
                    {selectedProject.region && `, ${selectedProject.region}`}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedProject.status)}`}>
                    {getStatusLabel(selectedProject.status)}
                  </span>
                </div>
                {selectedProject.latitude && selectedProject.longitude && (
                  <>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Lat: {formatCoordinate(selectedProject.latitude)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Lon: {formatCoordinate(selectedProject.longitude)}
                    </div>
                  </>
                )}
                {selectedProject.ngo_name && (
                  <div className="md:col-span-2 text-sm text-gray-600 dark:text-gray-400">
                    ONG: {selectedProject.ngo_name}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Projets Géolocalisés</h2>
            <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded-full text-sm font-medium">
              {projects.length}
            </span>
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">Chargement des projets...</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {projects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className={`w-full text-left p-4 rounded-lg transition-all duration-200 ${
                    selectedProject?.id === project.id
                      ? 'bg-green-100 dark:bg-green-900 ring-2 ring-green-600 shadow-lg'
                      : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-md hover:shadow-lg'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-left pr-2">
                      {project.title}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${getStatusColor(project.status)}`}>
                      {getStatusLabel(project.status)}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                    <MapPin size={14} className="mr-1 flex-shrink-0" />
                    <span className="truncate">
                      {project.country}
                      {project.region && `, ${project.region}`}
                    </span>
                  </div>
                  
                  {project.latitude && project.longitude && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      📍 {formatCoordinate(project.latitude)}, {formatCoordinate(project.longitude)}
                    </div>
                  )}
                  
                  {project.ngo_name && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      🏢 {project.ngo_name}
                    </div>
                  )}
                </button>
              ))}

              {projects.length === 0 && (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <MapPin className="mx-auto mb-4 text-gray-400" size={48} />
                  <p className="font-medium">Aucun projet géolocalisé</p>
                  <p className="text-sm mt-2">
                    Les projets avec des coordonnées GPS apparaîtront ici
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}