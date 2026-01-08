'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if already logged in
    if (typeof window !== 'undefined' && localStorage.getItem('token')) {
      router.push('/dashboard');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const response = await apiClient.login(email, password);
      if (response.success && response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const response = await apiClient.register(name, email, password);
      if (response.success && response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00ff88] opacity-5 rounded-full blur-3xl animate-pulse-glow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00d4ff] opacity-5 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        {/* Main Card */}
        <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#00ff88]/20 to-[#00d4ff]/20 p-8 text-center border-b border-[#1a1a1a]">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] flex items-center justify-center text-2xl animate-pulse-glow">
                🤖
              </div>
              <h1 className="text-3xl font-bold gradient-text">Multi-Agent System</h1>
            </div>
            <p className="text-gray-400 text-sm">AI-Powered Task & Chat Assistant</p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-[#1a1a1a]">
            <button
              onClick={() => { setActiveTab('login'); setError(''); }}
              className={`flex-1 py-4 px-6 text-center font-semibold transition-all ${
                activeTab === 'login'
                  ? 'text-[#00ff88] border-b-2 border-[#00ff88] bg-[#00ff88]/5'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => { setActiveTab('register'); setError(''); }}
              className={`flex-1 py-4 px-6 text-center font-semibold transition-all ${
                activeTab === 'register'
                  ? 'text-[#00ff88] border-b-2 border-[#00ff88] bg-[#00ff88]/5'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Register
            </button>
          </div>

          {/* Login Form */}
          {activeTab === 'login' && (
            <div className="p-8 animate-slide-up">
              <h2 className="text-2xl font-bold text-white mb-6">Welcome Back!</h2>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full px-4 py-3 rounded-lg bg-black border border-[#1a1a1a] text-white focus:outline-none focus:ring-2 focus:ring-[#00ff88] focus:border-transparent transition-all"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    className="w-full px-4 py-3 rounded-lg bg-black border border-[#1a1a1a] text-white focus:outline-none focus:ring-2 focus:ring-[#00ff88] focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black font-bold py-3 px-4 rounded-lg hover:shadow-lg hover:shadow-[#00ff88]/30 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="agent-loading">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                      Logging in...
                    </span>
                  ) : (
                    'Login'
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Register Form */}
          {activeTab === 'register' && (
            <div className="p-8 animate-slide-up">
              <h2 className="text-2xl font-bold text-white mb-6">Create Account</h2>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-4 py-3 rounded-lg bg-black border border-[#1a1a1a] text-white focus:outline-none focus:ring-2 focus:ring-[#00ff88] focus:border-transparent transition-all"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full px-4 py-3 rounded-lg bg-black border border-[#1a1a1a] text-white focus:outline-none focus:ring-2 focus:ring-[#00ff88] focus:border-transparent transition-all"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    className="w-full px-4 py-3 rounded-lg bg-black border border-[#1a1a1a] text-white focus:outline-none focus:ring-2 focus:ring-[#00ff88] focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                  <p className="text-gray-500 text-xs mt-1">At least 6 characters</p>
                </div>

                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black font-bold py-3 px-4 rounded-lg hover:shadow-lg hover:shadow-[#00ff88]/30 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="agent-loading">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                      Creating account...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm mb-4">Features:</p>
          <div className="flex justify-center flex-wrap gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <span className="text-[#00ff88]">✨</span> AI Chat Assistant
            </span>
            <span className="flex items-center gap-1">
              <span className="text-[#00d4ff]">📋</span> Task Management
            </span>
            <span className="flex items-center gap-1">
              <span className="text-[#00ff88]">💬</span> Conversation Memory
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}