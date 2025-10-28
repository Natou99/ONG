import { useEffect, useState } from 'react';
import { Shield, Users, FileText, MessageSquare, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function Admin() {
  const [stats, setStats] = useState({
    users: 0,
    ngos: 0,
    projects: 0,
    discussions: 0,
    news: 0,
  });
  const { profile } = useAuth();

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadStats();
    }
  }, [profile]);

const loadStats = async () => {
  try {
    const statsData = await api.getStatistics();
    setStats({
      users: statsData.users || 0,
      ngos: statsData.ngos || 0,
      projects: statsData.projects || 0,
      discussions: statsData.discussions || 0,
      news: statsData.news || 0,
    });
  } catch (error) {
    console.error('Error loading stats:', error);
  }
};

  if (profile?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <Shield className="mx-auto text-red-400 mb-4" size={64} />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Accès Refusé</h2>
        <p className="text-gray-600 dark:text-gray-400">Vous devez être administrateur pour accéder à cette page</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center space-x-3 mb-4">
          <Shield size={40} />
          <h1 className="text-3xl font-bold">Administration</h1>
        </div>
        <p className="text-purple-100">Tableau de bord d'administration de la plateforme G.A</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 shadow-lg">
          <Users className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.users}</h3>
          <p className="text-blue-100">Utilisateurs</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl p-6 shadow-lg">
          <FileText className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.ngos}</h3>
          <p className="text-green-100">ONG</p>
        </div>

        <div className="bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-2xl p-6 shadow-lg">
          <TrendingUp className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.projects}</h3>
          <p className="text-teal-100">Projets</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-6 shadow-lg">
          <MessageSquare className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.discussions}</h3>
          <p className="text-orange-100">Discussions</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-6 shadow-lg">
          <FileText className="mb-4" size={32} />
          <h3 className="text-4xl font-bold mb-2">{stats.news}</h3>
          <p className="text-purple-100">Actualités</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Actions Rapides</h2>
          <div className="space-y-3">
            <button className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-left font-semibold">
              Gérer les Utilisateurs
            </button>
            <button className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-left font-semibold">
              Gérer les ONG
            </button>
            <button className="w-full px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-left font-semibold">
              Gérer les Projets
            </button>
            <button className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-left font-semibold">
              Gérer les Actualités
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Activité Récente</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <p className="text-gray-900 dark:text-white font-semibold">Système opérationnel</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Toutes les fonctionnalités sont actives</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <p className="text-gray-900 dark:text-white font-semibold">Base de données connectée</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Supabase opérationnel</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-6 rounded-lg">
        <h3 className="text-lg font-bold text-yellow-800 dark:text-yellow-400 mb-2">Panneau d'Administration</h3>
        <p className="text-yellow-700 dark:text-yellow-300">
          En tant qu'administrateur, vous avez accès à toutes les fonctionnalités de gestion. Utilisez ces outils avec
          précaution pour maintenir l'intégrité de la plateforme.
        </p>
      </div>
    </div>
  );
}
