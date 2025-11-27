
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, MapPin, Check, ChevronRight, X, Users, CreditCard, Star, ChevronLeft, Info, ScanLine, QrCode } from 'lucide-react';
import { Court, Booking, User } from '../types';
import { Button } from './Button';
import { useAuth } from '../contexts/AuthContext';

interface CourtBookingProps {
  courts: Court[];
  bookings: Booking[];
  friends: string[];
  matchedUsers: string[];
  usersCache?: Record<string, User>;
  initialCourtId?: string | null;
  initialParticipantIds?: string[];
  onBook: (courtId: string, date: string, time: string, duration: number, price: number, splitWith: string[]) => void;
  onCancel: (bookingId: string) => void;
  onReschedule: (bookingId: string, newDate: string, newTime: string) => void;
  onRespondToSplit: (bookingId: string, response: 'accept' | 'decline') => void;
}

type BookingStep = 'browse' | 'participants' | 'review' | 'success';

export const CourtBooking: React.FC<CourtBookingProps> = ({ 
  courts, 
  bookings, 
  friends, 
  matchedUsers,
  usersCache = {},
  initialCourtId,
  initialParticipantIds,
  onBook, 
  onCancel, 
  onReschedule,
  onRespondToSplit
}) => {
  const { user, userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'book' | 'my_bookings'>('book');
  const [bookingStep, setBookingStep] = useState<BookingStep>('browse');
  
  // Selection State
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);
  const [selectedDate, setSelectedDate] = useState('Today');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [duration, setDuration] = useState(1); // Hours
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [isSplitBill, setIsSplitBill] = useState(false);
  
  // Admin Scanner State
  const [showScanner, setShowScanner] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<'success' | null>(null);

  // Digital Pass State
  const [viewingPass, setViewingPass] = useState<Booking | null>(null);

  // Initialize with passed data if available
  useEffect(() => {
    if (initialCourtId) {
        const court = courts.find(c => c.id === initialCourtId);
        if (court) {
            setSelectedCourt(court);
            // Scroll to court or just let user see it selected
        }
    }
    if (initialParticipantIds && initialParticipantIds.length > 0) {
        setSelectedParticipants(initialParticipantIds);
    }
  }, [initialCourtId, initialParticipantIds, courts]);

  const userBookings = useMemo(() => bookings.filter(b => 
    (user && b.splitWith.includes(user.id)) || !b.invitedBy
  ).sort((a,b) => a.status === 'confirmed' ? -1 : 1), [bookings, user]);

  // --- Helpers ---
  const handleSlotSelect = (court: Court, time: string) => {
    if (selectedCourt?.id !== court.id || selectedTime !== time) {
        setSelectedCourt(court);
        setSelectedTime(time);
    } else {
        // Deselect
        setSelectedTime(null);
        setSelectedCourt(null);
    }
  };

  const calculateTotal = () => {
    if (!selectedCourt) return 0;
    return selectedCourt.pricePerHour * duration;
  };

  const calculatePerPerson = () => {
    const total = calculateTotal();
    const peopleCount = isSplitBill ? (selectedParticipants.length + 1) : 1;
    return total / peopleCount;
  };

  const handleConfirmBooking = () => {
    if (selectedCourt && selectedTime) {
       onBook(
           selectedCourt.id, 
           selectedDate, 
           selectedTime, 
           duration, 
           calculateTotal(), 
           isSplitBill ? selectedParticipants : []
       );
       setBookingStep('success');
    }
  };

  const resetFlow = () => {
      setBookingStep('browse');
      setSelectedTime(null);
      setSelectedCourt(null);
      setSelectedParticipants([]);
      setIsSplitBill(false);
      setDuration(1);
  };

  // --- Render Steps ---

  // 1. BROWSE VIEW (Tabs: Book vs My Bookings)
  if (bookingStep === 'browse') {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 pt-4 px-4 relative">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Courts</h1>
            <button 
                onClick={() => setShowScanner(true)}
                className="p-2 bg-gray-900 text-white rounded-full shadow-lg hover:scale-105 transition-transform"
            >
                <ScanLine size={20} />
            </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-200 p-1 rounded-xl mb-6">
            <button 
                onClick={() => setActiveTab('book')}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'book' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
            >
                Book Court
            </button>
            <button 
                onClick={() => setActiveTab('my_bookings')}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'my_bookings' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
            >
                My Bookings
            </button>
        </div>

        {/* --- BOOKING TAB CONTENT --- */}
        {activeTab === 'book' && (
             <div className="space-y-6 pb-20">
                {courts.map(court => (
                    <div key={court.id} id={`court-${court.id}`} className={`bg-white rounded-2xl overflow-hidden shadow-sm border transition-all duration-300 group ${selectedCourt?.id === court.id ? 'ring-2 ring-emerald-500 border-transparent shadow-emerald-100' : 'border-gray-100'}`}>
                        <div className="h-32 relative">
                            <img src={court.image} className="w-full h-full object-cover" alt={court.name} />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <div className="absolute bottom-3 left-3 text-white">
                                <h3 className="font-bold text-lg">{court.name}</h3>
                                <p className="text-xs opacity-90 flex items-center gap-1"><MapPin size={10} /> {court.location}</p>
                            </div>
                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-gray-900">
                                ${court.pricePerHour}/h
                            </div>
                        </div>
                        
                        <div className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                    court.surface === 'Clay' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                    court.surface === 'Grass' ? 'bg-green-50 text-green-700 border-green-200' :
                                    'bg-blue-50 text-blue-700 border-blue-200'
                                }`}>
                                    {court.surface}
                                </span>
                                <span className="text-xs text-gray-400">• {court.availableSlots.length} slots left</span>
                            </div>

                            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                                {court.availableSlots.map(time => {
                                    const isSelected = selectedCourt?.id === court.id && selectedTime === time;
                                    return (
                                        <button
                                            key={time}
                                            onClick={() => handleSlotSelect(court, time)}
                                            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                                                isSelected 
                                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-md transform scale-105' 
                                                : 'bg-gray-50 border-gray-100 text-gray-600 hover:border-emerald-200'
                                            }`}
                                        >
                                            {time}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* --- MY BOOKINGS TAB CONTENT --- */}
        {activeTab === 'my_bookings' && (
            <div className="space-y-4">
                {userBookings.length === 0 ? (
                    <div className="text-center py-10 text-gray-400">
                        <Calendar size={48} className="mx-auto mb-4 opacity-20" />
                        <p>No upcoming bookings.</p>
                    </div>
                ) : (
                    userBookings.map(booking => {
                        const court = courts.find(c => c.id === booking.courtId) || courts[0];
                        const isInvite = booking.status === 'pending_invite';
                        
                        if (isInvite) {
                             return (
                                <div key={booking.id} className="bg-white rounded-2xl p-4 border border-orange-100 shadow-sm relative overflow-hidden">
                                     <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-orange-400" />
                                     <div className="flex justify-between items-start mb-3 pl-2">
                                         <div>
                                             <span className="text-xs font-bold text-orange-500 uppercase tracking-wider">Split Request</span>
                                             <h3 className="font-bold text-gray-900 mt-1">{court.name}</h3>
                                             <p className="text-sm text-gray-500">{booking.date} @ {booking.time}</p>
                                         </div>
                                         <div className="text-right">
                                             <p className="font-bold text-gray-900">${booking.price / 2}</p>
                                             <p className="text-xs text-gray-400">your share</p>
                                         </div>
                                     </div>
                                     <div className="flex gap-2 pl-2">
                                         <button 
                                            onClick={() => onRespondToSplit(booking.id, 'decline')}
                                            className="flex-1 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                                         >
                                             Decline
                                         </button>
                                         <button 
                                             onClick={() => onRespondToSplit(booking.id, 'accept')}
                                             className="flex-1 py-2 rounded-lg bg-emerald-500 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20"
                                         >
                                             Accept & Pay
                                         </button>
                                     </div>
                                </div>
                             )
                        }

                        return (
                            <div 
                                key={booking.id} 
                                className={`bg-white rounded-2xl border relative overflow-hidden transition-all ${booking.status === 'cancelled' ? 'opacity-60 grayscale border-gray-100' : 'border-gray-200 shadow-sm hover:shadow-md'}`}
                            >
                                <div className="flex">
                                    {/* Left Ticket Stub */}
                                    <div className="flex-1 p-4 border-r border-dashed border-gray-200 relative">
                                         {/* Notch top/bottom */}
                                        <div className="absolute -top-2 -right-2 w-4 h-4 bg-gray-50 rounded-full" />
                                        <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-gray-50 rounded-full" />
                                        
                                        <div className="flex justify-between mb-2">
                                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${booking.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700'}`}>
                                                {booking.status}
                                            </span>
                                            <span className="text-xs font-mono text-gray-400">#{booking.id.slice(-4)}</span>
                                        </div>
                                        <h3 className="font-bold text-gray-900 text-lg leading-tight">{court.name}</h3>
                                        <div className="flex items-center gap-3 mt-3 text-sm text-gray-600">
                                            <div className="flex items-center gap-1"><Calendar size={14}/> {booking.date}</div>
                                            <div className="flex items-center gap-1"><Clock size={14}/> {booking.time}</div>
                                        </div>
                                    </div>

                                    {/* Right QR Stub */}
                                    <div 
                                        className="w-20 bg-gray-50 flex flex-col items-center justify-center cursor-pointer active:bg-gray-100 transition-colors"
                                        onClick={() => booking.status !== 'cancelled' && setViewingPass(booking)}
                                    >
                                        <QrCode size={32} className="text-gray-800 mb-1" />
                                        <span className="text-[10px] text-gray-500 font-medium">Pass</span>
                                    </div>
                                </div>
                                {booking.status !== 'cancelled' && (
                                    <div className="bg-gray-50 px-4 py-2 border-t border-gray-100 flex justify-between items-center">
                                        <button 
                                            onClick={() => onReschedule(booking.id, booking.date, "19:00")}
                                            className="text-xs font-bold text-emerald-600 hover:underline"
                                        >
                                            Reschedule
                                        </button>
                                        <button 
                                            onClick={() => onCancel(booking.id)}
                                            className="text-xs font-bold text-red-400 hover:text-red-500"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>
                        )
                    })
                )}
            </div>
        )}

        {/* Floating Action Bar (Only in Browse) */}
        <AnimatePresence>
            {selectedCourt && selectedTime && activeTab === 'book' && (
                <motion.div 
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-24 left-4 right-4 z-30"
                >
                    <button 
                        onClick={() => setBookingStep('participants')}
                        className="w-full bg-emerald-600 text-white p-4 rounded-2xl shadow-xl shadow-emerald-600/30 flex items-center justify-between group active:scale-[0.98] transition-all"
                    >
                        <div className="text-left">
                            <p className="text-emerald-100 text-xs font-bold uppercase tracking-wider mb-0.5">Selected Slot</p>
                            <p className="font-bold text-lg">{selectedTime} • {selectedCourt.name}</p>
                        </div>
                        <div className="flex items-center gap-3 pl-6 border-l border-emerald-500/50">
                            <span className="font-bold text-xl">${selectedCourt.pricePerHour}</span>
                            <div className="bg-white/20 p-2 rounded-full group-hover:bg-white/30 transition-colors">
                                <ChevronRight size={24} />
                            </div>
                        </div>
                    </button>
                </motion.div>
            )}
        </AnimatePresence>

        {/* --- MODALS FOR BROWSE SCREEN --- */}
        
        {/* Admin Scanner Modal */}
        <AnimatePresence>
            {showScanner && (
                <div className="fixed inset-0 z-[60] bg-black flex flex-col">
                    <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
                        <h3 className="text-white font-bold text-lg">Scan Booking</h3>
                        <button onClick={() => { setShowScanner(false); setScanResult(null); setIsScanning(false); }} className="p-2 bg-white/20 rounded-full text-white">
                            <X size={24} />
                        </button>
                    </div>
                    
                    <div className="flex-1 relative flex items-center justify-center">
                        {!scanResult ? (
                            <>
                                <div className="w-64 h-64 border-2 border-white/50 rounded-3xl relative overflow-hidden">
                                    <motion.div 
                                        animate={{ top: ['0%', '100%'] }}
                                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                        className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]"
                                    />
                                    <div className="absolute inset-0 border-[40px] border-black/50" />
                                </div>
                                <p className="absolute bottom-20 text-white/70 text-sm">Align QR code within frame</p>
                                
                                {/* Simulate Scan Trigger */}
                                <button 
                                    onClick={() => {
                                        setIsScanning(true);
                                        setTimeout(() => setScanResult('success'), 1500);
                                    }}
                                    className="absolute bottom-10 bg-white text-black font-bold px-6 py-3 rounded-full shadow-lg"
                                >
                                    {isScanning ? 'Scanning...' : 'Simulate Scan'}
                                </button>
                            </>
                        ) : (
                            <motion.div 
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="bg-white p-8 rounded-3xl text-center"
                            >
                                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Check size={40} className="text-emerald-500" strokeWidth={4} />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">Access Granted</h2>
                                <p className="text-gray-500 mt-2">Booking #3928 is valid.</p>
                            </motion.div>
                        )}
                    </div>
                </div>
            )}
        </AnimatePresence>

        {/* Digital Pass Modal */}
        <AnimatePresence>
            {viewingPass && (
                 <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        onClick={() => setViewingPass(null)}
                    />
                    <motion.div 
                         layoutId={`pass-${viewingPass.id}`}
                         className="bg-white w-full max-w-sm rounded-[2rem] overflow-hidden relative z-10 shadow-2xl"
                    >
                         <div className="bg-emerald-600 p-6 text-white text-center relative overflow-hidden">
                             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/20 to-transparent" />
                             <h2 className="text-2xl font-bold relative z-10">Court Pass</h2>
                             <p className="text-emerald-100 text-sm relative z-10">{viewingPass.date}</p>
                         </div>
                         <div className="p-8 flex flex-col items-center">
                             <div className="border-4 border-gray-900 rounded-2xl p-4 mb-6">
                                 <QrCode size={160} className="text-gray-900" />
                             </div>
                             <h3 className="text-xl font-bold text-gray-900 mb-1 text-center">
                                 {(courts.find(c => c.id === viewingPass.courtId) || courts[0]).name}
                             </h3>
                             <p className="text-gray-500 font-medium mb-6">{viewingPass.time} • {viewingPass.duration}h</p>
                             
                             <div className="w-full bg-gray-50 rounded-xl p-4 flex justify-between items-center">
                                 <div className="flex items-center gap-3">
                                    {userProfile && (
                                      <>
                                        <img src={userProfile.avatar} className="w-10 h-10 rounded-full" />
                                        <div className="text-left">
                                            <p className="text-xs font-bold text-gray-400 uppercase">Player</p>
                                            <p className="font-bold text-sm">{userProfile.name}</p>
                                        </div>
                                      </>
                                    )}
                                </div>
                                {viewingPass.splitWith.length > 0 && (
                                    <div className="flex -space-x-2">
                                        {viewingPass.splitWith.map(id => {
                                          const u = usersCache[id];
                                          return u ? (
                                            <img key={id} src={u.avatar} className="w-8 h-8 rounded-full border-2 border-white" alt={u.name} />
                                          ) : null;
                                        })}
                                     </div>
                                 )}
                             </div>
                         </div>
                         <button onClick={() => setViewingPass(null)} className="absolute top-4 right-4 text-white/80 hover:text-white">
                             <X size={24} />
                         </button>
                    </motion.div>
                 </div>
            )}
        </AnimatePresence>
      </div>
    );
  }

  // 2. PARTICIPANTS STEP (Full Screen)
  if (bookingStep === 'participants') {
      const allSuggestions = Array.from(new Set([...friends, ...matchedUsers]));

      return (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-0 z-50 bg-white flex flex-col"
          >
              <div className="px-6 py-6 pt-safe-top flex items-center justify-between border-b border-gray-100">
                  <button onClick={() => setBookingStep('browse')} className="p-2 -ml-2 hover:bg-gray-50 rounded-full">
                      <ChevronLeft size={24} />
                  </button>
                  <h2 className="font-bold text-lg">Who's Playing?</h2>
                  <div className="w-10" />
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Your Squad</h3>
                  
                  {/* Toggle Self */}
                  <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-2xl mb-6 border border-emerald-100">
                      <div className="relative">
                          {userProfile && <img src={userProfile.avatar} className="w-12 h-12 rounded-full" alt={userProfile.name} />}
                          <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-0.5 border-2 border-white">
                              <Check size={12} className="text-white" strokeWidth={4} />
                          </div>
                      </div>
                      <div>
                          <p className="font-bold text-gray-900">You</p>
                          <p className="text-xs text-emerald-600 font-bold">Organizer</p>
                      </div>
                  </div>

                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Friends & Recent Matches</h3>
                  <div className="space-y-3">
                      {allSuggestions.length > 0 ? allSuggestions.map(id => {
                          const u = usersCache[id];
                          if (!u) return null;
                          const isSelected = selectedParticipants.includes(id);
                          return (
                              <button
                                key={id}
                                onClick={() => {
                                    setSelectedParticipants(prev => 
                                        prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
                                    );
                                }}
                                className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all ${isSelected ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-gray-100'}`}
                              >
                                  <div className="flex items-center gap-3">
                                      <img src={user.avatar} className="w-10 h-10 rounded-full object-cover" />
                                      <div className="text-left">
                                          <p className="font-bold text-gray-900">{user.name}</p>
                                          <p className="text-xs text-gray-500">NTRP {user.skillLevel}</p>
                                      </div>
                                  </div>
                                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-emerald-500 border-emerald-500' : 'border-gray-200'}`}>
                                      {isSelected && <Check size={14} className="text-white" strokeWidth={4} />}
                                  </div>
                              </button>
                          );
                      }) : (
                          <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-2xl border border-dashed">
                              <p>No friends added yet.</p>
                          </div>
                      )}
                  </div>
              </div>

              <div className="p-6 border-t border-gray-100 pb-safe">
                  <Button fullWidth onClick={() => setBookingStep('review')}>
                      Continue ({selectedParticipants.length + 1})
                  </Button>
              </div>
          </motion.div>
      );
  }

  // 3. REVIEW STEP (Full Screen)
  if (bookingStep === 'review' && selectedCourt) {
      const total = calculateTotal();
      const perPerson = calculatePerPerson();

      return (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-0 z-50 bg-gray-50 flex flex-col"
          >
              <div className="px-6 py-6 pt-safe-top flex items-center justify-between">
                  <button onClick={() => setBookingStep('participants')} className="p-2 -ml-2 hover:bg-gray-200 rounded-full">
                      <ChevronLeft size={24} />
                  </button>
                  <h2 className="font-bold text-lg">Review Booking</h2>
                  <div className="w-10" />
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {/* Summary Card */}
                  <div className="bg-white rounded-3xl p-6 shadow-sm">
                      <div className="flex gap-4 mb-6">
                          <img src={selectedCourt.image} className="w-20 h-20 rounded-2xl object-cover" />
                          <div>
                              <h3 className="font-bold text-xl text-gray-900 leading-tight">{selectedCourt.name}</h3>
                              <p className="text-gray-500 text-sm mt-1">{selectedCourt.location}</p>
                          </div>
                      </div>
                      
                      <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                              <div className="flex items-center gap-3 text-gray-600">
                                  <Calendar size={18} />
                                  <span className="font-medium">{selectedDate}</span>
                              </div>
                              <button className="text-emerald-600 font-bold text-sm">Edit</button>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                              <div className="flex items-center gap-3 text-gray-600">
                                  <Clock size={18} />
                                  <span className="font-medium">{selectedTime} • {duration}h</span>
                              </div>
                              <div className="flex gap-1">
                                  {[1, 1.5, 2].map(d => (
                                      <button 
                                        key={d}
                                        onClick={() => setDuration(d)}
                                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${duration === d ? 'bg-black text-white' : 'bg-gray-200 text-gray-500'}`}
                                      >
                                          {d}h
                                      </button>
                                  ))}
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Payment Options */}
                  <div className="bg-white rounded-3xl p-6 shadow-sm">
                      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <CreditCard size={20} /> Payment
                      </h3>
                      
                      {selectedParticipants.length > 0 && (
                          <div className="flex items-center justify-between mb-6">
                              <div>
                                  <p className="font-bold text-gray-800">Split Bill Equally</p>
                                  <p className="text-xs text-gray-400">Request ${perPerson.toFixed(0)} from others</p>
                              </div>
                              <button 
                                onClick={() => setIsSplitBill(!isSplitBill)}
                                className={`w-14 h-8 rounded-full p-1 transition-colors ${isSplitBill ? 'bg-emerald-500' : 'bg-gray-200'}`}
                              >
                                  <div className={`w-6 h-6 bg-white rounded-full shadow-sm transform transition-transform ${isSplitBill ? 'translate-x-6' : 'translate-x-0'}`} />
                              </button>
                          </div>
                      )}

                      <div className="border-t border-dashed border-gray-200 pt-4 space-y-2">
                          <div className="flex justify-between text-gray-500">
                              <span>Subtotal ({duration}h)</span>
                              <span>${total}</span>
                          </div>
                          <div className="flex justify-between text-gray-500">
                              <span>Service Fee</span>
                              <span>$2.50</span>
                          </div>
                          <div className="flex justify-between items-end mt-4">
                              <span className="font-bold text-xl text-gray-900">Total</span>
                              <div className="text-right">
                                  <span className="font-bold text-2xl text-emerald-600">${total + 2.50}</span>
                                  {isSplitBill && (
                                      <p className="text-xs text-gray-400 font-medium">(${perPerson.toFixed(2)} / person)</p>
                                  )}
                              </div>
                          </div>
                      </div>
                  </div>
              </div>

              <div className="p-6 bg-white border-t border-gray-100 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                  <Button fullWidth onClick={handleConfirmBooking}>
                      Confirm & Pay
                  </Button>
              </div>
          </motion.div>
      );
  }

  // 4. SUCCESS STEP
  if (bookingStep === 'success') {
      return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-[60] bg-emerald-600 flex flex-col items-center justify-center p-6 text-center"
          >
              <div className="bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Check size={40} className="text-emerald-600" strokeWidth={4} />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Booked!</h2>
                  <p className="text-gray-500 mb-8">Your court is reserved. We've sent the invites to your squad.</p>
                  
                  <div className="bg-gray-50 rounded-2xl p-4 mb-8">
                       <p className="font-bold text-gray-900 text-lg">{selectedTime}</p>
                       <p className="text-gray-500 text-sm">{selectedDate} • {selectedCourt?.name}</p>
                  </div>

                  <Button fullWidth onClick={resetFlow}>
                      Done
                  </Button>
              </div>
          </motion.div>
      );
  }

  return null;
};
