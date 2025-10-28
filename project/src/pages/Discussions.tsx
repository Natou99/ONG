import { useState, useEffect } from 'react';
import { MessageSquare, Send, Plus, User } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

interface Discussion {
  id: string;
  title: string;
  content: string;
  category?: string;
  author: string;
  author_name: string;
  message_count: number;
  created_at: string;
  updated_at: string;
}

interface Message {
  id: string;
  discussion: string;
  author: string;
  author_name: string;
  content: string;
  created_at: string;
}

interface Profile {
  id: string;
  full_name: string;
  role: string;
  organization?: string;
  photo_url?: string;
}

export default function Discussions() {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [selectedDiscussion, setSelectedDiscussion] = useState<Discussion | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [newMessage, setNewMessage] = useState('');
  const [showNewDiscussion, setShowNewDiscussion] = useState(false);
  const [newDiscussionTitle, setNewDiscussionTitle] = useState('');
  const [newDiscussionContent, setNewDiscussionContent] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadDiscussions();
  }, []);

  useEffect(() => {
    if (selectedDiscussion) {
      loadMessages(selectedDiscussion.id);
    }
  }, [selectedDiscussion]);

  const loadDiscussions = async () => {
    try {
      const data = await api.getDiscussions();
      setDiscussions(data || []);
    } catch (error) {
      console.error('Error loading discussions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (discussionId: string) => {
    try {
      const data = await api.getMessages(discussionId);
      setMessages(data || []);

      // Charger les profils des auteurs
      const authorIds = [...new Set(data?.map((m: Message) => m.author) || [])];
      const profilesData: Record<string, Profile> = {};

      // Pour Django, on récupère les informations utilisateur via l'API users
      // Note: Vous devrez peut-être créer un endpoint pour récupérer plusieurs utilisateurs
      for (const id of authorIds) {
        try {
          // Cette partie dépend de votre implémentation Django
          // Vous pourriez avoir besoin d'un endpoint comme /api/users/{id}/
          // Pour l'instant, on utilise les données déjà disponibles
          if (user && id === user.id) {
            profilesData[id] = {
              id: user.id,
              full_name: `${user.first_name} ${user.last_name}`.trim() || user.username,
              role: user.role,
              organization: user.organization,
              photo_url: user.photo_url,
            };
          }
        } catch (error) {
          console.error('Error loading profile:', error);
        }
      }

      setProfiles(profilesData);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const createDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const data = await api.createDiscussion({
        title: newDiscussionTitle,
        content: newDiscussionContent,
      });

      // Ajouter les données manquantes pour l'affichage immédiat
      const newDiscussion: Discussion = {
        ...data,
        author_name: `${user.first_name} ${user.last_name}`.trim() || user.username,
        message_count: 0,
      };

      setDiscussions([newDiscussion, ...discussions]);
      setNewDiscussionTitle('');
      setNewDiscussionContent('');
      setShowNewDiscussion(false);
      setSelectedDiscussion(newDiscussion);
    } catch (error) {
      console.error('Error creating discussion:', error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedDiscussion || !newMessage.trim()) return;

    try {
      const data = await api.createMessage({
        discussion: selectedDiscussion.id,
        content: newMessage,
      });

      // Ajouter les données manquantes pour l'affichage immédiat
      const newMessageWithAuthor: Message = {
        ...data,
        author_name: `${user.first_name} ${user.last_name}`.trim() || user.username,
      };

      setMessages([...messages, newMessageWithAuthor]);
      setNewMessage('');

      // Mettre à jour le compteur de messages dans la liste des discussions
      setDiscussions(prevDiscussions =>
        prevDiscussions.map(disc =>
          disc.id === selectedDiscussion.id
            ? { ...disc, message_count: disc.message_count + 1 }
            : disc
        )
      );
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <MessageSquare className="mx-auto text-gray-400 mb-4" size={64} />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Connexion Requise</h2>
        <p className="text-gray-600 dark:text-gray-400">Connectez-vous pour participer aux discussions</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)]">
      <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Discussions</h2>
          <button
            onClick={() => setShowNewDiscussion(!showNewDiscussion)}
            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus size={20} />
          </button>
        </div>

        {showNewDiscussion && (
          <form onSubmit={createDiscussion} className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg space-y-3">
            <input
              type="text"
              value={newDiscussionTitle}
              onChange={(e) => setNewDiscussionTitle(e.target.value)}
              placeholder="Titre de la discussion"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
            <textarea
              value={newDiscussionContent}
              onChange={(e) => setNewDiscussionContent(e.target.value)}
              placeholder="Message initial"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows={3}
              required
            />
            <button
              type="submit"
              className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Créer
            </button>
          </form>
        )}

        <div className="space-y-2">
          {loading ? (
            <div className="text-center py-6 text-gray-500">Chargement...</div>
          ) : discussions.length > 0 ? (
            discussions.map((discussion) => (
              <button
                key={discussion.id}
                onClick={() => setSelectedDiscussion(discussion)}
                className={`w-full text-left p-4 rounded-lg transition-all ${
                  selectedDiscussion?.id === discussion.id
                    ? 'bg-green-100 dark:bg-green-900'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{discussion.title}</h3>
                  {discussion.message_count > 0 && (
                    <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full">
                      {discussion.message_count}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                  {discussion.content}
                </p>
                <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-500">
                  <span>Par {discussion.author_name}</span>
                  <span>{new Date(discussion.created_at).toLocaleDateString('fr-FR')}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400">Aucune discussion</div>
          )}
        </div>
      </div>

      <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg flex flex-col">
        {selectedDiscussion ? (
          <>
            <div className="p-6 border-b dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {selectedDiscussion.title}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-2">{selectedDiscussion.content}</p>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Créé par {selectedDiscussion.author_name} • 
                {new Date(selectedDiscussion.created_at).toLocaleDateString('fr-FR')}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((message) => {
                const author = profiles[message.author] || {
                  full_name: message.author_name || 'Utilisateur',
                };
                const isOwn = message.author === user?.id;

                return (
                  <div key={message.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] ${isOwn ? 'order-2' : ''}`}>
                      <div className="flex items-center space-x-2 mb-1">
                        {!isOwn && <User size={16} className="text-gray-400" />}
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {author.full_name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(message.created_at).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div
                        className={`p-3 rounded-lg ${
                          isOwn
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        }`}
                      >
                        {message.content}
                      </div>
                    </div>
                  </div>
                );
              })}

              {messages.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <MessageSquare className="mx-auto mb-2" size={32} />
                  <p>Aucun message dans cette discussion</p>
                  <p className="text-sm">Soyez le premier à participer !</p>
                </div>
              )}
            </div>

            <form onSubmit={sendMessage} className="p-6 border-t dark:border-gray-700">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                  required
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <MessageSquare className="mx-auto mb-4" size={64} />
              <p>Sélectionnez une discussion pour commencer</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}