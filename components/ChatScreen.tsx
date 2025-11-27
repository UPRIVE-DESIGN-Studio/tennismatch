import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, Calendar, Clock, MapPin } from 'lucide-react';
import { User, Message, Game } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import * as db from '../services/db';

interface ChatScreenProps {
  partner: User;
  initialMessages: Message[];
  onBack: () => void;
  relatedGame?: Game;
  onViewProfile?: (userId: string) => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ partner, initialMessages, onBack, relatedGame, onViewProfile }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;

    // Load messages
    const loadMessages = async () => {
      const msgs = await db.getMessages(user.id, partner.id);
      setMessages(msgs);
    };

    loadMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat:${user.id}:${partner.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `or(and(sender_id.eq.${user.id},receiver_id.eq.${partner.id}),and(sender_id.eq.${partner.id},receiver_id.eq.${user.id}))`,
      }, async (payload) => {
        const newMsg = payload.new as any;
        const message: Message = {
          id: newMsg.id,
          senderId: newMsg.sender_id,
          text: newMsg.text,
          timestamp: new Date(newMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, message]);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [user, partner.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user) return;

    const newMessage = await db.sendMessage(user.id, partner.id, inputText);
    if (newMessage) {
      setMessages(prev => [...prev, newMessage]);
      setInputText('');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 fixed inset-0 z-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm z-10">
          <div className="px-4 py-3 flex items-center gap-3 pt-safe-top">
            <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={24} className="text-gray-600" />
            </button>
            <button 
                onClick={() => onViewProfile?.(partner.id)}
                className="flex items-center gap-3 active:opacity-70 transition-opacity"
            >
                <div className="relative">
                    <img src={partner.avatar} alt={partner.name} className="w-10 h-10 rounded-full object-cover" />
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="text-left">
                    <h2 className="font-bold text-gray-900 leading-tight">{partner.name}</h2>
                    <p className="text-xs text-emerald-600 font-medium">NTRP {partner.skillLevel}</p>
                </div>
            </button>
          </div>
          
          {/* Related Game Context Banner */}
          {relatedGame && (
              <div className="bg-emerald-50 px-4 py-2 border-t border-emerald-100 flex items-center justify-between text-xs text-emerald-800">
                  <div className="flex items-center gap-2">
                       <span className="font-bold uppercase tracking-wider text-[10px] bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                           {relatedGame.hostId === user?.id ? "Your Game" : "Joined"}
                       </span>
                       <div className="flex items-center gap-1">
                           <MapPin size={12} />
                           <span className="font-medium truncate max-w-[120px]">{relatedGame.location}</span>
                       </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-80">
                      <span className="flex items-center gap-1"><Calendar size={12} /> {relatedGame.date}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {relatedGame.time}</span>
                  </div>
              </div>
          )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.senderId === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
                  isMe 
                    ? 'bg-emerald-500 text-white rounded-br-none' 
                    : 'bg-white text-gray-800 rounded-bl-none border border-gray-100'
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.text}</p>
                <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-emerald-100' : 'text-gray-400'}`}>
                  {msg.timestamp}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4 pb-safe-bottom">
        <form onSubmit={handleSend} className="flex gap-2 max-w-md mx-auto">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-gray-100 border-0 rounded-full px-5 py-3 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all outline-none"
          />
          <button 
            type="submit"
            disabled={!inputText.trim()}
            className="p-3 bg-emerald-500 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/30"
          >
            <Send size={20} className={inputText.trim() ? "translate-x-0.5" : ""} />
          </button>
        </form>
      </div>
    </div>
  );
};
