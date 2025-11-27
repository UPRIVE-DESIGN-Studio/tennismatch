import { supabase } from '../lib/supabase';
import type { User, Game, Message, Booking, Court } from '../types';

// User operations
export const getUser = async (userId: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) return null;

  const { data: badges } = await supabase
    .from('user_badges')
    .select('badge_id')
    .eq('user_id', userId);

  return {
    id: data.id,
    name: data.name,
    avatar: data.avatar || 'https://picsum.photos/id/1005/200/200',
    skillLevel: data.skill_level as any,
    bio: data.bio || undefined,
    xp: data.xp,
    level: data.level,
    unlockedBadgeIds: badges?.map(b => b.badge_id) || [],
    lastDailyChestClaim: data.last_daily_chest_claim,
    freeBookingTokens: data.free_booking_tokens,
  };
};

export const getUsers = async (userIds: string[]): Promise<User[]> => {
  if (userIds.length === 0) return [];
  
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .in('id', userIds);

  if (error || !data) return [];

  const userIdsSet = new Set(userIds);
  const users = await Promise.all(
    data.map(async (user) => {
      const { data: badges } = await supabase
        .from('user_badges')
        .select('badge_id')
        .eq('user_id', user.id);

      return {
        id: user.id,
        name: user.name,
        avatar: user.avatar || 'https://picsum.photos/id/1005/200/200',
        skillLevel: user.skill_level as any,
        bio: user.bio || undefined,
        xp: user.xp,
        level: user.level,
        unlockedBadgeIds: badges?.map(b => b.badge_id) || [],
        lastDailyChestClaim: user.last_daily_chest_claim,
        freeBookingTokens: user.free_booking_tokens,
      };
    })
  );

  return users.filter(u => userIdsSet.has(u.id));
};

// Game operations
export const getGames = async (filters?: { status?: string; hostId?: string }): Promise<Game[]> => {
  let query = supabase.from('games').select('*, game_applicants(user_id)');

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.hostId) {
    query = query.eq('host_id', filters.hostId);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((game: any) => ({
    id: game.id,
    hostId: game.host_id,
    courtId: game.court_id || undefined,
    location: game.location,
    date: game.date,
    time: game.time,
    skillLevel: game.skill_level as any,
    description: game.description,
    status: game.status,
    applicants: game.game_applicants?.map((a: any) => a.user_id) || [],
    matchedUserId: game.matched_user_id || undefined,
  }));
};

export const createGame = async (game: Omit<Game, 'id' | 'applicants'>): Promise<Game | null> => {
  const { data, error } = await supabase
    .from('games')
    .insert({
      host_id: game.hostId,
      court_id: game.courtId || null,
      location: game.location,
      date: game.date,
      time: game.time,
      skill_level: game.skillLevel,
      description: game.description,
      status: game.status || 'open',
      matched_user_id: game.matchedUserId || null,
    })
    .select()
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    hostId: data.host_id,
    courtId: data.court_id || undefined,
    location: data.location,
    date: data.date,
    time: data.time,
    skillLevel: data.skill_level as any,
    description: data.description,
    status: data.status,
    applicants: [],
    matchedUserId: data.matched_user_id || undefined,
  };
};

export const updateGame = async (gameId: string, updates: Partial<Game>): Promise<boolean> => {
  const dbUpdates: any = {};
  if (updates.status !== undefined) dbUpdates.status = updates.status;
  if (updates.matchedUserId !== undefined) dbUpdates.matched_user_id = updates.matchedUserId;

  const { error } = await supabase
    .from('games')
    .update(dbUpdates)
    .eq('id', gameId);

  return !error;
};

export const applyToGame = async (gameId: string, userId: string): Promise<boolean> => {
  const { error } = await supabase
    .from('game_applicants')
    .insert({ game_id: gameId, user_id: userId });

  return !error;
};

export const removeApplicant = async (gameId: string, userId: string): Promise<boolean> => {
  const { error } = await supabase
    .from('game_applicants')
    .delete()
    .eq('game_id', gameId)
    .eq('user_id', userId);

  return !error;
};

