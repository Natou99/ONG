import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Plus, User, MoreHorizontal } from 'lucide-react';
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
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  const MESSAGES_PER_PAGE = 20;

  useEffect(() => {
    loadDiscussions();
  }, []);

  useEffect(() => {
    if (selectedDiscussion) {
      setMessages([]);
      setCurrentPage(1);
      setHasMoreMessages(true);
      loadMessages(selectedDiscussion.id, 1, true);
    }
  }, [selectedDiscussion]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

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

  const loadMessages = async (discussionId: string, page: number = 1, reset: boolean = false) => {
    if (messagesLoading) return;

    setMessagesLoading(true);
    try {
      // Simuler la pagination - vous devrez adapter cela à votre API Django
      const allMessages = await api.getMessages(discussionId);
      
      // Trier les messages par date (plus ancien en premier)
      const sortedMessages = (allMessages || []).sort((a: Message, b: Message) => 
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

      // Pagination côté client (à remplacer par de la vraie pagination API si disponible)
      const startIndex = (page - 1) * MESSAGES_PER_PAGE;
      const endIndex = startIndex + MESSAGES_PER_PAGE;
      const newMessages = sortedMessages.slice(0, endIndex);

      if (reset) {
        setMessages(newMessages);
      } else {
        setMessages(prev => [...prev, ...newMessages.slice(prev.length)]);
      }

      // Vérifier s'il reste des messages à charger
      setHasMoreMessages(newMessages.length < sortedMessages.length);

      // Charger les profils des auteurs
      const authorIds = [...new Set(newMessages?.map((m: Message) => m.author) || [])];
      const profilesData: Record<string, Profile> = {};

      for (const id of authorIds) {
        try {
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
    } finally {
      setMessagesLoading(false);
    }
  };

  const loadMoreMessages = () => {
    if (selectedDiscussion && hasMoreMessages && !messagesLoading) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadMessages(selectedDiscussion.id, nextPage, false);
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

      const newMessageWithAuthor: Message = {
        ...data,
        author_name: `${user.first_name} ${user.last_name}`.trim() || user.username,
      };

      setMessages(prev => [...prev, newMessageWithAuthor]);
      setNewMessage('');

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

  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    }
  };

  const shouldShowDateSeparator = (currentMessage: Message, previousMessage: Message | null) => {
    if (!previousMessage) return true;
    
    const currentDate = new Date(currentMessage.created_at).toDateString();
    const previousDate = new Date(previousMessage.created_at).toDateString();
    
    return currentDate !== previousDate;
  };

  const formatDateSeparator = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Hier';
    } else {
      return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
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
      {/* Liste des discussions */}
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
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setShowNewDiscussion(false)}
                className="flex-1 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Créer
              </button>
            </div>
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
                    ? 'bg-green-100 dark:bg-green-900 border-l-4 border-green-600'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 border-l-4 border-transparent'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{discussion.title}</h3>
                  {discussion.message_count > 0 && (
                    <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full min-w-[20px] text-center">
                      {discussion.message_count}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                  {discussion.content}
                </p>
                <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-500">
                  <span className="truncate max-w-[120px]">Par {discussion.author_name}</span>
                  <span>{new Date(discussion.created_at).toLocaleDateString('fr-FR')}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400">Aucune discussion</div>
          )}
        </div>
      </div>

      {/* Zone de messages */}
      <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg flex flex-col">
        {selectedDiscussion ? (
          <>
            {/* En-tête de la discussion */}
            <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    {selectedDiscussion.title}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedDiscussion.message_count} message{selectedDiscussion.message_count > 1 ? 's' : ''}
                  </p>
                </div>
                <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <MoreHorizontal size={20} className="text-gray-500" />
                </button>
              </div>
            </div>

            {/* Messages avec scroll et pagination */}
            <div 
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900/30"
              onScroll={(e) => {
                const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
                if (scrollTop === 0 && hasMoreMessages && !messagesLoading) {
                  loadMoreMessages();
                }
              }}
            >
              {hasMoreMessages && (
                <div className="text-center">
                  <button
                    onClick={loadMoreMessages}
                    disabled={messagesLoading}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
                  >
                    {messagesLoading ? 'Chargement...' : 'Charger plus de messages'}
                  </button>
                </div>
              )}

              {messages.map((message, index) => {
                const author = profiles[message.author] || {
                  full_name: message.author_name || 'Utilisateur',
                };
                const isOwn = message.author === user?.id;
                const previousMessage = index > 0 ? messages[index - 1] : null;
                const showDateSeparator = shouldShowDateSeparator(message, previousMessage);

                return (
                  <div key={message.id}>
                    {showDateSeparator && (
                      <div className="text-center my-6">
                        <span className="bg-white dark:bg-gray-800 px-3 py-1 rounded-full text-xs text-gray-500 dark:text-gray-400 border dark:border-gray-600">
                          {formatDateSeparator(message.created_at)}
                        </span>
                      </div>
                    )}
                    
                    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}>
                      <div className={`max-w-[70%] flex ${isOwn ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2 space-x-reverse`}>
                        {/* Avatar */}
                        <div className={`flex-shrink-0 ${isOwn ? 'ml-2' : 'mr-2'}`}>
                          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {author.full_name.charAt(0).toUpperCase()}
                          </div>
                        </div>

                        {/* Message */}
                        <div className="flex flex-col space-y-1">
                          {!isOwn && (
                            <span className="text-xs text-gray-500 dark:text-gray-400 px-2">
                              {author.full_name}
                            </span>
                          )}
                          <div
                            className={`px-4 py-2 rounded-2xl ${
                              isOwn
                                ? 'bg-green-600 text-white rounded-br-md'
                                : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-bl-md'
                            } shadow-sm`}
                          >
                            <p className="text-sm">{message.content}</p>
                          </div>
                          <div className={`text-xs text-gray-400 px-2 ${isOwn ? 'text-right' : 'text-left'}`}>
                            {formatMessageTime(message.created_at)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Référence pour le scroll automatique */}
              <div ref={messagesEndRef} />
            </div>

            {/* Input d'envoi de message */}
            <form onSubmit={sendMessage} className="p-4 border-t dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="flex-1 px-4 py-3 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="px-6 py-3 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <MessageSquare className="mx-auto mb-4 text-gray-300" size={64} />
              <h3 className="text-lg font-semibold mb-2">Aucune discussion sélectionnée</h3>
              <p className="text-sm">Choisissez une discussion ou créez-en une nouvelle</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}