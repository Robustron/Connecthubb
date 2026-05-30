'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Send, Image as ImageIcon, Paperclip, MessageSquare, 
  Clock, CheckCircle, Navigation, Award, Smile 
} from 'lucide-react';
import { dbService } from '../../services/db';
import { ChatRoom, Message, Profile } from '../../types';
import GlassCard from '../../components/GlassCard';

export default function ChatPage() {
  const router = useRouter();

  // Data states
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  
  // Message input
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);

  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Initial authentication check & fetch rooms
  useEffect(() => {
    const fetchRooms = async () => {
      const user = await dbService.getCurrentUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setCurrentUser(user);

      const activeRooms = await dbService.getRooms();
      setRooms(activeRooms);
      
      // Auto-select first room if none is active
      if (activeRooms.length > 0 && !activeRoom) {
        setActiveRoom(activeRooms[0]);
      }
      setLoading(false);
    };

    fetchRooms();
  }, [router, activeRoom]);

  // Poll messages inside active chat room
  useEffect(() => {
    if (!activeRoom) return;

    const fetchMsgs = async () => {
      const msgs = await dbService.getMessages(activeRoom.id);
      setMessages(msgs);
    };

    fetchMsgs();
    
    // Poll every 2 seconds for chat updates to simulate real-time updates
    const interval = setInterval(fetchMsgs, 2000);
    return () => clearInterval(interval);
  }, [activeRoom]);

  // Scroll to bottom on new messages inside the messages container
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeRoom) return;

    const textToSend = inputText.trim();
    setInputText('');

    await dbService.sendMessage(activeRoom.id, textToSend);

    // Immediate local updates
    const msgs = await dbService.getMessages(activeRoom.id);
    setMessages(msgs);
    
    // Refresh rooms details for sidebar updates
    const activeRooms = await dbService.getRooms();
    setRooms(activeRooms);
  };

  if (loading || !currentUser) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin"></div>
        <p className="text-zinc-500 text-xs font-mono">Opening secure chat links...</p>
      </div>
    );
  }

  return (
    <div className="h-[75vh] flex gap-6 overflow-hidden max-w-6xl mx-auto py-2">
      
      {/* 1. ROOMS LIST SIDEBAR */}
      <GlassCard 
        hoverEffect={false} 
        className="w-full md:w-80 shrink-0 bg-zinc-900/60 border-white/10 flex flex-col p-4 h-full shadow-lg rounded-xl"
      >
        <h3 className="font-display font-semibold text-base text-zinc-200 flex items-center gap-2 mb-4">
          <MessageSquare className="h-5 w-5 text-sky-400" />
          Conversations
        </h3>
        
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {rooms.length > 0 ? (
            rooms.map((room) => {
              // Determine display name and avatar (the other user's info)
              const partnerName = room.seeker_id === currentUser.id ? room.provider_name : room.seeker_name;
              const partnerAvatar = room.seeker_id === currentUser.id ? room.provider_avatar : room.seeker_avatar;
              const isActive = activeRoom?.id === room.id;

              return (
                <button
                  key={room.id}
                  onClick={() => setActiveRoom(room)}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl border transition-all text-left cursor-pointer ${
                    isActive 
                      ? 'bg-zinc-800 border-sky-500/30 shadow-md shadow-sky-500/5' 
                      : 'border-white/10 bg-zinc-950/40 hover:bg-zinc-900'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={partnerAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${partnerName}`}
                    alt="avatar"
                    className="h-9 w-9 rounded-full object-cover shrink-0 border border-white/5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold text-xs text-zinc-200 truncate">{partnerName}</h4>
                    </div>
                    <p className="text-[10px] text-zinc-450 mt-1 truncate font-mono">{room.last_message}</p>
                  </div>
                </button>
              );
            })
          ) : (
            <p className="text-[11px] text-zinc-550 text-center py-10 font-mono">No active discussions.</p>
          )}
        </div>
      </GlassCard>

      {/* 2. CHAT FEED BLOCK */}
      <GlassCard 
        hoverEffect={false} 
        className="flex-1 bg-zinc-900/60 border-white/10 flex flex-col p-0 h-full relative overflow-hidden shadow-lg rounded-xl"
      >
        {activeRoom ? (
          <>
            {/* Thread Header */}
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-zinc-950/40">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    (activeRoom.seeker_id === currentUser.id ? activeRoom.provider_avatar : activeRoom.seeker_avatar) ||
                    `https://api.dicebear.com/7.x/bottts/svg?seed=${
                      activeRoom.seeker_id === currentUser.id ? activeRoom.provider_name : activeRoom.seeker_name
                    }`
                  }
                  alt="avatar"
                  className="h-9 w-9 rounded-full object-cover border border-white/5"
                />
                <div>
                  <h4 className="font-semibold text-xs text-zinc-200">
                    {activeRoom.seeker_id === currentUser.id ? activeRoom.provider_name : activeRoom.seeker_name}
                  </h4>
                  <span className="text-[9px] text-emerald-450 font-semibold flex items-center gap-1 font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                    Online
                  </span>
                </div>
              </div>
            </div>

            {/* Messages Body */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                const isMine = msg.sender_id === currentUser.id;
                return (
                  <div 
                    key={msg.id} 
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[70%] rounded-xl p-3.5 text-xs shadow-md ${
                        isMine 
                          ? 'bg-gradient-to-r from-sky-400 to-yellow-400 text-zinc-950 font-medium rounded-br-none shadow-sky-500/5' 
                          : 'bg-zinc-950 text-zinc-300 rounded-bl-none border border-white/10 shadow-lg'
                      }`}
                    >
                      <p className="leading-relaxed">{msg.text}</p>
                      
                      <div className={`flex items-center gap-1 mt-1.5 text-[8px] justify-end font-mono ${
                        isMine ? 'text-zinc-805/70' : 'text-zinc-500'
                      }`}>
                        <Clock className="h-2 w-2" />
                        <span>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {isMine && <CheckCircle className="h-2.5 w-2.5 text-zinc-950 fill-current shrink-0" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Message input footer */}
            <form 
              onSubmit={handleSendMessage} 
              className="p-4 border-t border-white/5 flex gap-2.5 items-center bg-zinc-950/40"
            >
              <button 
                type="button" 
                className="p-2.5 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
                title="Attach Files"
              >
                <Paperclip className="h-4.5 w-4.5" />
              </button>
              <button 
                type="button" 
                className="p-2.5 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
                title="Add Images"
              >
                <ImageIcon className="h-4.5 w-4.5" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message here..."
                className="flex-1 bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-colors"
              />

              <button
                type="submit"
                className="p-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 transition-all shadow-md font-bold cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-zinc-950/20">
            <MessageSquare className="h-10 w-10 text-zinc-500" />
            <h4 className="font-semibold text-sm text-zinc-400 mt-3 font-mono">Select a conversation thread to initiate chat.</h4>
          </div>
        )}
      </GlassCard>

    </div>
  );
}
