import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, ShieldCheck, UserCheck } from 'lucide-react';
import { Message, User } from '../types';

interface ChatWindowProps {
  taskId: string;
  taskTitle: string;
  currentUser: User | null;
  messages: Message[];
  onSendMessage: (taskId: string, text: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  taskId,
  taskTitle,
  currentUser,
  messages,
  onSendMessage,
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(taskId, inputText.trim());
    setInputText('');
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden flex flex-col h-96 shadow-inner">
      {/* Chat Header */}
      <div className="bg-white/5 px-4 py-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <span className="font-bold text-white text-xs sm:text-sm">
            Task Coordination Chat
          </span>
        </div>
        <span className="text-[10px] text-slate-300 font-medium bg-white/10 px-2 py-0.5 rounded-full border border-white/10">
          {messages.length} Messages
        </span>
      </div>

      {/* Messages List Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3">
        {messages.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No messages yet. Ask questions or introduce yourself to coordinate task execution!
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = currentUser?.id === msg.senderId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400">
                  <span className="font-semibold text-slate-200">{msg.senderName}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-semibold uppercase ${
                      msg.senderRole === 'Organizer'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : msg.senderRole === 'Admin'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {msg.senderRole}
                  </span>
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                    isMe
                      ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/30 border border-indigo-400/30'
                      : 'bg-white/10 text-slate-100 border border-white/10 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 bg-white/5 border-t border-white/10 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={currentUser ? 'Write a message...' : 'Sign in to send a message'}
          disabled={!currentUser}
          className="flex-1 px-3.5 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!currentUser || !inputText.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white p-2.5 rounded-xl transition flex items-center justify-center cursor-pointer shrink-0 border border-indigo-400/30 shadow-md shadow-indigo-600/30"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
