import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Building2, Save } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function Profile() {
  const { user, profile, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    organization: '',
    country: '',
    bio: '',
    contact_email: '',
    contact_phone: '',
  });

  // Initialiser les données du formulaire avec le profil
  useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        organization: profile.organization || '',
        country: profile.country || '',
        bio: profile.bio || '',
        contact_email: profile.contact_email || '',
        contact_phone: profile.contact_phone || '',
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Utiliser l'API Django pour mettre à jour le profil
      await api.updateUserProfile(user.id, formData);
      
      // Rafraîchir les données utilisateur
      await refreshUser();
      
      setSuccess('Profil mis à jour avec succès!');
      setEditing(false);
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la mise à jour du profil');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !profile) {
    return (
      <div className="text-center py-12">
        <User className="mx-auto text-gray-400 mb-4" size={64} />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Connexion Requise</h2>
        <p className="text-gray-600 dark:text-gray-400">Connectez-vous pour voir votre profil</p>
      </div>
    );
  }

  const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || profile.username || 'Utilisateur';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-3xl">
              {fullName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{fullName}</h1>
              <p className="text-gray-600 dark:text-gray-400 capitalize">{profile.role?.replace('_', ' ') || 'user'}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{profile.email}</p>
            </div>
          </div>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Modifier
            </button>
          )}
        </div>

        {success && (
          <div className="bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 px-6 py-4 rounded-lg mb-6">
            {success}
          </div>
        )}

        {error && (
          <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 px-6 py-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {editing ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Prénom *
                </label>
                <input
                  type="text"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom *
                </label>
                <input
                  type="text"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Organisation
                </label>
                <input
                  type="text"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Pays
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email de contact
                </label>
                <input
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={formData.contact_phone}
                  onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Biographie
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                placeholder="Parlez-nous de vous..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <Save size={20} />
                <span>{loading ? 'Enregistrement...' : 'Enregistrer'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  // Réinitialiser les données du formulaire
                  if (profile) {
                    setFormData({
                      first_name: profile.first_name || '',
                      last_name: profile.last_name || '',
                      organization: profile.organization || '',
                      country: profile.country || '',
                      bio: profile.bio || '',
                      contact_email: profile.contact_email || '',
                      contact_phone: profile.contact_phone || '',
                    });
                  }
                }}
                className="px-6 py-3 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
              >
                Annuler
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {profile.organization && (
                <div className="flex items-start space-x-3">
                  <Building2 className="text-green-600 mt-1" size={20} />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Organisation</p>
                    <p className="text-gray-900 dark:text-white">{profile.organization}</p>
                  </div>
                </div>
              )}

              {profile.country && (
                <div className="flex items-start space-x-3">
                  <MapPin className="text-blue-600 mt-1" size={20} />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Pays</p>
                    <p className="text-gray-900 dark:text-white">{profile.country}</p>
                  </div>
                </div>
              )}

              {profile.contact_email && (
                <div className="flex items-start space-x-3">
                  <Mail className="text-teal-600 mt-1" size={20} />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Email de contact</p>
                    <p className="text-gray-900 dark:text-white">{profile.contact_email}</p>
                  </div>
                </div>
              )}

              {profile.contact_phone && (
                <div className="flex items-start space-x-3">
                  <Phone className="text-orange-600 mt-1" size={20} />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Téléphone</p>
                    <p className="text-gray-900 dark:text-white">{profile.contact_phone}</p>
                  </div>
                </div>
              )}
            </div>

            {profile.bio && (
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Biographie</h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">{profile.bio}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}