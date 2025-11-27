import React, { useState, useEffect, useMemo } from 'react';
import { View, Game, MatchContext, SkillLevel, Booking, User, Message } from './types';
import { MOCK_ADS } from './constants';
import { BottomNav } from './components/BottomNav';
import { GameCard } from './components/GameCard';
import { SwipeDeck } from './components/SwipeDeck';
import { Button } from './components/Button';
import { MatchModal } from './components/MatchModal';
import { FilterModal } from './components/FilterModal';
import { PostGameModal } from './components/PostGameModal';
import { ChatScreen } from './components/ChatScreen';
import { CourtBooking } from './components/CourtBooking';
import { ProfileScreen } from './components/ProfileScreen';
import { GameDetail } from './components/GameDetail';
import { UserProfileModal } from './components/UserProfileModal';
import { DailyChestModal } from './components/DailyChestModal';
import { AuthModal } from './components/AuthModal';
import { Trophy, Filter, MessageCircle, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import * as db from './services/db';

const App = () => {
  const { user, userProfile, loading: authLoading, updateProfile } = useAuth();
  const [view, setView] = useState<View>('home');
  const [games, setGames] = useState<Game[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [courts, setCourts] = useState<any[]>([]);
  const [usersCache, setUsersCache] = useState<Record<string, User>>({});
  const [matchContext, setMatchContext] = useState<MatchContext | null>(null);
  const [starredFriendIds, setStarredFriendIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedUser, setMatchedUser] = useState<string | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showChestModal, setShowChestModal] = useState(false);
  
  // Profile Modal State
  const [selectedUserProfileId, setSelectedUserProfileId] = useState<string | null>(null);
  
  // Navigation State
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [activeChatUser, setActiveChatUser] = useState<string | null>(null);

  // Filter State
  const [filterLevel, setFilterLevel] = useState<SkillLevel | 'Any'>('Any');

  // Booking Flow State
  const [bookingInitialState, setBookingInitialState] = useState<{courtId: string | null, participantIds: string[]}>({
      courtId: null,
      participantIds: []
  });

  // Load initial data
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setShowAuthModal(true);
      setLoading(false);
      return;
    }

    loadInitialData();
  }, [user, authLoading]);

  const loadInitialData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Load courts
      const courtsData = await db.getCourts();
      setCourts(courtsData);

      // Load games
      const gamesData = await db.getGames({ status: 'open' });
      setGames(gamesData);

      // Load user's bookings
      const bookingsData = await db.getBookings(user.id);
      setBookings(bookingsData);

      // Load friends
      const friendsData = await db.getFriends(user.id);
      setStarredFriendIds(friendsData);

      // Load user's hosted games
      const hostedGames = await db.getGames({ hostId: user.id });
      setGames(prev => {
        const existingIds = new Set(prev.map(g => g.id));
        const newGames = hostedGames.filter(g => !existingIds.has(g.id));
        return [...prev, ...newGames];
      });
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Set up realtime subscriptions
  useEffect(() => {
    if (!user) return;

    // Subscribe to games changes
    const gamesChannel = supabase
      .channel('games-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'games' },
        async (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const game = payload.new as any;
            const applicants = await supabase
              .from('game_applicants')
              .select('user_id')
              .eq('game_id', game.id);
            
            setGames(prev => {
              const existing = prev.find(g => g.id === game.id);
              if (existing) {
                return prev.map(g => g.id === game.id ? {
                  ...existing,
                  status: game.status,
                  matched_user_id: game.matched_user_id,
                  applicants: applicants.data?.map((a: any) => a.user_id) || existing.applicants
                } : g);
              } else {
                return [...prev, {
                  id: game.id,
                  hostId: game.host_id,
                  courtId: game.court_id || undefined,
                  location: game.location,
                  date: game.date,
                  time: game.time,
                  skillLevel: game.skill_level as any,
                  description: game.description,
                  status: game.status,
                  applicants: applicants.data?.map((a: any) => a.user_id) || [],
                  matchedUserId: game.matched_user_id || undefined,
                }];
              }
            });
          } else if (payload.eventType === 'DELETE') {
            setGames(prev => prev.filter(g => g.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    // Subscribe to game applicants
    const applicantsChannel = supabase
      .channel('applicants-changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'game_applicants' },
        async (payload) => {
          const gameId = payload.new?.game_id || payload.old?.game_id;
          if (gameId) {
            const applicants = await supabase
              .from('game_applicants')
              .select('user_id')
              .eq('game_id', gameId);
            
            setGames(prev => prev.map(g => 
              g.id === gameId 
                ? { ...g, applicants: applicants.data?.map((a: any) => a.user_id) || [] }
                : g
            ));
          }
        }
      )
      .subscribe();

    return () => {
      gamesChannel.unsubscribe();
      applicantsChannel.unsubscribe();
    };
  }, [user]);

  // Fetch user profiles when needed
  const getUser = async (userId: string): Promise<User | null> => {
    if (usersCache[userId]) {
      return usersCache[userId];
    }

    const userData = await db.getUser(userId);
    if (userData) {
      setUsersCache(prev => ({ ...prev, [userId]: userData }));
    }
    return userData;
  };

  const getUsers = async (userIds: string[]): Promise<User[]> => {
    const missingIds = userIds.filter(id => !usersCache[id]);
    if (missingIds.length > 0) {
      const usersData = await db.getUsers(missingIds);
      setUsersCache(prev => {
        const updated = { ...prev };
        usersData.forEach(u => updated[u.id] = u);
        return updated;
      });
    }
    return userIds.map(id => usersCache[id]).filter(Boolean) as User[];
  };

  const handleApply = async (gameId: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const success = await db.applyToGame(gameId, user.id);
    if (success) {
      // Update local state optimistically
      setGames(prev => prev.map(g => {
        if (g.id === gameId) {
          return { ...g, applicants: [...g.applicants, user.id] };
        }
        return g;
      }));
    }
  };

  const handlePostGame = async (data: any) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const game = await db.createGame({
      hostId: user.id,
      courtId: data.courtId,
      location: data.location,
      date: data.date,
      time: data.time,
      skillLevel: data.skillLevel,
      description: `${data.matchType} on ${data.surface} court. ${data.description}`,
      status: 'open',
    });

    if (game) {
      setView('matches');
    }
  };

  const handleSwipe = async (applicantId: string, direction: 'left' | 'right') => {
    if (!matchContext || !user) return;

    await db.removeApplicant(matchContext.gameId, applicantId);

    if (direction === 'right') {
      await db.updateGame(matchContext.gameId, {
        status: 'matched',
        matchedUserId: applicantId,
      });
      setMatchedUser(applicantId);
      setShowMatchModal(true);
    }

    // Update local state
    setGames(prev => prev.map(g => {
      if (g.id !== matchContext.gameId) return g;
      const updatedApplicants = g.applicants.filter(id => id !== applicantId);
      let updatedGame = { ...g, applicants: updatedApplicants };
      if (direction === 'right') {
        updatedGame.status = 'matched';
        updatedGame.matchedUserId = applicantId;
      }
      return updatedGame;
    }));
  };

  const startSwiping = (gameId: string) => {
    setMatchContext({ gameId });
    setView('swipe');
  };

  const openChat = (userId: string) => {
    setActiveChatUser(userId);
    setView('chat');
    setShowNewChatModal(false);
  };

  const handleToggleFriend = async (userId: string) => {
    if (!user) return;

    const isFriend = starredFriendIds.includes(userId);
    if (isFriend) {
      await db.removeFriend(user.id, userId);
      setStarredFriendIds(prev => prev.filter(id => id !== userId));
    } else {
      await db.addFriend(user.id, userId);
      setStarredFriendIds(prev => [...prev, userId]);
    }
  };
  
  const viewUserProfile = (userId: string) => {
    setSelectedUserProfileId(userId);
  };

  const handleClaimDailyReward = async (type: 'xp' | 'booking', amount: number) => {
    if (!userProfile) return;

    const updates: Partial<User> = {
      lastDailyChestClaim: new Date().toISOString(),
      xp: type === 'xp' ? userProfile.xp + amount : userProfile.xp,
      freeBookingTokens: type === 'booking' ? userProfile.freeBookingTokens + amount : userProfile.freeBookingTokens,
    };

    await updateProfile(updates);
  };

  // Booking Handlers
  const handleBookCourt = async (courtId: string, date: string, time: string, duration: number, price: number, splitWith: string[]) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const booking = await db.createBooking({
      courtId,
      date,
      time,
      duration,
      price,
      status: 'confirmed',
      paymentStatus: 'paid',
      splitWith: [user.id, ...splitWith],
    });

    if (booking) {
      setBookings(prev => [booking, ...prev]);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    const success = await db.updateBooking(bookingId, { status: 'cancelled' });
    if (success) {
      setBookings(prev => prev.map(b => 
        b.id === bookingId ? { ...b, status: 'cancelled' } : b
      ));
    }
  };

  const handleRescheduleBooking = async (bookingId: string, newDate: string, newTime: string) => {
    const success = await db.updateBooking(bookingId, { date: newDate, time: newTime });
    if (success) {
      setBookings(prev => prev.map(b => 
        b.id === bookingId ? { ...b, date: newDate, time: newTime } : b
      ));
    }
  };

  const handleRespondToSplit = async (bookingId: string, response: 'accept' | 'decline') => {
    if (response === 'accept') {
      const success = await db.updateBooking(bookingId, { status: 'confirmed', paymentStatus: 'paid' });
      if (success) {
        setBookings(prev => prev.map(b => 
          b.id === bookingId ? { ...b, status: 'confirmed', paymentStatus: 'paid' } : b
        ));
      }
    } else {
      const success = await db.deleteBooking(bookingId);
      if (success) {
        setBookings(prev => prev.filter(b => b.id !== bookingId));
      }
    }
  };

  const handleBookFromGame = (courtId: string | undefined, matchedUserId: string) => {
    setBookingInitialState({
      courtId: courtId || null,
      participantIds: [matchedUserId]
    });
    setView('courts');
  };
  
  const getAllMatchedUsers = async (): Promise<User[]> => {
    if (!user) return [];

    const matchedIds = new Set<string>();
    games.forEach(g => {
      if (g.hostId === user.id && g.status === 'matched' && g.matchedUserId) {
        matchedIds.add(g.matchedUserId);
      }
      if (g.matchedUserId === user.id && g.status === 'matched') {
        matchedIds.add(g.hostId);
      }
    });

    return getUsers(Array.from(matchedIds));
  };

  const renderContent = () => {
    if (authLoading || loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500">Loading...</p>
          </div>
        </div>
      );
    }

    if (!user || !userProfile) {
      return null;
    }

    switch (view) {
        case 'home':
            const availableGames = games.filter(g => {
                const isOpen = g.status === 'open';
                const notMyGame = g.hostId !== user.id;
                const matchesFilter = filterLevel === 'Any' || g.skillLevel === filterLevel;
                return isOpen && notMyGame && matchesFilter;
            });

            return (
                <div className="pb-24 pt-4 px-4 max-w-md mx-auto">
                    <div className="flex justify-between items-center mb-6 sticky top-0 bg-gray-50/95 backdrop-blur-sm z-30 py-2">
                        <h1 className="text-2xl font-bold text-gray-900">Find a Game</h1>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setShowFilterModal(true)}
                                className={`p-2 rounded-full transition-colors relative ${
                                    filterLevel !== 'Any' ? 'bg-emerald-100 text-emerald-600' : 'bg-white shadow-sm text-gray-600'
                                }`}
                            >
                                <Filter size={20} />
                                {filterLevel !== 'Any' && (
                                    <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
                                )}
                            </button>
                            <button 
                                onClick={() => setShowPostModal(true)}
                                className="p-2 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition-colors"
                            >
                                <Plus size={20} strokeWidth={2.5} />
                            </button>
                        </div>
                    </div>
                    
                    {filterLevel !== 'Any' && (
                        <div className="flex items-center gap-2 mb-4 animate-in fade-in slide-in-from-top-2">
                            <span className="text-sm text-gray-500">Filtering by:</span>
                            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-md">
                                NTRP {filterLevel}
                            </span>
                            <button 
                                onClick={() => setFilterLevel('Any')}
                                className="text-xs text-gray-400 hover:text-red-500 ml-auto"
                            >
                                Clear
                            </button>
                        </div>
                    )}
                    
                    {/* ADVERTISEMENT BANNERS */}
                    <div className="flex gap-4 overflow-x-auto no-scrollbar mb-6 -mx-4 px-4 pb-2">
                      {MOCK_ADS.map(ad => (
                        <div key={ad.id} className="relative min-w-[280px] h-40 rounded-2xl overflow-hidden shadow-sm flex-shrink-0 group cursor-pointer active:scale-95 transition-transform">
                           <img src={ad.image} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                           <div className="absolute bottom-4 left-4 text-white max-w-[90%]">
                              <span className="text-[10px] font-bold bg-white/20 backdrop-blur-md px-2 py-0.5 rounded uppercase mb-2 inline-block border border-white/10">Sponsored</span>
                              <h3 className="font-bold text-lg leading-tight">{ad.title}</h3>
                              <p className="text-xs opacity-90 font-medium">{ad.subtitle}</p>
                           </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-4">
                        {availableGames.map(game => {
                          const host = usersCache[game.hostId];
                          if (!host) {
                            getUser(game.hostId);
                            return null;
                          }
                          return (
                            <GameCard 
                                key={game.id} 
                                game={game} 
                                host={host} 
                                onAction={() => handleApply(game.id)}
                                actionLabel={game.applicants.includes(user.id) ? "Applied" : "I'm in!"}
                                onViewDetails={() => viewUserProfile(game.hostId)}
                            />
                          );
                        })}
                    </div>

                     {availableGames.length === 0 && (
                        <div className="text-center py-20 text-gray-400">
                            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Trophy size={32} className="opacity-50" />
                            </div>
                            <p className="font-medium text-gray-500">No games found</p>
                            <p className="text-sm mt-1">Try changing your filters or check back later.</p>
                        </div>
                    )}
                </div>
            );

        case 'courts':
            return (
                <CourtBooking 
                    courts={courts} 
                    bookings={bookings}
                    friends={starredFriendIds}
                    matchedUsers={[]} // Will be populated async
                    usersCache={usersCache}
                    initialCourtId={bookingInitialState.courtId}
                    initialParticipantIds={bookingInitialState.participantIds}
                    onBook={handleBookCourt}
                    onCancel={handleCancelBooking}
                    onReschedule={handleRescheduleBooking}
                    onRespondToSplit={handleRespondToSplit}
                />
            );

        case 'matches':
            const myHostedGames = games.filter(g => g.hostId === user.id);
            
            return (
                <div className="pb-24 pt-4 px-4 max-w-md mx-auto">
                     <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-900">My Games</h1>
                        <Button 
                            variant="secondary" 
                            className="!py-2 !px-4 text-xs h-9" 
                            onClick={() => setShowPostModal(true)}
                        >
                            <Plus size={16} /> New
                        </Button>
                     </div>
                     
                     <div className="space-y-6">
                        {myHostedGames.length > 0 ? (
                            myHostedGames.map(game => {
                              const host = userProfile;
                              return (
                                <GameCard 
                                    key={game.id} 
                                    game={game} 
                                    host={host}
                                    isOwner
                                    onViewDetails={() => {
                                        setSelectedGameId(game.id);
                                        setView('game-details');
                                    }}
                                    actionLabel={
                                        game.status === 'matched' 
                                            ? "Message"
                                            : (game.applicants.length > 0 ? `Review Applicants (${game.applicants.length})` : "Waiting for players...")
                                    }
                                    onAction={() => {
                                        if (game.status === 'matched' && game.matchedUserId) {
                                            openChat(game.matchedUserId);
                                        } else if (game.status === 'open' && game.applicants.length > 0) {
                                            startSwiping(game.id);
                                        }
                                    }}
                                />
                              );
                            })
                        ) : (
                            <div className="text-center py-10 bg-gray-50 rounded-2xl">
                                <p className="text-gray-500 mb-4">You haven't posted any games yet.</p>
                                <Button variant="secondary" onClick={() => setShowPostModal(true)}>Create One</Button>
                            </div>
                        )}
                     </div>
                </div>
            );

        case 'game-details':
            if (!selectedGameId) return null;
            const detailGame = games.find(g => g.id === selectedGameId);
            if (!detailGame) return null;

            return (
                <GameDetail 
                    game={detailGame}
                    host={usersCache[detailGame.hostId] || userProfile}
                    applicants={detailGame.applicants.map(id => usersCache[id]!).filter(Boolean)}
                    matchedUser={detailGame.matchedUserId ? usersCache[detailGame.matchedUserId] : undefined}
                    onBack={() => setView('matches')}
                    onMessage={openChat}
                    onReview={() => startSwiping(detailGame.id)}
                    onViewProfile={viewUserProfile}
                    onBookMatch={handleBookFromGame}
                />
            );

        case 'swipe':
            if (!matchContext) return null;
            const currentGame = games.find(g => g.id === matchContext.gameId);
            if (!currentGame) return null;
            const applicants = currentGame.applicants.map(id => usersCache[id]!).filter(Boolean);

            return (
                <div className="h-[100dvh] w-full bg-gray-50 overflow-hidden">
                    <SwipeDeck 
                        game={currentGame}
                        applicants={applicants}
                        onSwipe={handleSwipe}
                        onClose={() => setView('matches')}
                    />
                </div>
            );
        
        case 'inbox':
            return (
                <InboxView 
                  user={user}
                  games={games}
                  usersCache={usersCache}
                  onOpenChat={openChat}
                  onShowNewChat={() => setShowNewChatModal(true)}
                />
            );

        case 'chat':
            if (!activeChatUser) return null;
            const relatedGame = games.find(g => 
                (g.hostId === user.id && g.matchedUserId === activeChatUser) || 
                (g.hostId === activeChatUser && g.matchedUserId === user.id)
            );

            return (
                <ChatScreen 
                    partner={usersCache[activeChatUser]!}
                    initialMessages={[]}
                    onBack={() => setView('inbox')} 
                    relatedGame={relatedGame}
                    onViewProfile={viewUserProfile}
                />
            );
        
        case 'profile':
            return <ProfileScreen currentUser={userProfile} onOpenDailyChest={() => setShowChestModal(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-slate-800">
      {renderContent()}
      
      {view !== 'swipe' && view !== 'chat' && user && (
          <BottomNav currentView={view} onChangeView={setView} />
      )}

      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => {
          if (user) {
            setShowAuthModal(false);
          }
        }}
      />

      {user && (
        <>
          <MatchModal 
            isOpen={showMatchModal}
            partner={matchedUser ? usersCache[matchedUser] || null : null}
            onClose={() => setShowMatchModal(false)}
            onSendMessage={() => {
                if (matchedUser) {
                    setShowMatchModal(false);
                    openChat(matchedUser);
                }
            }}
          />

          <FilterModal
            isOpen={showFilterModal}
            onClose={() => setShowFilterModal(false)}
            currentLevel={filterLevel}
            onApply={setFilterLevel}
          />
          
          <PostGameModal 
            isOpen={showPostModal}
            onClose={() => setShowPostModal(false)}
            onSubmit={handlePostGame}
            courts={courts}
          />
          
          <UserProfileModal 
            isOpen={!!selectedUserProfileId}
            user={selectedUserProfileId ? usersCache[selectedUserProfileId] || null : null}
            onClose={() => setSelectedUserProfileId(null)}
            isFriend={selectedUserProfileId ? starredFriendIds.includes(selectedUserProfileId) : false}
            onToggleFriend={(id) => handleToggleFriend(id)}
            onMessage={(id) => { setSelectedUserProfileId(null); openChat(id); }}
          />
          
          <DailyChestModal 
            isOpen={showChestModal} 
            onClose={() => setShowChestModal(false)}
            onClaim={handleClaimDailyReward}
          />
          
          {/* New Chat Modal */}
          <AnimatePresence>
            {showNewChatModal && (
                <NewChatModal 
                  onClose={() => setShowNewChatModal(false)}
                  onOpenChat={openChat}
                  getAllMatchedUsers={getAllMatchedUsers}
                  usersCache={usersCache}
                />
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
};

// Inbox View Component
const InboxView: React.FC<{
  user: { id: string };
  games: Game[];
  usersCache: Record<string, User>;
  onOpenChat: (userId: string) => void;
  onShowNewChat: () => void;
}> = ({ user, games, usersCache, onOpenChat, onShowNewChat }) => {
  const [matchedUserIds, setMatchedUserIds] = useState<string[]>([]);
  const [lastMessages, setLastMessages] = useState<Record<string, Message>>({});

  useEffect(() => {
    if (!user) return;

    const loadInbox = async () => {
      const ids = new Set<string>();
      games.forEach(g => {
        if (g.hostId === user.id && g.status === 'matched' && g.matchedUserId) {
          ids.add(g.matchedUserId);
        }
        if (g.matchedUserId === user.id && g.status === 'matched') {
          ids.add(g.hostId);
        }
      });

      const userIds = Array.from(ids);
      setMatchedUserIds(userIds);

      // Load last messages
      const messages = await Promise.all(
        userIds.map(async (userId) => {
          const msgs = await db.getMessages(user.id, userId);
          return { userId, lastMessage: msgs[msgs.length - 1] };
        })
      );

      const lastMsgs: Record<string, Message> = {};
      messages.forEach(({ userId, lastMessage }) => {
        if (lastMessage) {
          lastMsgs[userId] = lastMessage;
        }
      });
      setLastMessages(lastMsgs);
    };

    loadInbox();
  }, [games, user]);

  return (
    <div className="pb-24 pt-4 px-4 max-w-md mx-auto relative min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
      </div>
      
      <div className="space-y-2">
        {matchedUserIds.map(userId => {
          const user = usersCache[userId];
          if (!user) return null;
          const lastMessage = lastMessages[userId] || { text: 'New Match!', timestamp: 'Now' };
          
          return (
            <button 
              key={userId}
              onClick={() => onOpenChat(userId)}
              className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <div className="relative">
                <img src={user.avatar} className="w-14 h-14 rounded-full object-cover" alt={user.name} />
              </div>
              <div className="flex-1 text-left">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-gray-900">{user.name}</h3>
                  <span className="text-xs text-gray-400">{lastMessage.timestamp}</span>
                </div>
                <p className="text-sm text-gray-500 truncate">{lastMessage.text}</p>
              </div>
            </button>
          );
        })}
      </div>
      
      <div className="fixed bottom-24 right-4 z-40">
        <button
          onClick={onShowNewChat}
          className="bg-emerald-500 text-white p-4 rounded-full shadow-lg shadow-emerald-500/40 hover:bg-emerald-600 active:scale-95 transition-all"
        >
          <Plus size={24} />
        </button>
      </div>
    </div>
  );
};

// New Chat Modal Component
const NewChatModal: React.FC<{
  onClose: () => void;
  onOpenChat: (userId: string) => void;
  getAllMatchedUsers: () => Promise<User[]>;
  usersCache: Record<string, User>;
}> = ({ onClose, onOpenChat, getAllMatchedUsers, usersCache }) => {
  const [matchedUsers, setMatchedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllMatchedUsers().then(users => {
      setMatchedUsers(users);
      setLoading(false);
    });
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center pointer-events-none">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm pointer-events-auto"
        onClick={onClose}
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-white w-full max-w-md rounded-t-[2rem] sm:rounded-2xl p-6 shadow-2xl pointer-events-auto h-[80vh] flex flex-col"
      >
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6" />
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">New Message</h2>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>
        
        <div className="overflow-y-auto flex-1 space-y-2">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Friends & Matches</p>
          {loading ? (
            <div className="text-center py-10 text-gray-400">Loading...</div>
          ) : matchedUsers.length > 0 ? (
            matchedUsers.map(user => (
              <button
                key={user.id}
                onClick={() => onOpenChat(user.id)}
                className="w-full flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors"
              >
                <img src={user.avatar} className="w-12 h-12 rounded-full object-cover" />
                <div className="text-left">
                  <h3 className="font-bold text-gray-900">{user.name}</h3>
                  <p className="text-sm text-emerald-600 font-medium">NTRP {user.skillLevel}</p>
                </div>
                <div className="ml-auto bg-gray-100 p-2 rounded-full">
                  <MessageCircle size={18} className="text-gray-400" />
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400">
              <p>No connections yet.</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default App;
