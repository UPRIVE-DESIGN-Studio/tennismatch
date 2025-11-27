
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { Button } from './Button';
import { SkillLevel } from '../types';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLevel: SkillLevel | 'Any';
  onApply: (level: SkillLevel | 'Any') => void;
}

const LEVELS: (SkillLevel | 'Any')[] = ['Any', '2.5', '3.0', '3.5', '4.0', '4.5', '5.0+'];

export const FilterModal: React.FC<FilterModalProps> = ({ isOpen, onClose, currentLevel, onApply }) => {
  const [selected, setSelected] = React.useState<SkillLevel | 'Any'>(currentLevel);

  // Sync internal state when modal opens
  React.useEffect(() => {
    if (isOpen) setSelected(currentLevel);
  }, [isOpen, currentLevel]);

  const handleApply = () => {
    onApply(selected);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[2rem] z-50 p-6 shadow-2xl max-w-md mx-auto"
          >
            <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-6" />
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Filter Games</h2>
              <button onClick={onClose} className="p-2 bg-gray-50 rounded-full text-gray-400 hover:bg-gray-100 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Skill Level (NTRP)</label>
              <div className="flex flex-wrap gap-3">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelected(lvl)}
                    className={`relative px-5 py-3 rounded-2xl text-sm font-bold transition-all duration-200 border-2 ${
                      selected === lvl
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
                        : 'border-transparent bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {lvl === 'Any' ? 'Any' : lvl}
                    {selected === lvl && (
                        <div className="absolute -top-2 -right-2 bg-emerald-500 text-white rounded-full p-0.5">
                            <Check size={10} strokeWidth={4} />
                        </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pb-safe">
              <Button 
                variant="secondary" 
                onClick={() => setSelected('Any')}
                className="flex-1"
              >
                Reset
              </Button>
              <Button 
                variant="primary" 
                fullWidth 
                onClick={handleApply}
                className="flex-[2]"
              >
                Apply Filters
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
