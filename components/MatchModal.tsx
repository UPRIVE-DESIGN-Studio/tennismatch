import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Sparkles } from 'lucide-react';
import { User } from '../types';
import { Button } from './Button';

interface MatchModalProps {
  isOpen: boolean;
  partner: User | null;
  onClose: () => void;
  onSendMessage: () => void;
}

export const MatchModal: React.FC<MatchModalProps> = ({ isOpen, partner, onClose, onSendMessage }) => {
  if (!partner) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-emerald-900/60 backdrop-blur-md pointer-events-auto"
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-2xl text-center overflow-hidden relative pointer-events-auto"
          >
            {/* Background decoration */}
            <div className="absolute -top-20 -left-20 w-40 h-40 bg-emerald-100 rounded-full blur-3xl opacity-50" />
            <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-emerald-100 rounded-full blur-3xl opacity-50" />

            <div className="relative">
                <div className="absolute -top-2 -right-2">
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors bg-white/50 rounded-full p-2">
                    <X size={24} />
                </button>
                </div>

                <motion.div 
                    initial={{ scale: 0, rotate: -10 }}
                    animate={{ scale: 1, rotate: -6 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="mb-8 relative inline-block mt-4"
                >
                    <span className="font-sans text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600 tracking-tighter">
                        It's a Match!
                    </span>
                    <motion.div 
                        animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 2, repeatDelay: 1 }}
                        className="absolute -top-4 -right-8 text-yellow-400"
                    >
                        <Sparkles size={32} fill="currentColor" />
                    </motion.div>
                </motion.div>

                <p className="text-gray-600 mb-8 relative z-10">
                You and <span className="font-bold text-gray-900">{partner.name}</span> are set to play.
                </p>

                <div className="flex justify-center items-center mb-10 relative h-24">
                    <motion.div 
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: -15, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="absolute"
                    >
                        <img src="https://picsum.photos/id/1005/200/200" alt="Me" className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover" />
                    </motion.div>
                    
                    <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.6 }}
                        className="z-20 bg-white rounded-full p-2 shadow-sm border border-emerald-100"
                    >
                        <div className="bg-emerald-500 rounded-full p-1">
                             <Sparkles size={16} className="text-white" />
                        </div>
                    </motion.div>

                    <motion.div 
                         initial={{ x: 50, opacity: 0 }}
                         animate={{ x: 15, opacity: 1 }}
                         transition={{ delay: 0.4 }}
                         className="absolute"
                    >
                        <img src={partner.avatar} alt="Partner" className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover" />
                    </motion.div>
                </div>

                <div className="space-y-3 relative z-10">
                    <Button fullWidth onClick={onSendMessage} className="shadow-emerald-500/20">
                        <MessageCircle size={20} />
                        Send Message
                    </Button>
                    
                    <button onClick={onClose} className="w-full py-3 text-sm text-gray-500 font-medium hover:text-gray-800 transition-colors">
                        Keep Playing
                    </button>
                </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};