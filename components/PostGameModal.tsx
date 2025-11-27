
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Clock, Calendar, Trophy, Zap, CircleDot, Users, Check } from 'lucide-react';
import { Button } from './Button';
import { SkillLevel, Court } from '../types';

interface PostGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (gameData: any) => void;
  courts: Court[];
}

export const PostGameModal: React.FC<PostGameModalProps> = ({ isOpen, onClose, onSubmit, courts }) => {
  const [formData, setFormData] = useState({
    courtId: '', // Added courtId
    location: '',
    date: '',
    time: '',
    skillLevel: '3.5',
    description: '',
    matchType: 'Singles',
    surface: 'Hard',
    duration: 1.5
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
    setTimeout(() => {
        setFormData({
            courtId: '',
            location: '',
            date: '',
            time: '',
            skillLevel: '3.5',
            description: '',
            matchType: 'Singles',
            surface: 'Hard',
            duration: 1.5
        })
    }, 500);
  };

  const handleSelectCourt = (court: any) => {
      setFormData({
          ...formData,
          courtId: court.id,
          location: court.name,
          surface: court.surface // Auto-set surface based on court
      });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-gray-50 rounded-t-[2rem] z-[60] h-[90vh] flex flex-col shadow-2xl max-w-md mx-auto"
          >
            {/* Header */}
            <div className="flex justify-between items-center p-6 bg-white rounded-t-[2rem] border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Host a Match</h2>
              <button onClick={onClose} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <form id="post-game-form" onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Match Type */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Match Type</label>
                        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                            {['Singles', 'Doubles', 'Rally'].map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setFormData({...formData, matchType: type})}
                                    className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${
                                        formData.matchType === type 
                                        ? 'bg-emerald-500 text-white shadow-md' 
                                        : 'text-gray-500 hover:bg-gray-50'
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Court Selection (Fixed Locations) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Select Court</label>
                        <div className="flex overflow-x-auto gap-3 pb-4 -mx-2 px-2 no-scrollbar">
                            {courts.map(court => {
                                const isSelected = formData.courtId === court.id;
                                return (
                                    <button
                                        key={court.id}
                                        type="button"
                                        onClick={() => handleSelectCourt(court)}
                                        className={`relative flex-shrink-0 w-40 rounded-xl overflow-hidden border-2 transition-all text-left group ${
                                            isSelected ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-transparent'
                                        }`}
                                    >
                                        <div className="h-24 w-full relative">
                                            <img src={court.image} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                                            {isSelected && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-emerald-500/20 backdrop-blur-[1px]">
                                                    <div className="bg-emerald-500 rounded-full p-1">
                                                        <Check size={16} className="text-white" strokeWidth={3} />
                                                    </div>
                                                </div>
                                            )}
                                            <span className="absolute bottom-2 left-2 text-white text-[10px] font-bold bg-black/50 px-1.5 py-0.5 rounded">
                                                {court.surface}
                                            </span>
                                        </div>
                                        <div className="p-2 bg-white">
                                            <p className="font-bold text-gray-900 text-xs truncate">{court.name}</p>
                                            <p className="text-[10px] text-gray-500 truncate">{court.location}</p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        <input 
                            type="text" 
                            required 
                            className="w-0 h-0 opacity-0 absolute" 
                            value={formData.location} 
                            onChange={() => {}}
                            onInvalid={(e) => (e.target as HTMLInputElement).setCustomValidity('Please select a court')}
                        />
                        {!formData.location && (
                            <p className="text-xs text-red-400 mt-1">Please select a court from the list.</p>
                        )}
                    </div>

                    {/* Date & Time */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Time & Date</label>
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                                <Calendar size={18} className="absolute left-3 top-3.5 text-gray-400" />
                                <input 
                                    required
                                    type="text" 
                                    className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                                    placeholder="Date"
                                    value={formData.date}
                                    onChange={e => setFormData({...formData, date: e.target.value})}
                                />
                            </div>
                            <div className="relative flex-1">
                                <Clock size={18} className="absolute left-3 top-3.5 text-gray-400" />
                                <input 
                                    required
                                    type="text" 
                                    className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                                    placeholder="Time"
                                    value={formData.time}
                                    onChange={e => setFormData({...formData, time: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Skill Level */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Target Level (NTRP)</label>
                        <div className="bg-white p-2 rounded-xl border border-gray-200 overflow-x-auto no-scrollbar">
                            <div className="flex gap-2">
                                {['2.5', '3.0', '3.5', '4.0', '4.5', '5.0+'].map(lvl => (
                                    <button
                                        key={lvl}
                                        type="button"
                                        onClick={() => setFormData({...formData, skillLevel: lvl})}
                                        className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
                                            formData.skillLevel === lvl
                                            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                                            : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                                        }`}
                                    >
                                        {lvl}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Notes</label>
                        <textarea 
                            className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none h-24 resize-none text-sm leading-relaxed"
                            placeholder="Tell players what to expect (e.g. bring new balls, splitting court fees...)"
                            value={formData.description}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                        />
                    </div>
                </form>
            </div>

            {/* Footer */}
            <div className="p-4 bg-white border-t border-gray-100 pb-safe">
                <Button type="submit" form="post-game-form" fullWidth disabled={!formData.location}>
                    Publish Game
                </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