// Message operations
export const getMessages = async (userId1: string, userId2: string): Promise<Message[]> => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`)
    .order('created_at', { ascending: true });

  if (error || !data) return [];

  return data.map((msg) => ({
    id: msg.id,
    senderId: msg.sender_id,
    text: msg.text,
    timestamp: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }));
};

export const sendMessage = async (senderId: string, receiverId: string, text: string): Promise<Message | null> => {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      sender_id: senderId,
      receiver_id: receiverId,
      text,
    })
    .select()
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    senderId: data.sender_id,
    text: data.text,
    timestamp: new Date(data.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
};

// Booking operations
export const getBookings = async (userId: string): Promise<Booking[]> => {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, booking_participants(user_id)')
    .or(`user_id.eq.${userId},invited_by.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((booking: any) => ({
    id: booking.id,
    courtId: booking.court_id,
    date: booking.date,
    time: booking.time,
    duration: booking.duration,
    price: booking.price,
    status: booking.status as any,
    paymentStatus: booking.payment_status as any,
    splitWith: booking.booking_participants?.map((p: any) => p.user_id) || [],
    invitedBy: booking.invited_by || undefined,
  }));
};

export const createBooking = async (booking: Omit<Booking, 'id'>): Promise<Booking | null> => {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      court_id: booking.courtId,
      user_id: booking.splitWith[0] || '', // Primary user
      date: booking.date,
      time: booking.time,
      duration: booking.duration,
      price: booking.price,
      status: booking.status || 'confirmed',
      payment_status: booking.paymentStatus || 'paid',
      invited_by: booking.invitedBy || null,
    })
    .select()
    .single();

  if (error || !data) return null;

  // Add participants
  if (booking.splitWith.length > 0) {
    await supabase
      .from('booking_participants')
      .insert(booking.splitWith.map(userId => ({
        booking_id: data.id,
        user_id: userId,
      })));
  }

  return {
    id: data.id,
    courtId: data.court_id,
    date: data.date,
    time: data.time,
    duration: data.duration,
    price: data.price,
    status: data.status as any,
    paymentStatus: data.payment_status as any,
    splitWith: booking.splitWith,
    invitedBy: data.invited_by || undefined,
  };
};

export const updateBooking = async (bookingId: string, updates: Partial<Booking>): Promise<boolean> => {
  const dbUpdates: any = {};
  if (updates.status !== undefined) dbUpdates.status = updates.status;
  if (updates.paymentStatus !== undefined) dbUpdates.payment_status = updates.paymentStatus;
  if (updates.date !== undefined) dbUpdates.date = updates.date;
  if (updates.time !== undefined) dbUpdates.time = updates.time;

  const { error } = await supabase
    .from('bookings')
    .update(dbUpdates)
    .eq('id', bookingId);

  return !error;
};

export const deleteBooking = async (bookingId: string): Promise<boolean> => {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  return !error;
};

// Court operations
export const getCourts = async (): Promise<Court[]> => {
  const { data, error } = await supabase
    .from('courts')
    .select('*')
    .order('name');

  if (error || !data) return [];

  return data.map((court) => ({
    id: court.id,
    name: court.name,
    image: court.image,
    location: court.location,
    surface: court.surface as any,
    pricePerHour: court.price_per_hour,
    rating: court.rating,
    availableSlots: court.available_slots || [],
  }));
};

// Friends operations
export const getFriends = async (userId: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from('friends')
    .select('friend_id')
    .eq('user_id', userId);

  if (error || !data) return [];

  return data.map(f => f.friend_id);
};

export const addFriend = async (userId: string, friendId: string): Promise<boolean> => {
  const { error } = await supabase
    .from('friends')
    .insert({ user_id: userId, friend_id: friendId });

  return !error;
};

export const removeFriend = async (userId: string, friendId: string): Promise<boolean> => {
  const { error } = await supabase
    .from('friends')
    .delete()
    .eq('user_id', userId)
    .eq('friend_id', friendId);

  return !error;
};

