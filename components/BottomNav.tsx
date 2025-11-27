
import React from 'react';
import { Home, UserCheck, MessageCircle, CalendarDays, User } from 'lucide-react';
import { View } from '../types';

interface BottomNavProps {
  currentView: View;
  onChangeView: (view: View) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, onChangeView }) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Find' },
    { id: 'courts', icon: CalendarDays, label: 'Book' },
    { id: 'matches', icon: UserCheck, label: 'My Games' },
    { id: 'inbox', icon: MessageCircle, label: 'Messages' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe pt-2 px-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40">
      <div className="flex justify-between items-center max-w-md mx-auto h-16">
        {navItems.map((item) => {
          const isActive = currentView === item.id || 
            (item.id === 'inbox' && currentView === 'chat') || 
            (item.id === 'matches' && (currentView === 'swipe' || currentView === 'game-details'));
            
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id as View)}
              className={`flex flex-col items-center gap-1 transition-colors duration-200 min-w-[3rem] ${
                isActive ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon 
                size={24} 
                strokeWidth={isActive ? 2.5 : 2}
                className={isActive ? 'scale-110 transition-transform' : ''}
              />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
