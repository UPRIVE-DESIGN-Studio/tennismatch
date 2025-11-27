
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Gift, Ticket } from 'lucide-react';
import { Button } from './Button';

interface DailyChestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClaim: (rewardType: 'xp' | 'booking', amount: number) => void;
}

export const DailyChestModal: React.FC<DailyChestModalProps> = ({ isOpen, onClose, onClaim }) => {
  const [chestState, setChestState] = useState<'closed' | 'shaking' | 'open'>('closed');
  const [reward, setReward] = useState<{ type: 'xp' | 'booking'; amount: number } | null>(null);

  const handleOpen = () => {
    if (chestState !== 'closed') return;
    
    setChestState('shaking');
    
    // Determine Reward
    const isRare = Math.random() > 0.8; // 20% chance for booking
    const newReward = isRare 
        ? { type: 'booking' as const, amount: 1 }
        : { type: 'xp' as const, amount: Math.floor(Math.random() * 150) + 50 }; // 50-200 XP
    
    setReward(newReward);

    // Sequence animations
    setTimeout(() => {
        setChestState('open');
        onClaim(newReward.type, newReward.amount);
    }, 1500);
  };

  const handleClose = () => {
      onClose();
      // Reset after exit
      setTimeout(() => {
          setChestState('closed');
          setReward(null);
      }, 500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={chestState === 'open' ? handleClose : undefined}
          />
          
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            className="relative z-10 w-full max-w-sm"
          >
             {/* Close Button */}
             {chestState === 'open' && (
                <button onClick={handleClose} className="absolute -top-12 right-0 text-white/50 hover:text-white transition-colors">
                    <X size={32} />
                </button>
             )}

            <div className="flex flex-col items-center text-center">
                
                {/* TITLE */}
                <motion.h2 
                    animate={{ opacity: chestState === 'open' ? 0 : 1 }}
                    className="text-3xl font-black text-white mb-8 tracking-tight drop-shadow-lg"
                >
                    {chestState === 'closed' ? "Daily Chest" : "Unlocking..."}
                </motion.h2>

                {/* CHEST ANIMATION */}
                <div className="relative w-48 h-48 mb-8 cursor-pointer" onClick={handleOpen}>
                    {/* Glow effect behind chest */}
                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-500/30 rounded-full blur-[60px] transition-all duration-500 ${chestState === 'open' ? 'opacity-100 scale-150 bg-amber-400/50' : 'opacity-0'}`} />
                    
                    {/* Light Beams */}
                    {chestState === 'open' && (
                        <motion.div 
                            initial={{ rotate: 0, opacity: 0 }}
                            animate={{ rotate: 360, opacity: 1 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200%] h-[200%]"
                        >
                            {[...Array(12)].map((_, i) => (
                                <div key={i} className="absolute top-1/2 left-1/2 w-full h-12 bg-gradient-to-r from-amber-200/20 to-transparent origin-left" style={{ rotate: `${i * 30}deg` }} />
                            ))}
                        </motion.div>
                    )}

                    <motion.div
                        animate={
                            chestState === 'shaking' 
                            ? { x: [-5, 5, -5, 5, 0], rotate: [-5, 5, -3, 3, 0] }
                            : chestState === 'open'
                            ? { scale: 0, opacity: 0 } // Hide chest when open to reveal item
                            : { y: [0, -10, 0] } // Idle hover
                        }
                        transition={
                            chestState === 'shaking' 
                            ? { duration: 0.5, repeat: 2 } 
                            : { duration: 3, repeat: Infinity, ease: "easeInOut" }
                        }
                        className="w-full h-full bg-amber-500 rounded-3xl border-4 border-amber-300 shadow-[0_20px_50px_rgba(245,158,11,0.3)] flex items-center justify-center relative overflow-hidden"
                    >
                        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-4 bg-amber-900/20" />
                        <div className="w-16 h-20 bg-amber-300/40 rounded-sm border-2 border-amber-200/50 relative z-10" />
                        <div className="absolute top-0 right-0 p-4">
                            <Sparkles className="text-amber-200 animate-pulse" />
                        </div>
                    </motion.div>
                </div>
                
                {/* REVEAL */}
                <AnimatePresence>
                    {chestState === 'open' && reward && (
                        <motion.div
                            initial={{ scale: 0, y: 50, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            transition={{ type: "spring", bounce: 0.5 }}
                            className="absolute top-10 flex flex-col items-center"
                        >
                            <div className="w-40 h-40 bg-white rounded-3xl shadow-2xl flex items-center justify-center mb-6 border-4 border-amber-200">
                                {reward.type === 'xp' ? (
                                    <div className="text-center">
                                        <div className="text-5xl mb-2">⚡️</div>
                                        <div className="text-4xl font-black text-amber-500">+{reward.amount}</div>
                                        <div className="text-xs font-bold text-gray-400 uppercase">XP</div>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <Ticket size={64} className="text-emerald-500 mb-2 mx-auto" />
                                        <div className="text-lg font-black text-emerald-600">Free Booking</div>
                                    </div>
                                )}
                            </div>
                            
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                            >
                                <h3 className="text-2xl font-bold text-white mb-2">
                                    {reward.type === 'xp' ? "Level Up Faster!" : "Court Time on Us!"}
                                </h3>
                                <p className="text-white/80 mb-8 max-w-xs mx-auto text-sm">
                                    {reward.type === 'xp' 
                                        ? `You earned ${reward.amount} XP. Keep playing to reach the next level.` 
                                        : "You've won a token for a free court booking. Use it anytime!"
                                    }
                                </p>
                                <Button onClick={handleClose} className="bg-white text-amber-600 hover:bg-amber-50 shadow-xl shadow-black/20">
                                    Awesome!
                                </Button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {chestState === 'closed' && (
                    <motion.p 
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-white/80 text-sm font-medium"
                    >
                        Tap to Open
                    </motion.p>
                )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
