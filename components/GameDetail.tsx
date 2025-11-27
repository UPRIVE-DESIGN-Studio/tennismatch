
import React from 'react';
import { ArrowLeft, MapPin, Clock, Calendar, Users, MessageCircle, Trophy, MoreHorizontal, Share2, CreditCard } from 'lucide-react';
import { Game, User } from '../types';
import { Button } from './Button';

interface GameDetailProps {
  game: Game;
  host: User;
  applicants: User[];
  matchedUser?: User;
  onBack: () => void;
  onReview: () => void;
  onMessage: (userId: string) => void;
  onViewProfile?: (userId: string) => void;
  onBookMatch?: (courtId: string | undefined, matchedUserId: string) => void;
}

export const GameDetail: React.FC<GameDetailProps> = ({ 
  game, 
  host, 
  applicants, 
  matchedUser, 
  onBack, 
  onReview, 
  onMessage,
  onViewProfile,
  onBookMatch
}) => {
  return (
    <div className="min-h-screen bg-white pb-safe-bottom">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-gray-100 px-4 py-3 pt-safe-top flex items-center justify-between">
        <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <h1 className="font-bold text-gray-900">Game Details</h1>
        <button className="p-2 -mr-2 text-gray-400 hover:bg-gray-100 rounded-full">
          <MoreHorizontal size={24} />
        </button>
      </div>

      <div className="p-4 space-y-6">
        {/* Game Status Card */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
           <div className="flex items-start justify-between mb-4">
              <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">{game.location}</h2>
                  <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                      <Trophy size={16} />
                      <span>NTRP {game.skillLevel} Match</span>
                  </div>
              </div>
              {game.status === 'open' ? (
                  <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                      Open
                  </span>
              ) : (
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                      Matched
                  </span>
              )}
           </div>

           <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-400">
                      <Calendar size={20} />
                  </div>
                  <span className="font-medium">{game.date}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-400">
                      <Clock size={20} />
                  </div>
                  <span className="font-medium">{game.time}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-400">
                      <MapPin size={20} />
                  </div>
                  <span className="font-medium">{game.location}</span>
              </div>
           </div>

           <p className="text-gray-500 text-sm leading-relaxed border-t border-gray-200 pt-4">
               "{game.description}"
           </p>
        </div>

        {/* MATCHED SECTION */}
        {game.status === 'matched' && matchedUser && (
            <div className="animate-in slide-in-from-bottom-4 duration-500">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Users size={20} className="text-emerald-500" />
                    Your Match
                </h3>
                <div className="bg-white rounded-2xl p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-emerald-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-50 rounded-bl-full -mr-10 -mt-10 z-0" />
                    
                    <button 
                        onClick={() => onViewProfile?.(matchedUser.id)}
                        className="flex items-center gap-4 relative z-10 mb-6 text-left w-full"
                    >
                        <div className="relative">
                            <img src={matchedUser.avatar} className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md" alt={matchedUser.name} />
                            <div className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
                        </div>
                        <div>
                            <h4 className="text-lg font-bold text-gray-900">{matchedUser.name}</h4>
                            <p className="text-emerald-600 font-medium text-sm">NTRP {matchedUser.skillLevel}</p>
                            <p className="text-gray-400 text-xs mt-1">Matched just now</p>
                        </div>
                    </button>

                    <div className="flex gap-3">
                        <Button fullWidth onClick={() => onMessage(matchedUser.id)} variant="secondary">
                            <MessageCircle size={18} />
                            Message
                        </Button>
                        <Button 
                            fullWidth 
                            onClick={() => onBookMatch?.(game.courtId, matchedUser.id)} 
                            className="bg-emerald-600 text-white"
                        >
                            <CreditCard size={18} />
                            Book Court
                        </Button>
                    </div>
                </div>
            </div>
        )}

        {/* APPLICANTS SECTION */}
        {game.status === 'open' && (
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        <Users size={20} className="text-gray-400" />
                        Applicants <span className="text-gray-400 font-normal">({applicants.length})</span>
                    </h3>
                </div>

                {applicants.length > 0 ? (
                    <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm text-center">
                        <div className="flex justify-center -space-x-4 mb-6">
                            {applicants.slice(0, 4).map((user, i) => (
                                <img 
                                    key={user.id} 
                                    src={user.avatar} 
                                    className="w-12 h-12 rounded-full border-4 border-white object-cover shadow-sm"
                                    style={{ zIndex: 10 - i }}
                                />
                            ))}
                            {applicants.length > 4 && (
                                <div className="w-12 h-12 rounded-full border-4 border-white bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 z-0">
                                    +{applicants.length - 4}
                                </div>
                            )}
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Review Players</h4>
                        <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">
                            Swipe to find your perfect match for this game.
                        </p>
                        <Button fullWidth onClick={onReview}>
                            Start Reviewing
                        </Button>
                    </div>
                ) : (
                    <div className="bg-gray-50 rounded-2xl p-8 border border-dashed border-gray-200 text-center">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                             <Share2 size={24} className="text-gray-400" />
                        </div>
                        <p className="text-gray-500 font-medium">No applicants yet</p>
                        <p className="text-sm text-gray-400 mt-1">We're showing your game to nearby players.</p>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};
