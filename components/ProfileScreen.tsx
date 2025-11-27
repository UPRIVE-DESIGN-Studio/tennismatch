
import React, { useState } from 'react';
import { User, Settings, CreditCard, FileText, HelpCircle, LogOut, ChevronRight, Shield, Bell, Zap, Users, Calendar, Trophy, Sun, Mountain, Lock, Gift, Ticket } from 'lucide-react';
import { BADGES } from '../constants';
import { Button } from './Button';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

interface ProfileScreenProps {
    currentUser: User;
    onOpenDailyChest: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ currentUser, onOpenDailyChest }) => {
  const { signOut } = useAuth();
  const [selectedBadge, setSelectedBadge] = useState<string | null>(null);

  // Gamification Logic
  const currentXP = currentUser.xp;
  const xpForNextLevel = 100 * (currentUser.level + 1); // Simple scale
  const xpForCurrentLevel = 100 * currentUser.level;
  const progressPercent = Math.min(100, Math.max(0, ((currentXP - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100));

  // Daily Chest Logic
  const lastClaimDate = currentUser.lastDailyChestClaim ? new Date(currentUser.lastDailyChestClaim) : new Date(0);
  const now = new Date();
  const isChestReady = now.getDate() !== lastClaimDate.getDate() || now.getMonth() !== lastClaimDate.getMonth();

  const IconMap: Record<string, any> = {
      'Zap': Zap,
      'Users': Users,
      'Calendar': Calendar,
      'Mountain': Mountain,
      'Trophy': Trophy,
      'Sun': Sun
  };

  const menuItems = [
    { icon: User, label: 'Personal Information', sub: 'Edit profile details' },
    { icon: Bell, label: 'Notifications', sub: 'Manage alerts' },
    { icon: CreditCard, label: 'Payment Methods', sub: 'Visa •••• 4242' },
    { icon: FileText, label: 'Documents', sub: 'Waivers & Terms' },
    { icon: Shield, label: 'Privacy & Security', sub: 'Password, FaceID' },
    { icon: Settings, label: 'App Settings', sub: 'Dark mode, Language' },
    { icon: HelpCircle, label: 'Help & Support', sub: 'FAQ, Contact Us' },
  ];

  return (
    <div className="pb-24 pt-4 px-4 bg-gray-50 min-h-screen">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>

        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6 flex items-center gap-4">
          <div className="relative">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-20 h-20 rounded-full object-cover border-4 border-emerald-50" />
            <div className="absolute bottom-0 right-0 bg-emerald-500 rounded-full p-1.5 border-2 border-white">
               <Settings size={12} className="text-white" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{currentUser.name}</h2>
            <div className="flex items-center gap-2 mt-1">
                 <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-md">
                     NTRP {currentUser.skillLevel}
                 </span>
                 <span className="text-gray-400 text-sm">Member since 2024</span>
            </div>
          </div>
        </div>

        {/* DAILY REWARDS SECTION */}
        <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Daily Chest */}
            <button
                onClick={isChestReady ? onOpenDailyChest : undefined}
                className={`rounded-3xl p-4 text-left relative overflow-hidden transition-all ${
                    isChestReady 
                    ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/30 active:scale-95' 
                    : 'bg-white border border-gray-100 opacity-80'
                }`}
            >
                {isChestReady && (
                     <div className="absolute top-0 right-0 p-2">
                        <span className="flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                        </span>
                     </div>
                )}
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-3 ${isChestReady ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-500'}`}>
                    <Gift size={20} />
                </div>
                <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${isChestReady ? 'text-amber-100' : 'text-gray-400'}`}>Daily Reward</p>
                <p className={`font-bold ${isChestReady ? 'text-white' : 'text-gray-900'}`}>
                    {isChestReady ? 'Ready to Open!' : 'Come back later'}
                </p>
            </button>

            {/* Wallet / Free Bookings */}
            <div className="rounded-3xl p-4 bg-white border border-gray-100 text-left">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center mb-3 bg-emerald-100 text-emerald-600">
                    <Ticket size={20} />
                </div>
                <p className="text-xs font-bold uppercase tracking-wider mb-1 text-gray-400">Inventory</p>
                <p className="font-bold text-gray-900">
                    {currentUser.freeBookingTokens} <span className="text-sm font-normal text-gray-500">Free Bookings</span>
                </p>
            </div>
        </div>

        {/* GAMIFICATION SECTION */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Your Journey</h3>
                    <p className="text-xs text-emerald-600 font-bold">Level {currentUser.level}</p>
                </div>
                <div className="text-right">
                    <span className="text-2xl font-black text-gray-900">{currentXP}</span>
                    <span className="text-xs text-gray-400 font-medium ml-1">XP</span>
                </div>
            </div>
            
            {/* Progress Bar */}
            <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden mb-6 relative">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full" 
                />
            </div>
            
            <div className="flex justify-between items-center mb-4">
                 <h4 className="text-sm font-bold text-gray-800">Badges</h4>
                 <span className="text-xs text-gray-400">{currentUser.unlockedBadgeIds.length} / {BADGES.length} Unlocked</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
                {BADGES.map((badge) => {
                    const isUnlocked = currentUser.unlockedBadgeIds.includes(badge.id);
                    const Icon = IconMap[badge.icon] || Trophy;

                    return (
                        <button
                            key={badge.id}
                            onClick={() => setSelectedBadge(badge.id)}
                            className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-2 p-2 border-2 transition-all relative overflow-hidden ${
                                isUnlocked 
                                ? 'bg-emerald-50 border-emerald-100 shadow-sm hover:scale-105 active:scale-95' 
                                : 'bg-gray-50 border-gray-100 grayscale opacity-70 hover:opacity-100'
                            }`}
                        >
                             <div className={`p-2 rounded-full ${isUnlocked ? 'bg-white text-emerald-500 shadow-sm' : 'bg-gray-200 text-gray-400'}`}>
                                 {isUnlocked ? <Icon size={20} fill="currentColor" className="opacity-20 absolute" /> : null}
                                 {isUnlocked ? <Icon size={20} /> : <Lock size={16} />}
                             </div>
                             <span className="text-[10px] font-bold text-center leading-tight">
                                 {badge.name}
                             </span>
                             {isUnlocked && (
                                 <div className="absolute top-1 right-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                             )}
                        </button>
                    )
                })}
            </div>
        </div>

        {/* Menu Items */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            {menuItems.map((item, index) => (
                <button 
                    key={index}
                    className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                >
                    <div className="bg-gray-50 p-3 rounded-xl text-emerald-600">
                        <item.icon size={20} />
                    </div>
                    <div className="flex-1 text-left">
                        <p className="font-semibold text-gray-900">{item.label}</p>
                        <p className="text-xs text-gray-400">{item.sub}</p>
                    </div>
                    <ChevronRight size={18} className="text-gray-300" />
                </button>
            ))}
        </div>

        <Button 
          variant="secondary" 
          fullWidth 
          className="text-red-500 hover:bg-red-50 hover:text-red-600"
          onClick={signOut}
        >
            <LogOut size={20} />
            Sign Out
        </Button>
        
        <p className="text-center text-gray-300 text-xs mt-8">Version 1.0.4 (Build 243)</p>
      </div>

      {/* Badge Detail Modal */}
      <AnimatePresence>
          {selectedBadge && (
              <div className="fixed inset-0 z-[80] flex items-center justify-center p-6">
                  <motion.div 
                     initial={{ opacity: 0 }} 
                     animate={{ opacity: 1 }} 
                     exit={{ opacity: 0 }} 
                     className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                     onClick={() => setSelectedBadge(null)}
                  />
                  <motion.div 
                     initial={{ scale: 0.8, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     exit={{ scale: 0.8, opacity: 0 }}
                     className="bg-white w-full max-w-xs rounded-3xl p-6 text-center relative z-10 shadow-2xl"
                  >
                      {(() => {
                          const badge = BADGES.find(b => b.id === selectedBadge)!;
                          const isUnlocked = currentUser.unlockedBadgeIds.includes(badge.id);
                          const Icon = IconMap[badge.icon] || Trophy;

                          return (
                              <>
                                <div className={`w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center border-4 ${isUnlocked ? 'bg-emerald-100 border-emerald-200 text-emerald-600' : 'bg-gray-100 border-gray-200 text-gray-400'}`}>
                                    {isUnlocked ? <Icon size={40} /> : <Lock size={40} />}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-1">{badge.name}</h3>
                                <p className={`text-sm font-bold mb-4 ${isUnlocked ? 'text-emerald-500' : 'text-gray-400'}`}>
                                    {isUnlocked ? 'Unlocked!' : 'Locked'}
                                </p>
                                <p className="text-gray-500 text-sm mb-6">{badge.description}</p>
                                
                                <div className="bg-gray-50 rounded-xl p-3 flex justify-between items-center">
                                    <span className="text-xs text-gray-500 uppercase font-bold">Reward</span>
                                    <span className="text-sm font-bold text-gray-900 flex items-center gap-1">
                                        +{badge.xpReward} <span className="text-xs text-gray-400">XP</span>
                                    </span>
                                </div>
                              </>
                          )
                      })()}
                  </motion.div>
              </div>
          )}
      </AnimatePresence>
    </div>
  );
};
