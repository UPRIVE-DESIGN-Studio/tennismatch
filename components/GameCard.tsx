import React from 'react';
import { MapPin, Clock, Calendar, Trophy } from 'lucide-react';
import { Game, User } from '../types';
import { Button } from './Button';

interface GameCardProps {
  game: Game;
  host: User;
  onAction: () => void;
  onViewDetails?: () => void;
  actionLabel: string;
  isOwner?: boolean;
}

export const GameCard: React.FC<GameCardProps> = ({ 
  game, 
  host, 
  onAction, 
  onViewDetails,
  actionLabel, 
  isOwner = false 
}) => {
  return (
    <div 
      onClick={onViewDetails}
      className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4 transition-all ${onViewDetails ? 'active:scale-[0.98] cursor-pointer' : ''}`}
    >
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <img 
              src={host.avatar} 
              alt={host.name} 
              className="w-12 h-12 rounded-full object-cover border-2 border-emerald-100"
            />
            <div>
              <h3 className="font-bold text-gray-900">{host.name}</h3>
              <div className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
                <Trophy size={14} />
                <span>NTRP {game.skillLevel}</span>
              </div>
            </div>
          </div>
          {isOwner && game.applicants.length > 0 && game.status === 'open' && (
             <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
               {game.applicants.length} New
             </span>
          )}
          {isOwner && game.status === 'matched' && (
             <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-full">
               Matched
             </span>
          )}
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-gray-600">
            <div className="p-2 bg-gray-50 rounded-lg">
                <Calendar size={18} className="text-gray-500" />
            </div>
            <span className="font-medium">{game.date} • {game.time}</span>
          </div>
          <div className="flex items-center gap-3 text-gray-600">
            <div className="p-2 bg-gray-50 rounded-lg">
                <MapPin size={18} className="text-gray-500" />
            </div>
            <span className="font-medium">{game.location}</span>
          </div>
          <p className="text-gray-500 text-sm leading-relaxed pl-1 pt-2 border-l-2 border-gray-100 line-clamp-2">
            "{game.description}"
          </p>
        </div>

        <Button 
          fullWidth 
          variant={isOwner ? "outline" : "primary"}
          onClick={(e) => {
            e.stopPropagation(); // Prevent triggering detail view
            onAction();
          }}
        >
          {actionLabel}
        </Button>
      </div>
    </div>
  );
};