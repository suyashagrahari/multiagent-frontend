'use client';

export function LoadingIndicator({ text = 'Processing...' }: { text?: string }) {
  return (
    <div className="flex items-center gap-3 text-gray-400">
      <div className="agent-loading">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <span className="text-sm">{text}</span>
    </div>
  );
}

export function AgentTypingIndicator() {
  return (
    <div className="flex items-start gap-3 animate-slide-up">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] flex items-center justify-center text-sm font-bold text-black">
        AI
      </div>
      <div className="flex-1 bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg p-4">
        <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
          <span className="font-semibold text-[#00ff88]">Agent</span>
          <span className="text-xs">is typing</span>
        </div>
        <div className="agent-loading">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
}
