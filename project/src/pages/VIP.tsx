import { useEffect, useState } from 'react';
import { Crown, MapPin, Mail, Phone, Building2 } from 'lucide-react';
import { api, User } from '../lib/api';

interface Profile extends User {
  full_name: string;
}

export default function VIP() {
  const [vips, setVips] = useState<Profile[]>([]);
  const [selectedVip, setSelectedVip] = useState<Profile | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadVips();
  }, [filter]);

  const loadVips = async () => {
    try {
      const data = await api.getVIPs(filter !== 'all' ? filter : undefined);
      
      // Transformer les données utilisateur en profils
      const profiles: Profile[] = (data || []).map((user: User) => ({
        ...user,
        full_name: `${user.first_name} ${user.last_name}`.trim() || user.username,
      }));
      
      setVips(profiles);
      
      // Sélectionner le premier VIP par défaut s'il y en a
      if (profiles.length > 0 && !selectedVip) {
        setSelectedVip(profiles[0]);
      }
    } catch (error) {
      console.error('Error loading VIPs:', error);
      setError('Erreur lors du chargement des profils VIP');
    } finally {
      setLoading(false);
    }
  };

  const roleLabels: Record<string, string> = {
    admin: 'Administrateur',
    vip_state: 'État',
    vip_ngo: 'ONG',
    vip_partner: 'Partenaire',
    vip_investor: 'Investisseur',
  };

  const roleColors: Record<string, string> = {
    admin: 'from-purple-500 to-purple-600',
    vip_state: 'from-blue-500 to-blue-600',
    vip_ngo: 'from-green-500 to-green-600',
    vip_partner: 'from-orange-500 to-orange-600',
    vip_investor: 'from-teal-500 to-teal-600',
  };

  const getInitials = (fullName: string) => {
    return fullName
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center">
            <Crown className="mr-3 text-yellow-500" size={32} />
            Profils VIP
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Responsables étatiques, ONG, investisseurs et partenaires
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center">
          <Crown className="mr-3 text-yellow-500" size={32} />
          Profils VIP
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Responsables étatiques, ONG, investisseurs et partenaires
        </p>
      </div>

      <div className="flex space-x-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
            filter === 'all'
              ? 'bg-green-600 text-white shadow-lg'
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          Tous
        </button>
        {Object.entries(roleLabels).map(([role, label]) => (
          <button
            key={role}
            onClick={() => setFilter(role)}
            className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              filter === role
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto" />
          <p className="text-gray-500 dark:text-gray-400 mt-2">Chargement des profils VIP...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            {vips.map((vip) => (
              <button
                key={vip.id}
                onClick={() => setSelectedVip(vip)}
                className={`w-full text-left bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg transition-all duration-300 ${
                  selectedVip?.id === vip.id
                    ? 'ring-2 ring-green-600'
                    : 'hover:shadow-xl hover:-translate-y-1'
                }`}
              >
                <div className="flex items-start space-x-4">
                  {vip.photo_url ? (
                    <img 
                      src={vip.photo_url} 
                      alt={vip.full_name} 
                      className="w-16 h-16 rounded-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`w-16 h-16 bg-gradient-to-br ${roleColors[vip.role] || 'from-gray-500 to-gray-600'} rounded-full flex items-center justify-center text-white font-bold text-xl ${vip.photo_url ? 'hidden' : ''}`}>
                    {getInitials(vip.full_name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-1 truncate">
                      {vip.full_name}
                    </h3>
                    <span className="inline-block px-3 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 text-sm rounded-full mb-2">
                      {roleLabels[vip.role] || vip.role}
                    </span>
                    {vip.organization && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {vip.organization}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}

            {vips.length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <Crown className="mx-auto mb-4 text-gray-400" size={48} />
                <p className="font-medium">Aucun profil VIP trouvé</p>
                <p className="text-sm mt-2">
                  {filter === 'all' 
                    ? "Aucun utilisateur avec un rôle VIP n'a été trouvé"
                    : `Aucun ${roleLabels[filter]?.toLowerCase()} trouvé`
                  }
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            {selectedVip ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
                <div className="flex items-start space-x-6 mb-8">
                  {selectedVip.photo_url ? (
                    <img
                      src={selectedVip.photo_url}
                      alt={selectedVip.full_name}
                      className="w-32 h-32 rounded-2xl object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`w-32 h-32 bg-gradient-to-br ${roleColors[selectedVip.role] || 'from-gray-500 to-gray-600'} rounded-2xl flex items-center justify-center text-white font-bold text-4xl ${selectedVip.photo_url ? 'hidden' : ''}`}>
                    {getInitials(selectedVip.full_name)}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {selectedVip.full_name}
                    </h2>
                    <span className="inline-block px-4 py-2 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded-lg font-semibold mb-4">
                      {roleLabels[selectedVip.role] || selectedVip.role}
                    </span>
                    {selectedVip.organization && (
                      <div className="flex items-center text-xl text-gray-700 dark:text-gray-300">
                        <Building2 className="mr-2" size={20} />
                        {selectedVip.organization}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  {selectedVip.bio && (
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Biographie</h3>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                        {selectedVip.bio}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedVip.country && (
                      <div className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <MapPin className="text-green-600 mt-1 flex-shrink-0" size={20} />
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Pays</p>
                          <p className="text-gray-900 dark:text-white">{selectedVip.country}</p>
                        </div>
                      </div>
                    )}

                    {selectedVip.contact_email && (
                      <div className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <Mail className="text-blue-600 mt-1 flex-shrink-0" size={20} />
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</p>
                          <a
                            href={`mailto:${selectedVip.contact_email}`}
                            className="text-blue-600 dark:text-blue-400 hover:underline break-all"
                          >
                            {selectedVip.contact_email}
                          </a>
                        </div>
                      </div>
                    )}

                    {selectedVip.contact_phone && (
                      <div className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <Phone className="text-teal-600 mt-1 flex-shrink-0" size={20} />
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Téléphone</p>
                          <a
                            href={`tel:${selectedVip.contact_phone}`}
                            className="text-teal-600 dark:text-teal-400 hover:underline"
                          >
                            {selectedVip.contact_phone}
                          </a>
                        </div>
                      </div>
                    )}

                    {selectedVip.username && (
                      <div className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <span className="text-purple-600 mt-1 flex-shrink-0">👤</span>
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Nom d'utilisateur</p>
                          <p className="text-gray-900 dark:text-white">{selectedVip.username}</p>
                        </div>
                      </div>
                    )}

                    {selectedVip.created_at && (
                      <div className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <span className="text-gray-600 mt-1 flex-shrink-0">📅</span>
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Membre depuis</p>
                          <p className="text-gray-900 dark:text-white">
                            {new Date(selectedVip.created_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 flex items-center justify-center">
                <div className="text-center text-gray-500 dark:text-gray-400">
                  <Crown className="mx-auto mb-4 text-yellow-500" size={64} />
                  <p className="text-lg font-medium mb-2">Sélectionnez un profil VIP</p>
                  <p className="text-sm">Choisissez un profil dans la liste pour voir ses détails</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}