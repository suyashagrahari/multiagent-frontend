const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const url = `${API_BASE_URL}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.clear();
        window.location.href = '/';
      }
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<{ success: boolean; user: any; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(name: string, email: string, password: string) {
    return this.request<{ success: boolean; user: any; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  }

  async logout() {
    return this.request('/api/auth/logout', { method: 'POST' });
  }

  async getCurrentUser() {
    return this.request<{ user: any }>('/api/auth/me');
  }

  // Conversations
  async getConversations() {
    return this.request<{ conversations: any[] }>('/api/conversations');
  }

  async createConversation(title: string) {
    return this.request<{ conversation: any }>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  }

  async getMessages(conversationId: string) {
    return this.request<{ messages: any[] }>(`/api/conversations/${conversationId}/messages`);
  }

  async sendMessage(conversationId: string, content: string) {
    return this.request<{ success: boolean; message: any }>(
      `/api/conversations/${conversationId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({ content }),
      }
    );
  }

  async deleteConversation(conversationId: string) {
    return this.request(`/api/conversations/${conversationId}`, { method: 'DELETE' });
  }

  // Tasks
  async getTasks(status?: string) {
    const url = status ? `/api/tasks?status=${status}` : '/api/tasks';
    return this.request<{ tasks: any[] }>(url);
  }

  async getTaskStats() {
    return this.request<{ stats: any }>('/api/tasks/stats');
  }

  async updateTaskStatus(taskId: number, status: string) {
    return this.request(`/api/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async deleteTask(taskId: number) {
    return this.request(`/api/tasks/${taskId}`, { method: 'DELETE' });
  }

  // Blogs
  async getBlogs(status?: string) {
    const url = status ? `/api/blogs?status=${status}` : '/api/blogs';
    return this.request<{ success: boolean; blogs: any[] }>(url);
  }

  async getBlog(blogId: string) {
    return this.request<{ success: boolean; blog: any }>(`/api/blogs/${blogId}`);
  }

  async updateBlog(blogId: string, data: any) {
    return this.request<{ success: boolean; blog: any }>(`/api/blogs/${blogId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteBlog(blogId: string) {
    return this.request<{ success: boolean; message: string }>(`/api/blogs/${blogId}`, {
      method: 'DELETE',
    });
  }

  async publishBlog(blogId: string) {
    return this.request<{ success: boolean; blog: any }>(`/api/blogs/${blogId}/publish`, {
      method: 'PATCH',
    });
  }
}

export const apiClient = new ApiClient();
