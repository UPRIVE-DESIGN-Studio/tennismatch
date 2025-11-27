
import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useAnimation, PanInfo, AnimatePresence } from 'framer-motion';
import { Check, X, Info, ChevronLeft, MapPin } from 'lucide-react';
import { User, Game } from '../types';

interface SwipeDeckProps {
  game: Game;
  applicants: User[];
  onSwipe: (applicantId: string, direction: 'left' | 'right') => void;
  onClose: () => void;
}

export const SwipeDeck: React.FC<SwipeDeckProps> = ({ game, applicants, onSwipe, onClose }) => {
  const activeApplicant = applicants[0];
  const nextApplicant = applicants[1];

  // If no applicants left, show empty state
  if (!activeApplicant) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
        <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-emerald-500/10 border border-slate-800">
          <Check size={40} className="text-emerald-500" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">All Caught Up!</h2>
        <p className="text-slate-400 mb-8 max-w-xs leading-relaxed">
          You've reviewed everyone applying for the game at <span className="text-emerald-400 font-medium">{game.location}</span>.
        </p>
        <button
          onClick={onClose}
          className="px-8 py-4 bg-white text-slate-950 font-bold rounded-xl hover:scale-105 transition-transform active:scale-95"
        >
          Back to My Games
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-30 p-4 pt-safe-top flex items-center justify-between">
        <button
          onClick={onClose}
          className="p-3 bg-black/20 backdrop-blur-md rounded-full text-white hover:bg-white/10 transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="bg-black/30 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">
            <span className="text-white/90 text-sm font-semibold tracking-wide">Reviewing Applicants</span>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Card Stack Container */}
      <div className="flex-1 relative flex items-center justify-center w-full max-w-md mx-auto mt-6">
        <AnimatePresence>
          {/* We only render the Active Card in the AnimatePresence to handle its exit. 
              The 'Next Card' is rendered behind it statically until it becomes active. */}
          <CardStack 
            key={activeApplicant.id} // Key is crucial for AnimatePresence
            activeApplicant={activeApplicant}
            nextApplicant={nextApplicant}
            onSwipe={onSwipe}
          />
        </AnimatePresence>
      </div>
    </div>
  );
};

interface CardStackProps {
  activeApplicant: User;
  nextApplicant?: User;
  onSwipe: (id: string, direction: 'left' | 'right') => void;
}

