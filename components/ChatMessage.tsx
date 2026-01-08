'use client';

import { Message } from '@/types';
import { hypertextToHtml } from '@/lib/utils';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-slide-up mb-4`}>
      <div className={`flex gap-3 max-w-3xl ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] flex items-center justify-center text-sm font-bold text-black animate-pulse-glow">
            AI
          </div>
        )}

        {/* Message Content */}
        <div className={`flex-1 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
          {!isUser && message.agentName && (
            <span className="text-xs font-semibold text-[#00ff88] mb-1 ml-1">
              {message.agentName}
            </span>
          )}
          <div
            className={`rounded-lg p-4 ${
              isUser
                ? 'bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black'
                : 'bg-[#0a0a0a] border border-[#1a1a1a] text-gray-200'
            }`}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <div
                className="chat-message-content max-w-none break-words"
                dangerouslySetInnerHTML={{
                  __html: hypertextToHtml(message.content),
                }}
              />
            )}
          </div>
          {message.createdAt && (
            <span className="text-xs text-gray-500 mt-1 ml-1">
              {new Date(message.createdAt).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>

        {/* User Avatar */}
        {isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center text-sm font-bold text-gray-300">
            You
          </div>
        )}
      </div>
    </div>
  );
}
