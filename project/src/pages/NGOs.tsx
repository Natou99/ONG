import { useState, useEffect } from 'react';
import { Building2, MapPin, User as UserIcon, FileText } from 'lucide-react';
import { api } from '../lib/api';

interface NGO {
  id: string;
  name: string;
  acronym?: string;
  country: string;
  region?: string;
  responsible_person?: string;
  domain?: string;
  history?: string;
  logo_url?: string;
  documents?: any[];
  created_by?: string;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export default function NGOs() {
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [selectedNgo, setSelectedNgo] = useState<NGO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadNgos();
  }, []);

  const loadNgos = async () => {
    try {
      const data = await api.getNGOs();
      setNgos(data || []);
      if (data && data.length > 0) {
        setSelectedNgo(data[0]); // Sélectionner la première ONG par défaut
      }
    } catch (error) {
      console.error('Error loading NGOs:', error);
      setError('Erreur lors du chargement des ONG');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Identité des ONG</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Découvrez les organisations non gouvernementales partenaires
          </p>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Identité des ONG</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Découvrez les organisations non gouvernementales partenaires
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Identité des ONG</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Découvrez les organisations non gouvernementales partenaires
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          {ngos.map((ngo) => (
            <button
              key={ngo.id}
              onClick={() => setSelectedNgo(ngo)}
              className={`w-full text-left bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg transition-all duration-300 ${
                selectedNgo?.id === ngo.id
                  ? 'ring-2 ring-green-600'
                  : 'hover:shadow-xl hover:-translate-y-1'
              }`}
            >
              <div className="flex items-start space-x-4">
                {ngo.logo_url ? (
                  <img 
                    src={ngo.logo_url} 
                    alt={ngo.name} 
                    className="w-16 h-16 rounded-lg object-cover"
                    onError={(e) => {
                      // Fallback si l'image ne charge pas
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <div className={`w-16 h-16 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-xl ${
                  ngo.logo_url ? 'hidden' : ''
                }`}>
                  {ngo.acronym?.substring(0, 2) || ngo.name.substring(0, 2)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1">{ngo.name}</h3>
                  {ngo.acronym && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">({ngo.acronym})</p>
                  )}
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mt-2">
                    <MapPin size={14} className="mr-1" />
                    {ngo.country}
                  </div>
                  {ngo.domain && (
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 text-xs rounded">
                        {ngo.domain}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </button>
          ))}

          {ngos.length === 0 && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Building2 className="mx-auto mb-4" size={48} />
              <p>Aucune ONG enregistrée</p>
              <p className="text-sm mt-2">Les ONG apparaîtront ici une fois créées</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedNgo ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
              <div className="flex items-start space-x-6 mb-8">
                {selectedNgo.logo_url ? (
                  <img
                    src={selectedNgo.logo_url}
                    alt={selectedNgo.name}
                    className="w-24 h-24 rounded-xl object-cover"
                    onError={(e) => {
                      // Fallback si l'image ne charge pas
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <div className={`w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-xl flex items-center justify-center text-white font-bold text-3xl ${
                  selectedNgo.logo_url ? 'hidden' : ''
                }`}>
                  {selectedNgo.acronym?.substring(0, 2) || selectedNgo.name.substring(0, 2)}
                </div>
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{selectedNgo.name}</h2>
                  {selectedNgo.acronym && (
                    <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">({selectedNgo.acronym})</p>
                  )}
                  {selectedNgo.domain && (
                    <span className="inline-block px-4 py-2 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded-lg font-semibold">
                      {selectedNgo.domain}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start space-x-3">
                    <MapPin className="text-green-600 mt-1" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Localisation</p>
                      <p className="text-gray-900 dark:text-white">
                        {selectedNgo.country}
                        {selectedNgo.region && `, ${selectedNgo.region}`}
                      </p>
                    </div>
                  </div>

                  {selectedNgo.responsible_person && (
                    <div className="flex items-start space-x-3">
                      <UserIcon className="text-blue-600 mt-1" size={20} />
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Responsable</p>
                        <p className="text-gray-900 dark:text-white">{selectedNgo.responsible_person}</p>
                      </div>
                    </div>
                  )}
                </div>

                {selectedNgo.created_by_name && (
                  <div className="flex items-start space-x-3">
                    <UserIcon className="text-purple-600 mt-1" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Enregistrée par</p>
                      <p className="text-gray-900 dark:text-white">{selectedNgo.created_by_name}</p>
                    </div>
                  </div>
                )}

                {selectedNgo.history && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center">
                      <FileText className="mr-2 text-green-600" size={24} />
                      Historique & Réalisations
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                      {selectedNgo.history}
                    </p>
                  </div>
                )}

                {selectedNgo.documents && Array.isArray(selectedNgo.documents) && selectedNgo.documents.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Documents</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedNgo.documents.map((doc: any, index: number) => (
                        <a
                          key={index}
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        >
                          <FileText className="text-blue-600" size={20} />
                          <span className="text-gray-900 dark:text-white">{doc.name || `Document ${index + 1}`}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Enregistrée le {new Date(selectedNgo.created_at).toLocaleDateString('fr-FR')}
                    {selectedNgo.updated_at !== selectedNgo.created_at && 
                      ` • Mise à jour le ${new Date(selectedNgo.updated_at).toLocaleDateString('fr-FR')}`
                    }
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <Building2 className="mx-auto mb-4" size={64} />
                <p>Sélectionnez une ONG pour voir les détails</p>
                {ngos.length === 0 && (
                  <p className="text-sm mt-2">
                    Aucune ONG disponible. Créez la première ONG via le formulaire d'enregistrement.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}