const CardStack: React.FC<CardStackProps> = ({ activeApplicant, nextApplicant, onSwipe }) => {
  const x = useMotionValue(0);
  const controls = useAnimation();
  const [isDraggable, setIsDraggable] = useState(true);

  useEffect(() => {
    controls.start({ scale: 1, opacity: 1, y: 0 });
  }, [controls]);

  // --- Interpolations based on Drag X ---
  
  // Rotate the card slightly as you drag
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  
  // Stamp Opacity
  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const nopeOpacity = useTransform(x, [-50, -150], [0, 1]);

  // Background Card Animations (Scale up as front card moves away)
  const bgScale = useTransform(x, [-200, 0, 200], [1, 0.92, 1]);
  const bgOpacity = useTransform(x, [-200, 0, 200], [1, 0.6, 1]);

  const handleDragEnd = async (_: any, info: PanInfo) => {
    const threshold = 100;
    const velocity = info.velocity.x;

    if (info.offset.x > threshold || velocity > 500) {
      triggerSwipe('right');
    } else if (info.offset.x < -threshold || velocity < -500) {
      triggerSwipe('left');
    } else {
      // Snap back if not swiped far enough
      controls.start({ x: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
    }
  };

  const triggerSwipe = async (direction: 'left' | 'right') => {
    setIsDraggable(false); // Disable interaction during exit
    
    // Animate off screen
    await controls.start({
      x: direction === 'right' ? 500 : -500,
      rotate: direction === 'right' ? 20 : -20,
      opacity: 0,
      transition: { duration: 0.2, ease: "easeOut" }
    });

    // Trigger parent callback
    onSwipe(activeApplicant.id, direction);
  };

  return (
    <>
        {/* --- Background Card (The Next Person) --- */}
        {nextApplicant && (
            <motion.div
            style={{ scale: bgScale, opacity: bgOpacity }}
            className="absolute top-8 w-[90%] h-[65vh] bg-slate-800 rounded-3xl overflow-hidden pointer-events-none shadow-2xl"
            >
                <img
                    src={nextApplicant.avatar}
                    alt="Next"
                    className="w-full h-full object-cover grayscale opacity-50"
                />
                {/* Dark overlay to push it back visually */}
                <div className="absolute inset-0 bg-black/40" />
            </motion.div>
        )}

        {/* --- Foreground Card (Active) --- */}
        <motion.div
            drag={isDraggable ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.7}
            onDragEnd={handleDragEnd}
            animate={controls}
            style={{ x, rotate }}
            initial={{ scale: 0.95, opacity: 0, y: 50 }}
            exit={{ scale: 0.95, opacity: 0 }} // Fallback exit if parent unmounts it
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="absolute top-8 w-[90%] h-[65vh] bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden cursor-grab active:cursor-grabbing z-10"
        >
            {/* STAMPS */}
            <motion.div style={{ opacity: likeOpacity }} className="absolute top-10 left-8 z-20 pointer-events-none">
                <div className="border-[6px] border-emerald-500 text-emerald-500 rounded-xl px-4 py-0 font-black text-5xl -rotate-12 tracking-widest bg-black/10 backdrop-blur-sm shadow-lg">
                LIKE
                </div>
            </motion.div>
            <motion.div style={{ opacity: nopeOpacity }} className="absolute top-10 right-8 z-20 pointer-events-none">
                <div className="border-[6px] border-red-500 text-red-500 rounded-xl px-4 py-0 font-black text-5xl rotate-12 tracking-widest bg-black/10 backdrop-blur-sm shadow-lg">
                NOPE
                </div>
            </motion.div>

            {/* IMAGE */}
            <div className="relative w-full h-full">
                <img
                    src={activeApplicant.avatar}
                    alt={activeApplicant.name}
                    className="w-full h-full object-cover pointer-events-none"
                />
                
                {/* Gradient Mesh Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/10 to-slate-950/90 pointer-events-none" />

                {/* TEXT CONTENT */}
                <div className="absolute bottom-0 left-0 right-0 p-6 pb-8 text-white pointer-events-none">
                    <div className="flex items-end justify-between mb-2">
                        <h2 className="text-4xl font-extrabold tracking-tight shadow-black drop-shadow-lg">
                        {activeApplicant.name}
                        </h2>
                        <div className="mb-2 bg-emerald-500 px-3 py-1 rounded-lg shadow-lg shadow-emerald-900/50">
                            <span className="text-sm font-bold tracking-wider">NTRP {activeApplicant.skillLevel}</span>
                        </div>
                    </div>

                    <div className="h-0.5 w-full bg-white/20 mb-4 rounded-full" />

                    <div className="flex items-start gap-2 opacity-90">
                        <Info size={18} className="mt-1 flex-shrink-0 text-emerald-400" />
                        <p className="text-lg leading-snug font-medium text-slate-100 shadow-black drop-shadow-md">
                        {activeApplicant.bio || "No bio provided."}
                        </p>
                    </div>
                </div>
            </div>
        </motion.div>

        {/* --- Controls Container (Outside the card but technically part of the stack UI) --- */}
        <div className="fixed bottom-10 left-0 right-0 z-20 flex justify-center items-center gap-10 pointer-events-auto">
            <button
                onClick={() => triggerSwipe('left')}
                className="group w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center shadow-xl border border-slate-700 transition-all active:scale-90 hover:bg-slate-700"
            >
                <X size={32} className="text-red-500 group-hover:scale-110 transition-transform" strokeWidth={3} />
            </button>

            {/* Middle Button (Info/Super Like style - purely visual for now) */}
            <button className="w-12 h-12 bg-slate-800/50 rounded-full flex items-center justify-center backdrop-blur-sm border border-slate-700/50 text-sky-400">
                 <MapPin size={20} />
            </button>

            <button
                onClick={() => triggerSwipe('right')}
                className="group w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all active:scale-90 hover:bg-emerald-400 hover:shadow-[0_0_40px_rgba(16,185,129,0.6)]"
            >
                <Check size={40} className="text-white group-hover:scale-110 transition-transform" strokeWidth={4} />
            </button>
        </div>
    </>
  );
};
