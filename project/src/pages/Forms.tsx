import { useState, useEffect } from 'react';
import { FileText, Building2, FolderPlus, DollarSign } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function Forms() {
  const [activeForm, setActiveForm] = useState<'ngo' | 'project' | 'investor'>('ngo');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();

  const [ngos, setNgos] = useState<any[]>([]);
  const [selectedNgo, setSelectedNgo] = useState<string>('');

  // Charger les ONG au montage
  useEffect(() => {
    api.getNGOs().then((data) => setNgos(data));
  }, []);

  const handleNgoSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData(e.currentTarget);
    try {
      // Utiliser l'API Django au lieu de Supabase
      await api.createNGO({
        name: formData.get('name') as string,
        acronym: formData.get('acronym') as string,
        country: formData.get('country') as string,
        region: formData.get('region') as string,
        responsible_person: formData.get('responsible_person') as string,
        domain: formData.get('domain') as string,
        history: formData.get('history') as string,
      });

      setSuccess('ONG enregistrée avec succès!');
      e.currentTarget.reset();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData(e.currentTarget);
    try {
      await api.createProject({
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        domain: formData.get('domain') as string,
        country: formData.get('country') as string,
        region: formData.get('region') as string,
        latitude: formData.get('latitude') ? parseFloat(formData.get('latitude') as string) : null,
        longitude: formData.get('longitude') ? parseFloat(formData.get('longitude') as string) : null,
        start_date: formData.get('start_date') as string || null,
        end_date: formData.get('end_date') as string || null,
        budget: formData.get('budget') ? parseFloat(formData.get('budget') as string) : null,
        status: formData.get('status') as string,
        ngo: selectedNgo, // <-- Utiliser l'ID sélectionné
      });

      setSuccess('Projet enregistré avec succès!');
      e.currentTarget.reset();
      setSelectedNgo('');
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la création du projet');
    } finally {
      setLoading(false);
    }
  };

const handleInvestorSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  if (!user) return;

  setLoading(true);
  setError('');
  setSuccess('');

  const formData = new FormData(e.currentTarget);
  const investorData = {
    name: formData.get('name') as string,
    type: formData.get('type') as string,
    country: formData.get('country') as string || '',
    contact_person: formData.get('contact_person') as string || '',
    email: formData.get('email') as string || '',
    phone: formData.get('phone') as string || '',
    description: formData.get('description') as string || '',
  };

  console.log("Données envoyées:", investorData); // Pour déboguer

  try {
    await api.createInvestor(investorData);
    setSuccess('Investisseur enregistré avec succès!');
    e.currentTarget.reset();
  } catch (err: any) {
    console.error("Erreur détaillée:", err);
    setError(err.message || 'Erreur lors de la création de l\'investisseur');
  } finally {
    setLoading(false);
  }
};

  if (!user) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto text-gray-400 mb-4" size={64} />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Connexion Requise</h2>
        <p className="text-gray-600 dark:text-gray-400">Connectez-vous pour soumettre des formulaires</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Formulaires d'Enregistrement</h1>
        <p className="text-gray-600 dark:text-gray-400">Enregistrez une ONG, un projet ou un investisseur</p>
      </div>

      <div className="flex space-x-2 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveForm('ngo')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center space-x-2 ${
            activeForm === 'ngo'
              ? 'bg-green-600 text-white shadow-lg'
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <Building2 size={20} />
          <span>Ajouter une ONG</span>
        </button>
        <button
          onClick={() => setActiveForm('project')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center space-x-2 ${
            activeForm === 'project'
              ? 'bg-green-600 text-white shadow-lg'
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <FolderPlus size={20} />
          <span>Ajouter un Projet</span>
        </button>
        <button
          onClick={() => setActiveForm('investor')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center space-x-2 ${
            activeForm === 'investor'
              ? 'bg-green-600 text-white shadow-lg'
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <DollarSign size={20} />
          <span>Ajouter un Investisseur</span>
        </button>
      </div>

      {success && (
        <div className="bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 px-6 py-4 rounded-lg">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 px-6 py-4 rounded-lg">{error}</div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
        {activeForm === 'ngo' && (
          <form onSubmit={handleNgoSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom de l'ONG *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sigle</label>
                <input
                  type="text"
                  name="acronym"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Pays *</label>
                <input
                  type="text"
                  name="country"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Région</label>
                <input
                  type="text"
                  name="region"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Responsable
                </label>
                <input
                  type="text"
                  name="responsible_person"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Domaine</label>
                <input
                  type="text"
                  name="domain"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Historique & Réalisations
              </label>
              <textarea
                name="history"
                rows={6}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all shadow-lg disabled:opacity-50"
            >
              {loading ? 'Enregistrement...' : 'Enregistrer l\'ONG'}
            </button>
          </form>
        )}

        {activeForm === 'project' && (
          <form onSubmit={handleProjectSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ONG liée *
                </label>
                <select
                  value={selectedNgo}
                  onChange={(e) => setSelectedNgo(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Sélectionnez une ONG</option>
                  {ngos.map((ngo) => (
                    <option key={ngo.id} value={ngo.id}>
                      {ngo.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Titre du Projet *
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
                <textarea
                  name="description"
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Domaine</label>
                <input
                  type="text"
                  name="domain"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Pays *</label>
                <input
                  type="text"
                  name="country"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Région</label>
                <input
                  type="text"
                  name="region"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Statut *</label>
                <select
                  name="status"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                >
                  <option value="planned">Planifié</option>
                  <option value="ongoing">En cours</option>
                  <option value="completed">Complété</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date de début
                </label>
                <input
                  type="date"
                  name="start_date"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date de fin</label>
                <input
                  type="date"
                  name="end_date"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Budget (USD)</label>
                <input
                  type="number"
                  name="budget"
                  step="0.01"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Latitude</label>
                <input
                  type="number"
                  name="latitude"
                  step="any"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Longitude</label>
                <input
                  type="number"
                  name="longitude"
                  step="any"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all shadow-lg disabled:opacity-50"
            >
              {loading ? 'Enregistrement...' : 'Enregistrer le Projet'}
            </button>
          </form>
        )}

        {activeForm === 'investor' && (
          <form onSubmit={handleInvestorSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom de l'Investisseur *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Type *</label>
                <select
                  name="type"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                >
                  <option value="organization">Organisation</option>
                  <option value="individual">Individuel</option>
                  <option value="government">Gouvernement</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Pays</label>
                <input
                  type="text"
                  name="country"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Personne de Contact
                </label>
                <input
                  type="text"
                  name="contact_person"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Téléphone</label>
                <input
                  type="tel"
                  name="phone"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
                <textarea
                  name="description"
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all shadow-lg disabled:opacity-50"
            >
              {loading ? 'Enregistrement...' : 'Enregistrer l\'Investisseur'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}