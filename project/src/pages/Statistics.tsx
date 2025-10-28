import { useEffect, useState } from 'react';
import { BarChart3, PieChart, TrendingUp, Download, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function Statistics() {
  const [stats, setStats] = useState({
    totalNgos: 0,
    totalProjects: 0,
    projectsByStatus: { planned: 0, ongoing: 0, completed: 0 },
    projectsByCountry: {} as Record<string, number>,
    ngosByCountry: {} as Record<string, number>,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setError('');
      
      // Charger les données séparément car l'endpoint statistics est réservé aux admins
      const [ngosData, projectsData] = await Promise.all([
        api.getNGOs(),
        api.getProjects()
      ]);

      // Compter les projets par statut
      const statusCounts = { planned: 0, ongoing: 0, completed: 0 };
      const projectCountries: Record<string, number> = {};
      const ngoCountries: Record<string, number> = {};

      projectsData?.forEach((p: any) => {
        if (p.status) statusCounts[p.status as keyof typeof statusCounts]++;
        if (p.country) projectCountries[p.country] = (projectCountries[p.country] || 0) + 1;
      });

      ngosData?.forEach((n: any) => {
        if (n.country) ngoCountries[n.country] = (ngoCountries[n.country] || 0) + 1;
      });

      setStats({
        totalNgos: ngosData?.length || 0,
        totalProjects: projectsData?.length || 0,
        projectsByStatus: statusCounts,
        projectsByCountry: projectCountries,
        ngosByCountry: ngoCountries,
      });
    } catch (error: any) {
      console.error('Error loading statistics:', error);
      if (error.message?.includes('403') || error.message?.includes('Forbidden')) {
        setError('Accès non autorisé aux statistiques détaillées');
      } else {
        setError('Erreur lors du chargement des statistiques');
      }
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    const data = JSON.stringify(stats, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'statistiques-ga.json';
    a.click();
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto" />
      </div>
    );
  }

  if (error && !stats.totalNgos && !stats.totalProjects) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto text-red-500 mb-4" size={64} />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Accès Restreint</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <p className="text-gray-500 dark:text-gray-500 text-sm">
          Seuls les administrateurs ont accès aux statistiques détaillées.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Statistiques</h1>
          <p className="text-gray-600 dark:text-gray-400">Analyse des données environnementales</p>
          {error && (
            <div className="flex items-center mt-2 text-amber-600 dark:text-amber-400 text-sm">
              <AlertCircle size={16} className="mr-2" />
              {error}
            </div>
          )}
        </div>
        <button
          onClick={exportData}
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
        >
          <Download size={20} />
          <span>Exporter</span>
        </button>
      </div>

      {error && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6">
          <div className="flex items-center text-amber-800 dark:text-amber-300">
            <AlertCircle size={20} className="mr-2" />
            <span className="font-semibold">Information</span>
          </div>
          <p className="text-amber-700 dark:text-amber-400 mt-2">
            {error} Les statistiques affichées sont basées sur les données accessibles.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl p-6 shadow-lg">
          <BarChart3 className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.totalNgos}</h3>
          <p className="text-green-100">ONG Enregistrées</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 shadow-lg">
          <TrendingUp className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.totalProjects}</h3>
          <p className="text-blue-100">Projets Totaux</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-2xl p-6 shadow-lg">
          <PieChart className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.projectsByStatus.ongoing}</h3>
          <p className="text-emerald-100">Projets en Cours</p>
        </div>

        <div className="bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-2xl p-6 shadow-lg">
          <BarChart3 className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.projectsByStatus.completed}</h3>
          <p className="text-teal-100">Projets Complétés</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Projets par Statut</h2>
          <div className="space-y-4">
            {Object.entries(stats.projectsByStatus).map(([status, count]) => {
              const percentage = stats.totalProjects > 0 ? (count / stats.totalProjects) * 100 : 0;
              const colors = {
                planned: 'bg-yellow-500',
                ongoing: 'bg-blue-500',
                completed: 'bg-green-500',
              };

              const statusLabels = {
                planned: 'Planifié',
                ongoing: 'En cours',
                completed: 'Complété'
              };

              return (
                <div key={status}>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700 dark:text-gray-300">
                      {statusLabels[status as keyof typeof statusLabels]}
                    </span>
                    <span className="text-gray-900 dark:text-white font-bold">{count}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className={`${colors[status as keyof typeof colors]} h-3 rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Projets par Pays</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {Object.entries(stats.projectsByCountry)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 10) // Limiter à 10 pays pour éviter une liste trop longue
              .map(([country, count]) => (
                <div key={country} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="text-gray-900 dark:text-white">{country}</span>
                  <span className="px-3 py-1 bg-green-600 text-white rounded-full font-bold">{count}</span>
                </div>
              ))}
            {Object.keys(stats.projectsByCountry).length === 0 && (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">Aucune donnée disponible</p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">ONG par Pays</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {Object.entries(stats.ngosByCountry)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 10) // Limiter à 10 pays pour éviter une liste trop longue
              .map(([country, count]) => (
                <div key={country} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="text-gray-900 dark:text-white">{country}</span>
                  <span className="px-3 py-1 bg-blue-600 text-white rounded-full font-bold">{count}</span>
                </div>
              ))}
            {Object.keys(stats.ngosByCountry).length === 0 && (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">Aucune donnée disponible</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}