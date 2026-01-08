'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { Conversation, Message, Task, TaskStats } from '@/types';
import { ChatMessage } from '@/components/ChatMessage';
import { AgentTypingIndicator, LoadingIndicator } from '@/components/LoadingIndicator';
import { PreviewRenderer } from '@/components/PreviewRenderer';
import { formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks' | 'preview'>('chat');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskStats, setTaskStats] = useState<TaskStats>({ total: 0, pending: 0, in_progress: 0, completed: 0 });
  const [currentFilter, setCurrentFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [landingPageCode, setLandingPageCode] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [hasCheckedForCode, setHasCheckedForCode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Check authentication
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      if (!token) {
        router.push('/');
        return;
      }
      if (userData) {
        setUser(JSON.parse(userData));
      }
    }
  }, [router]);

  useEffect(() => {
    if (user) {
      loadConversations();
      loadTaskStats();
      loadTasks();
    }
  }, [user]);

  useEffect(() => {
    if (currentConversationId) {
      loadMessages(currentConversationId);
      // Reset code check when switching conversations
      setHasCheckedForCode(false);
      setLandingPageCode(null);
    }
  }, [currentConversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getConversations();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error('Load conversations error:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNewConversation = async () => {
    try {
      const data = await apiClient.createConversation('New Chat');
      await loadConversations();
      setCurrentConversationId(data.conversation._id);
    } catch (error) {
      console.error('Create conversation error:', error);
    }
  };

  const selectConversation = async (id: string) => {
    setCurrentConversationId(id);
  };

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this conversation?')) return;

    try {
      await apiClient.deleteConversation(id);
      if (currentConversationId === id) {
        setCurrentConversationId(null);
        setMessages([]);
      }
      await loadConversations();
    } catch (error) {
      console.error('Delete conversation error:', error);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const data = await apiClient.getMessages(conversationId);
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Load messages error:', error);
    }
  };

  const loadLatestLandingPageCode = async () => {
    if (!currentConversationId) {
      console.log('No conversation selected');
      return;
    }

    setLoadingPreview(true);
    try {
      console.log('🔍 Fetching latest landing page code...');
      const data = await apiClient.getLatestLandingPage(currentConversationId);

      if (data.success && data.hasCode && data.landingPage) {
        setLandingPageCode(data.landingPage.code);
        setHasCheckedForCode(true);
        console.log('✅ Landing page code loaded:', data.message);
      } else {
        setLandingPageCode(null);
        setHasCheckedForCode(true);
        console.log('⚠️ No landing page code found for this conversation');
      }
    } catch (error) {
      console.error('❌ Load landing page error:', error);
      setLandingPageCode(null);
      setHasCheckedForCode(true);
    } finally {
      setLoadingPreview(false);
    }
  };

  const saveLandingPageCode = async (newCode: string) => {
    if (!currentConversationId) return;

    try {
      await apiClient.updateLandingPage(currentConversationId, newCode);
      console.log('Landing page code saved');
    } catch (error) {
      console.error('Save landing page error:', error);
    }
  };

  const handleCodeChange = (newCode: string) => {
    setLandingPageCode(newCode);
    // Debounce the save operation
    const timeoutId = setTimeout(() => {
      saveLandingPageCode(newCode);
    }, 1000); // Save after 1 second of no changes

    return () => clearTimeout(timeoutId);
  };

  const sendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentConversationId) {
      alert('Please select or create a conversation first');
      return;
    }

    const input = inputRef.current;
    if (!input) return;

    const content = input.value.trim();
    if (!content) return;

    // Add user message immediately
    const userMessage: Message = {
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    input.value = '';

    setSending(true);
    setIsTyping(true);

    try {
      const data = await apiClient.sendMessage(currentConversationId, content);
      if (data.success && data.message) {
        const messageContent = data.message.content;

        setMessages((prev) => [
          ...prev,
          {
            role: 'agent',
            content: messageContent,
            agentName: data.message.agentName || 'Agent',
            createdAt: new Date().toISOString(),
          },
        ]);

        // Extract landing page code if present - try multiple methods
        let extractedCode = null;

        // Method 1: Look for special markers
        const markerMatch = messageContent.match(/---CODE_START---\n([\s\S]*?)\n---CODE_END---/);
        if (markerMatch) {
          extractedCode = markerMatch[1].trim();
        }

        // Method 2: Look for code blocks
        if (!extractedCode) {
          const codeBlockMatch = messageContent.match(/```(?:jsx?|tsx?|javascript)?\n([\s\S]*?)```/);
          if (codeBlockMatch) {
            extractedCode = codeBlockMatch[1].trim();
          }
        }

        // Method 3: Check if entire message looks like code
        if (!extractedCode && messageContent.includes('export default') &&
            (messageContent.includes('LandingPage') || messageContent.includes('function') || messageContent.includes('const'))) {
          extractedCode = messageContent.trim();
        }

        // If code was extracted and looks like a landing page component
        if (extractedCode &&
            (extractedCode.includes('LandingPage') ||
             (extractedCode.includes('export default') && extractedCode.includes('return')))) {
          console.log('Landing page code extracted, length:', extractedCode.length);
          setLandingPageCode(extractedCode);
          setHasCheckedForCode(true); // Mark as checked since we just got fresh code

          // Auto-switch to preview tab
          setTimeout(() => {
            setActiveTab('preview');
          }, 500);
        }

        // Reload tasks in case they were modified
        loadTasks();
        loadTaskStats();
      }
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          content: `Error: ${error.message || 'Failed to send message'}`,
          agentName: 'System',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
      setIsTyping(false);
    }
  };

  const loadTasks = async (status?: string) => {
    try {
      const data = await apiClient.getTasks(status || undefined);
      setTasks(data.tasks || []);
    } catch (error) {
      console.error('Load tasks error:', error);
    }
  };

  const loadTaskStats = async () => {
    try {
      const data = await apiClient.getTaskStats();
      setTaskStats(data.stats || { total: 0, pending: 0, in_progress: 0, completed: 0 });
    } catch (error) {
      console.error('Load task stats error:', error);
    }
  };

  const filterTasks = (filter: string) => {
    setCurrentFilter(filter);
    loadTasks(filter === 'all' ? undefined : filter);
  };

  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      await apiClient.updateTaskStatus(taskId, newStatus);
      await loadTasks(currentFilter === 'all' ? undefined : currentFilter);
      await loadTaskStats();
    } catch (error) {
      console.error('Update task status error:', error);
      alert('Failed to update task status');
    }
  };

  const deleteTask = async (taskId: number) => {
    if (!confirm('Delete this task?')) return;

    try {
      await apiClient.deleteTask(taskId);
      await loadTasks(currentFilter === 'all' ? undefined : currentFilter);
      await loadTaskStats();
    } catch (error) {
      console.error('Delete task error:', error);
      alert('Failed to delete task');
    }
  };

  const handleLogout = async () => {
    try {
      await apiClient.logout();
      localStorage.clear();
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.clear();
      router.push('/');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <LoadingIndicator text="Loading..." />
      </div>
    );
  }

  return (
    <div className="h-screen bg-black text-gray-200 flex flex-col overflow-hidden">
      {/* Top Navigation */}
      <nav className="bg-[#0a0a0a] border-b border-[#1a1a1a] shadow-lg flex-shrink-0">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] flex items-center justify-center text-lg font-bold text-black animate-pulse-glow">
                🤖
              </div>
              <h1 className="text-2xl font-bold gradient-text">Multi-Agent System</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-400 font-semibold">{user.name || 'User'}</span>
              <button
                onClick={() => router.push('/blogs')}
                className="bg-gradient-to-r from-[#00ff88] to-[#00d4ff] hover:opacity-90 text-black px-4 py-2 rounded-lg transition-all font-medium"
              >
                📝 My Blogs
              </button>
              <button
                onClick={handleLogout}
                className="bg-[#1a1a1a] hover:bg-[#2a2a2a] px-4 py-2 rounded-lg transition-colors border border-[#2a2a2a]"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6 flex-1 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
          {/* Sidebar */}
          <div className="lg:col-span-1 flex flex-col space-y-6 overflow-hidden">
            {/* Task Stats */}
            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg p-6 flex-shrink-0">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span>📊</span> Task Stats
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Total</span>
                  <span className="font-bold text-[#00ff88]">{taskStats.total}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Pending</span>
                  <span className="font-bold text-yellow-500">{taskStats.pending}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">In Progress</span>
                  <span className="font-bold text-blue-500">{taskStats.in_progress}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Completed</span>
                  <span className="font-bold text-green-500">{taskStats.completed}</span>
                </div>
              </div>
            </div>

            {/* Conversations List */}
            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg p-4 flex flex-col flex-1 min-h-0">
              <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>💬</span> Conversations
                </h2>
                <button
                  onClick={createNewConversation}
                  className="bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black px-3 py-1 rounded-lg hover:shadow-lg hover:shadow-[#00ff88]/30 text-sm font-semibold transition-all"
                >
                  + New
                </button>
              </div>
              <div className="space-y-2 flex-1 overflow-y-auto min-h-0">
                {loading ? (
                  <LoadingIndicator text="Loading..." />
                ) : conversations.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">No conversations yet</p>
                ) : (
                  conversations.map((conv) => (
                    <div
                      key={conv._id}
                      onClick={() => selectConversation(conv._id)}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        currentConversationId === conv._id
                          ? 'bg-[#00ff88]/10 border border-[#00ff88]/30'
                          : 'bg-[#1a1a1a] hover:bg-[#2a2a2a] border border-transparent'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-white truncate">{conv.title}</p>
                          <p className="text-xs text-gray-500">{formatDate(conv.updatedAt)}</p>
                        </div>
                        <button
                          onClick={(e) => deleteConversation(conv._id, e)}
                          className="ml-2 text-red-500 hover:text-red-400 text-sm transition-colors"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 flex flex-col min-h-0 overflow-hidden">
            {/* Tabs */}
            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-t-lg flex-shrink-0">
              <div className="flex border-b border-[#1a1a1a]">
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 py-4 px-6 text-center font-semibold transition-all ${
                    activeTab === 'chat'
                      ? 'text-[#00ff88] border-b-2 border-[#00ff88] bg-[#00ff88]/5'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  💬 Chat Assistant
                </button>
                <button
                  onClick={() => {
                    setActiveTab('tasks');
                    loadTasks();
                  }}
                  className={`flex-1 py-4 px-6 text-center font-semibold transition-all ${
                    activeTab === 'tasks'
                      ? 'text-[#00ff88] border-b-2 border-[#00ff88] bg-[#00ff88]/5'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  📋 My Tasks
                </button>
                <button
                  onClick={() => {
                    setActiveTab('preview');
                    // Load code when Preview tab is clicked
                    if (!hasCheckedForCode) {
                      loadLatestLandingPageCode();
                    }
                  }}
                  className={`flex-1 py-4 px-6 text-center font-semibold transition-all relative ${
                    activeTab === 'preview'
                      ? 'text-[#00ff88] border-b-2 border-[#00ff88] bg-[#00ff88]/5'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  🎨 Preview
                  {landingPageCode && activeTab !== 'preview' && (
                    <span className="absolute top-2 right-2 flex items-center gap-1">
                      <span className="w-2 h-2 bg-[#00ff88] rounded-full animate-pulse"></span>
                      <span className="text-xs text-[#00ff88]">Ready</span>
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Chat Tab */}
            {activeTab === 'chat' && (
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] border-t-0 rounded-b-lg flex flex-col flex-1 min-h-0 overflow-hidden">
                {!currentConversationId ? (
                  <div className="flex-1 flex items-center justify-center text-center p-6">
                    <div>
                      <p className="text-2xl mb-4 text-white">👋 Welcome!</p>
                      <p className="text-gray-400 mb-6">Start a new conversation or select an existing one</p>
                      <button
                        onClick={createNewConversation}
                        className="bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black px-6 py-3 rounded-lg hover:shadow-lg hover:shadow-[#00ff88]/30 font-semibold transition-all"
                      >
                        Start New Chat
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
                      {messages.map((msg, idx) => (
                        <ChatMessage key={idx} message={msg} />
                      ))}
                      {isTyping && <AgentTypingIndicator />}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="border-t border-[#1a1a1a] p-6 flex-shrink-0">
                      <form onSubmit={sendMessage} className="flex gap-2">
                        <input
                          ref={inputRef}
                          type="text"
                          placeholder="Ask me anything... (e.g., 'What's the weather in Tokyo?' or 'Create a task')"
                          className="flex-1 px-4 py-3 rounded-lg bg-black border border-[#1a1a1a] text-white focus:outline-none focus:ring-2 focus:ring-[#00ff88] focus:border-transparent transition-all"
                          required
                          disabled={sending}
                        />
                        <button
                          type="submit"
                          disabled={sending}
                          className="bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black px-6 py-3 rounded-lg hover:shadow-lg hover:shadow-[#00ff88]/30 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {sending ? (
                            <LoadingIndicator text="Sending..." />
                          ) : (
                            'Send'
                          )}
                        </button>
                      </form>
                      <p className="text-xs text-gray-500 mt-2">
                        💡 Try: "Calculate 25% of 1000" | "Weather in Paris" | "Create a task to buy groceries"
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] border-t-0 rounded-b-lg p-6 flex-1 overflow-y-auto min-h-0">
                {/* Filter Buttons */}
                <div className="flex gap-2 mb-6">
                  {['all', 'pending', 'in_progress', 'completed'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => filterTasks(filter)}
                      className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                        currentFilter === filter
                          ? 'bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black'
                          : 'bg-[#1a1a1a] text-gray-300 hover:bg-[#2a2a2a]'
                      }`}
                    >
                      {filter.charAt(0).toUpperCase() + filter.slice(1).replace('_', ' ')}
                    </button>
                  ))}
                </div>

                {/* Tasks List */}
                {tasks.length === 0 ? (
                  <div className="text-center py-20 text-gray-500">
                    <p className="text-xl mb-4">No tasks found</p>
                    <p>Use the chat to create tasks or ask the AI assistant!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tasks.map((task) => {
                      const priorityColors = {
                        low: 'bg-green-500/20 text-green-400 border-green-500/30',
                        medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
                        high: 'bg-red-500/20 text-red-400 border-red-500/30',
                      };

                      const statusColors = {
                        pending: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
                        in_progress: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
                        completed: 'bg-green-500/20 text-green-400 border-green-500/30',
                      };

                      return (
                        <div
                          key={task._id}
                          className="border border-[#1a1a1a] rounded-lg p-4 hover:border-[#2a2a2a] transition-all bg-[#0a0a0a] animate-slide-up"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <h3 className="font-bold text-white text-lg">{task.title}</h3>
                              {task.description && (
                                <p className="text-gray-400 text-sm mt-1">{task.description}</p>
                              )}
                            </div>
                            <button
                              onClick={() => deleteTask(task.taskId)}
                              className="ml-2 text-red-500 hover:text-red-400 transition-colors"
                            >
                              🗑️
                            </button>
                          </div>

                          <div className="flex items-center gap-2 mt-3 flex-wrap">
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold border ${priorityColors[task.priority]}`}
                            >
                              {task.priority.toUpperCase()}
                            </span>
                            <select
                              onChange={(e) => updateTaskStatus(task.taskId, e.target.value)}
                              value={task.status}
                              className={`px-2 py-1 rounded text-xs font-semibold border cursor-pointer bg-transparent ${statusColors[task.status]}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="in_progress">In Progress</option>
                              <option value="completed">Completed</option>
                            </select>
                            {task.due_date && (
                              <span className="text-xs text-gray-500">📅 {task.due_date}</span>
                            )}
                          </div>

                          <div className="text-xs text-gray-500 mt-2">
                            ID: {task.taskId} • Created: {formatDate(task.created_at)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Preview Tab */}
            {activeTab === 'preview' && (
              <div className="bg-[#0a0a0a] border border-[#1a1a1a] border-t-0 rounded-b-lg flex-1 overflow-hidden min-h-0 flex flex-col">
                {loadingPreview ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <LoadingIndicator text="Loading latest code..." />
                      <p className="text-sm text-gray-500 mt-2">Fetching from database...</p>
                    </div>
                  </div>
                ) : !landingPageCode ? (
                  <div className="flex items-center justify-center h-full text-center p-6">
                    <div className="max-w-md">
                      <p className="text-2xl mb-4 text-white">🎨 No Preview Available</p>
                      <p className="text-gray-400 mb-6">
                        {hasCheckedForCode
                          ? 'No landing page found for this conversation.'
                          : 'Generate a landing page in the chat to see the preview here!'}
                      </p>
                      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 mb-4">
                        <p className="text-sm text-gray-300 mb-2 font-semibold">💡 Quick Commands:</p>
                        <p className="text-xs text-gray-500 mb-1">• &quot;Create a landing page for [your business]&quot;</p>
                        <p className="text-xs text-gray-500 mb-1">• &quot;Show my code&quot; - Display saved code</p>
                        <p className="text-xs text-gray-500">• &quot;Generate a landing page for a restaurant&quot;</p>
                      </div>
                      {hasCheckedForCode && (
                        <button
                          onClick={loadLatestLandingPageCode}
                          className="bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black px-6 py-2 rounded-lg hover:opacity-90 transition-all font-semibold"
                        >
                          🔄 Check Again
                        </button>
                      )}
                      <p className="text-xs text-gray-600 mt-4">
                        Your code is automatically saved and will appear here!
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Refresh Button Bar */}
                    <div className="bg-[#0a0a0a] border-b border-[#1a1a1a] p-2 flex justify-between items-center flex-shrink-0">
                      <p className="text-xs text-gray-500 px-2">
                        💾 Auto-saved • Latest version loaded
                      </p>
                      <button
                        onClick={() => {
                          setHasCheckedForCode(false);
                          loadLatestLandingPageCode();
                        }}
                        className="bg-[#1a1a1a] hover:bg-[#2a2a2a] text-gray-300 px-3 py-1 rounded text-xs font-semibold transition-all flex items-center gap-1"
                      >
                        🔄 Reload Latest
                      </button>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <PreviewRenderer
                        code={landingPageCode}
                        onCodeChange={handleCodeChange}
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
