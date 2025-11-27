
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, MapPin, Trophy, Calendar, MessageCircle } from 'lucide-react';
import { User } from '../types';
import { Button } from './Button';

interface UserProfileModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  isFriend: boolean;
  onToggleFriend: (userId: string) => void;
  onMessage: (userId: string) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ 
  isOpen, 
  user, 
  onClose, 
  isFriend, 
  onToggleFriend,
  onMessage
}) => {
  if (!user) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white w-full max-w-sm rounded-[2rem] overflow-hidden shadow-2xl relative z-10"
          >
            {/* Header Image / Pattern */}
            <div className="h-32 bg-emerald-600 relative overflow-hidden">
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute top-10 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/30 text-white rounded-full transition-colors"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Profile Content */}
            <div className="px-6 pb-8">
                <div className="relative -mt-16 mb-4 flex justify-between items-end">
                    <div className="relative">
                        <img 
                            src={user.avatar} 
                            alt={user.name} 
                            className="w-32 h-32 rounded-full border-4 border-white shadow-md object-cover bg-white" 
                        />
                        <div className="absolute bottom-1 right-1 bg-white rounded-full p-1.5 shadow-sm border border-gray-100">
                             <div className="bg-emerald-500 w-4 h-4 rounded-full border-2 border-white"></div>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => onToggleFriend(user.id)}
                        className={`flex flex-col items-center gap-1 mb-2 transition-all active:scale-95 ${isFriend ? 'text-yellow-500' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        <div className={`p-3 rounded-full shadow-sm border ${isFriend ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50 border-gray-100'}`}>
                            <Star size={24} fill={isFriend ? "currentColor" : "none"} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider">{isFriend ? 'Friend' : 'Add Friend'}</span>
                    </button>
                </div>

                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 leading-tight">{user.name}</h2>
                    <div className="flex items-center gap-2 text-emerald-600 font-medium mt-1">
                        <Trophy size={16} />
                        <span>NTRP {user.skillLevel}</span>
                    </div>
                </div>

                {/* Stats / Bio */}
                <div className="space-y-4 mb-8">
                     <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                         <p className="text-gray-600 italic leading-relaxed text-sm">
                             "{user.bio || "No bio provided yet. Just here to play tennis!"}"
                         </p>
                     </div>

                     <div className="grid grid-cols-2 gap-3">
                         <div className="p-3 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-3">
                             <div className="bg-blue-50 p-2 rounded-lg text-blue-500">
                                 <MapPin size={18} />
                             </div>
                             <div>
                                 <p className="text-[10px] text-gray-400 font-bold uppercase">Location</p>
                                 <p className="text-sm font-bold text-gray-900">2.4 mi</p>
                             </div>
                         </div>
                         <div className="p-3 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-3">
                             <div className="bg-orange-50 p-2 rounded-lg text-orange-500">
                                 <Calendar size={18} />
                             </div>
                             <div>
                                 <p className="text-[10px] text-gray-400 font-bold uppercase">Matches</p>
                                 <p className="text-sm font-bold text-gray-900">12 Played</p>
                             </div>
                         </div>
                     </div>
                </div>

                <Button fullWidth onClick={() => { onClose(); onMessage(user.id); }}>
                    <MessageCircle size={20} />
                    Send Message
                </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
