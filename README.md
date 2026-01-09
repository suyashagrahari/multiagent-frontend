# Multi-Agent System Frontend

A modern, responsive Next.js frontend application for the Multi-Agent System. Built with TypeScript, React 19, Tailwind CSS, and Next.js 16, providing an intuitive interface for interacting with AI agents, managing tasks, creating blogs, and generating landing pages.

## 📸 Visual Showcase

<div align="center">

![Code Generator Agent](./public/images/code-genrator-agent.png)

*AI-Powered Frontend Interface*

</div>

## 🎯 Key Features Visual Guide

### 🤖 Task Management Interface
<div align="center">

![Task Agent](./public/images/task-agent.png)
![Task Agent UI](./public/images/task-agent-ui.png)
![All Tasks](./public/images/all-task.png)

*Complete task management interface with real-time updates*

</div>

### 📝 Blog Management System
<div align="center">

![Blog Creation Agent](./public/images/blog-creation-agent.png)
![Blog Cards](./public/images/blogs-cards.png)
![Blog Page](./public/images/blog-page.png)
![Blog Content](./public/images/blog-content.png)

*Full-featured blog management with creation, listing, and viewing*

</div>

### 💻 Code Generation & Live Preview
<div align="center">

![Code Generator Agent](./public/images/code-genrator-agent.png)
![Code Text](./public/images/code-text.png)
![Live Code Preview](./public/images/live-code-preview.png)

*AI-powered landing page code generation with live preview and editing*

</div>

### 🌤️ Weather Agent Interface
<div align="center">

![Weather Agent](./public/images/weatheragent.png)

*Weather information display interface*

</div>

### 🧠 Conversation Memory
<div align="center">

![LangChain Buffer Memory](./public/images/langhchain-buffer-memory.png)

*Conversation context management visualization*

</div>

## 🏗️ Architecture Overview

The frontend is built using **Next.js 16** with the **App Router** architecture, featuring:

- **Server Components** for optimal performance
- **Client Components** for interactive features
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **React Markdown** for content rendering

### Technology Stack

- **Framework**: Next.js 16.1.1 (App Router)
- **React**: 19.2.3
- **TypeScript**: 5.x
- **Styling**: Tailwind CSS 3.4.17
- **Markdown**: react-markdown 9.0.1
- **Fonts**: Geist Sans & Geist Mono (Google Fonts)

## 📁 Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── page.tsx                # Login/Register page (root)
│   ├── layout.tsx              # Root layout with fonts & metadata
│   ├── globals.css             # Global styles & animations
│   ├── dashboard/
│   │   └── page.tsx            # Main dashboard (chat, tasks, preview)
│   └── blogs/
│       ├── page.tsx            # Blog listing page
│       └── [blogId]/
│           └── page.tsx        # Individual blog detail page
├── components/             # Reusable React components
│   ├── ChatMessage.tsx         # Chat message display component
│   ├── LoadingIndicator.tsx    # Loading & typing indicators
│   └── PreviewRenderer.tsx     # Landing page preview & code editor
├── lib/                   # Utility libraries
│   ├── api.ts                 # API client for backend communication
│   └── utils.ts               # Helper functions (HTML conversion, date formatting)
├── types/                  # TypeScript type definitions
│   └── index.ts               # Shared interfaces & types
├── public/                 # Static assets
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
├── next.config.ts         # Next.js configuration
└── package.json            # Dependencies & scripts
```

## 🎨 Pages & Routes

### 1. Root Page (`/`) - Login/Register
**File**: `app/page.tsx`

**Features:**
- Dual-mode authentication (Login/Register tabs)
- Form validation
- Auto-redirect if already authenticated
- Beautiful gradient UI with animated background
- Error handling and display

**Functionality:**
- User registration with name, email, password
- User login with email and password
- JWT token storage in localStorage
- User data persistence
- Automatic redirect to dashboard on success

### 2. Dashboard Page (`/dashboard`)
**File**: `app/dashboard/page.tsx`

![Dashboard Overview](./public/images/code-genrator-agent.png)

**Main Features:**
- **Three-tab interface**: Chat, Tasks, Preview
- **Sidebar**: Task statistics and conversation list
- **Real-time chat** with AI agents
- **Task management** with filtering
- **Landing page preview** with live code editing

**Tab 1: Chat Assistant**
- Conversation management (create, select, delete)
- Real-time message sending and receiving
- Message history with context
- Agent typing indicators
- Auto-scroll to latest messages
- Code extraction from agent responses
- Automatic preview tab switching when landing page code is detected

**Tab 2: My Tasks**

![Task Management](./public/images/task-agent.png)

![Task UI](./public/images/task-agent-ui.png)

![All Tasks View](./public/images/all-task.png)

- Task filtering (all, pending, in_progress, completed)
- Task status updates via dropdown
- Task deletion
- Priority badges (low, medium, high)
- Task statistics display
- Real-time updates after agent interactions

**Tab 3: Preview**

![Code Generator](./public/images/code-genrator-agent.png)

![Code Text Editor](./public/images/code-text.png)

![Live Preview](./public/images/live-code-preview.png)

- Landing page code preview in iframe
- Live code editing with auto-save
- Code view with syntax highlighting
- Copy to clipboard functionality
- Download code as file
- Refresh preview
- Automatic code loading from database
- Error handling and display

**Sidebar Features:**
- Task statistics (total, pending, in_progress, completed)
- Conversation list with timestamps
- Create new conversation button
- Delete conversation functionality
- Active conversation highlighting

### 3. Blogs Listing Page (`/blogs`)
**File**: `app/blogs/page.tsx`

![Blog Cards](./public/images/blogs-cards.png)

![Blog Creation](./public/images/blog-creation-agent.png)

**Features:**
- Grid layout of blog cards
- Status filtering (all, draft, published, archived)
- Blog metadata display (status, reading time, views, date)
- Quick actions (publish, edit, delete)
- Empty state with call-to-action
- Responsive design

**Blog Card Information:**
- Title and excerpt
- Status badge with color coding
- Reading time
- View count
- Creation date
- Keywords (first 3 displayed)
- Action buttons (Publish, Edit, Delete)

### 4. Blog Detail Page (`/blogs/[blogId]`)
**File**: `app/blogs/[blogId]/page.tsx`

![Blog Page](./public/images/blog-page.png)

![Blog Content](./public/images/blog-content.png)

**Features:**
- Full blog content rendering with React Markdown
- SEO metadata display (toggleable)
- Dynamic meta tags (Open Graph, Twitter Cards)
- Reading time and view count
- Author information
- Keywords, categories, and tags display
- Back to blogs navigation
- Edit button
- Responsive typography
- Custom markdown styling

**SEO Features:**
- Dynamic page title
- Meta description
- Open Graph tags
- Twitter Card tags
- Canonical URL
- Structured data ready

## 🧩 Components

### ChatMessage Component
**File**: `components/ChatMessage.tsx`

![Code Generator Agent](./public/images/code-genrator-agent.png)

**Purpose**: Displays individual chat messages with proper styling and formatting.

**Features:**
- User vs Agent message differentiation
- Avatar display (AI for agents, "You" for users)
- Agent name display
- HTML/markdown content rendering
- Timestamp display
- Responsive layout

**Props:**
```typescript
interface ChatMessageProps {
  message: Message;
}
```

### LoadingIndicator Component
**File**: `components/LoadingIndicator.tsx`

**Purpose**: Provides loading states and typing indicators.

**Exports:**
- `LoadingIndicator`: General loading spinner with text
- `AgentTypingIndicator`: Animated typing indicator for chat

**Features:**
- Animated dot loading animation
- Customizable text
- Consistent styling across app

### PreviewRenderer Component
**File**: `components/PreviewRenderer.tsx`

![Live Code Preview](./public/images/live-code-preview.png)

![Code Text](./public/images/code-text.png)

**Purpose**: Renders landing page previews and provides code editing capabilities.

**Features:**
- **Preview Mode**: Live iframe rendering with React + Tailwind CSS
- **Code Mode**: Syntax-highlighted code display
- **Edit Mode**: Textarea for code editing
- **Auto-save**: Debounced code saving (1 second delay)
- **Code Cleaning**: Removes markdown, imports, directives
- **Error Handling**: Displays rendering errors
- **Actions**: Copy, Download, Refresh buttons

**Code Processing:**
- Removes markdown code blocks (```)
- Strips 'use client' and 'use strict' directives
- Removes import statements
- Cleans up common typos
- Validates component structure

**Preview Rendering:**
- Uses React 18 CDN
- Uses Tailwind CSS CDN
- Uses Babel Standalone for JSX transformation
- Sandboxed iframe for security
- Error boundary with user-friendly messages

**Props:**
```typescript
interface PreviewRendererProps {
  code: string;
  onCodeChange?: (newCode: string) => void;
}
```

## 🔌 API Integration

### API Client
**File**: `lib/api.ts`

**Class**: `ApiClient`

**Features:**
- Centralized API communication
- Automatic token management
- Error handling
- Type-safe responses
- Credential handling (cookies)

**Methods:**

#### Authentication
- `login(email, password)` - User login
- `register(name, email, password)` - User registration
- `logout()` - User logout
- `getCurrentUser()` - Get authenticated user

#### Conversations
- `getConversations()` - Get all user conversations
- `createConversation(title)` - Create new conversation
- `getMessages(conversationId)` - Get conversation messages
- `sendMessage(conversationId, content)` - Send message to agent
- `deleteConversation(conversationId)` - Delete conversation

#### Tasks
- `getTasks(status?)` - Get user tasks (optional filter)
- `getTaskStats()` - Get task statistics
- `updateTaskStatus(taskId, status)` - Update task status
- `deleteTask(taskId)` - Delete task

#### Blogs
- `getBlogs(status?)` - Get all blogs (optional filter)
- `getBlog(blogId)` - Get single blog
- `updateBlog(blogId, data)` - Update blog
- `deleteBlog(blogId)` - Delete blog
- `publishBlog(blogId)` - Publish blog

#### Landing Pages
- `getLandingPage(conversationId)` - Get landing page
- `getLatestLandingPage(conversationId)` - Get latest version
- `saveLandingPage(conversationId, code, title?, description?)` - Save landing page
- `updateLandingPage(conversationId, code, title?, description?, status?)` - Update landing page
- `deleteLandingPage(conversationId)` - Delete landing page
- `getAllLandingPages()` - Get all landing pages

**Error Handling:**
- Automatic 401 handling (redirects to login)
- Error message extraction
- Request failure handling

## 🛠️ Utility Functions

### HTML/Markdown Conversion
**File**: `lib/utils.ts`

**Function**: `hypertextToHtml(text: string): string`

**Purpose**: Converts markdown/hypertext to safe HTML for rendering.

**Features:**
- Markdown to HTML conversion
- Code block handling (```)
- Inline code formatting
- Headers (h1, h2, h3)
- Links with target="_blank"
- Bold and italic text
- Lists (ordered and unordered)
- HTML sanitization
- XSS prevention
- Safe tag whitelist

**Supported Markdown:**
- Headers (# ## ###)
- Bold (**text** or __text__)
- Italic (*text* or _text_)
- Code blocks (```code```)
- Inline code (`code`)
- Links ([text](url))
- Lists (- item or 1. item)

### Date Formatting
**Functions:**
- `formatDate(dateString)` - Format date (e.g., "Jan 15, 2024")
- `formatDateTime(dateString)` - Format date and time

### HTML Escaping
**Function**: `escapeHtml(text)` - Escape HTML to prevent XSS

## 🖼️ Images in This README

All images are located in `frontend/public/images/` directory. The images showcase:

- ✅ **Dashboard Interface**: Main application dashboard with all features
- ✅ **Task Management**: Task creation, filtering, and management UI
- ✅ **Blog System**: Blog creation, listing, and content display
- ✅ **Code Generation**: Landing page code generation interface
- ✅ **Live Preview**: Real-time code preview and editing
- ✅ **Weather Agent**: Weather information display
- ✅ **Conversation Memory**: Context management visualization

**Image Path Format:**
```markdown
![Description](./public/images/image-name.png)
```

All images use relative paths from the README location, ensuring they display correctly in GitHub and other Markdown viewers.

**Available Images:**
- `code-genrator-agent.png` - Code generation interface
- `task-agent.png` - Task agent interface
- `task-agent-ui.png` - Task management UI
- `all-task.png` - All tasks view
- `blog-creation-agent.png` - Blog creation interface
- `blogs-cards.png` - Blog listing cards
- `blog-page.png` - Individual blog page
- `blog-content.png` - Blog content display
- `code-text.png` - Code editor view
- `live-code-preview.png` - Live preview interface
- `weatheragent.png` - Weather agent interface
- `langhchain-buffer-memory.png` - Memory management visualization

## 🎨 Styling & Design

### Color Scheme
**File**: `tailwind.config.js`

**Colors:**
- `background`: #000000 (Black)
- `foreground`: #e5e5e5 (Light Gray)
- `accent`: #00ff88 (Green)
- `accent-secondary`: #00d4ff (Cyan)
- `card-bg`: #0a0a0a (Dark Gray)
- `border`: #1a1a1a (Border Gray)
- `hover`: #1a1a1a (Hover State)

### Animations
- `pulse-glow`: Pulsing glow effect for accents
- `typing`: Typing indicator animation
- `slide-up`: Slide up animation for content

### Global Styles
**File**: `app/globals.css`

**Features:**
- Custom CSS variables
- Animation definitions
- Agent loading animation
- Gradient text effects
- Smooth scrolling

## 🔐 Authentication Flow

1. **Login/Register** → User submits credentials
2. **Token Storage** → JWT stored in localStorage
3. **User Data** → User object stored in localStorage
4. **Auto-redirect** → Redirects to dashboard if authenticated
5. **Protected Routes** → Dashboard checks for token
6. **API Calls** → Token included in Authorization header
7. **Logout** → Clears localStorage and redirects

## 📱 Features

### Chat Assistant
- **Multi-conversation support**: Create and manage multiple conversations
- **Context awareness**: Conversation history sent to backend
- **Real-time updates**: Immediate message display
- **Code detection**: Automatically extracts landing page code
- **Agent routing**: Backend orchestrator routes to appropriate agents

### Task Management
- **AI-powered creation**: Create tasks via chat
- **Status tracking**: Pending → In Progress → Completed
- **Priority levels**: Low, Medium, High
- **Filtering**: Filter by status
- **Statistics**: Real-time task statistics

### Blog Management
- **AI blog creation**: Full workflow via chat
- **Blog listing**: Grid view with filters
- **Blog detail**: Full markdown rendering
- **SEO optimization**: Meta tags and structured data
- **Status management**: Draft, Published, Archived

### Landing Page Generator
- **AI generation**: Create landing pages via chat
- **Live preview**: Real-time iframe rendering
- **Code editing**: Edit code directly
- **Auto-save**: Automatic code persistence
- **Export**: Copy or download code

## 🔧 Environment Variables

Create a `.env.local` file in the `frontend` directory:

```env
# Backend API URL (Required)
NEXT_PUBLIC_API_URL=http://localhost:4000
```

**Note**: The `NEXT_PUBLIC_` prefix is required for Next.js to expose the variable to the browser.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Backend server running (see backend README)

### Installation

1. **Install dependencies:**
```bash
cd frontend
npm install
```

2. **Set up environment variables:**
```bash
# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:4000" > .env.local
```

3. **Start development server:**
```bash
npm run dev
```

The application will be available at `http://localhost:3007`

### Available Scripts

- `npm run dev` - Start development server (port 3007)
- `npm run build` - Build for production
- `npm run start` - Start production server (port 3007)
- `npm run lint` - Run ESLint

## 🏃 Development Workflow

### Adding a New Page

1. Create file in `app/` directory
2. Export default React component
3. Use `'use client'` directive if using hooks
4. Import API client from `@/lib/api`
5. Add navigation links in relevant pages

### Adding a New Component

1. Create file in `components/` directory
2. Use TypeScript interfaces for props
3. Follow existing component patterns
4. Use Tailwind CSS for styling
5. Export component for use in pages

### API Integration

1. Add method to `ApiClient` class in `lib/api.ts`
2. Use TypeScript types for request/response
3. Handle errors appropriately
4. Call from components using `apiClient.methodName()`

### Styling

1. Use Tailwind CSS utility classes
2. Follow existing color scheme
3. Use custom animations from config
4. Maintain responsive design
5. Follow dark theme patterns

## 🎯 Key Functionalities

### Code Extraction from Messages

The dashboard automatically detects landing page code in agent responses using multiple methods:

1. **Marker Detection**: Looks for `---CODE_START---` and `---CODE_END---` markers
2. **Code Block Detection**: Extracts content from markdown code blocks (```)
3. **Component Detection**: Detects React component patterns

When code is detected:
- Automatically switches to Preview tab
- Saves code to database
- Displays in preview renderer

### Auto-save Functionality

Landing page code is automatically saved:
- **On generation**: When agent generates code
- **On edit**: After 1 second of inactivity (debounced)
- **On tab switch**: When switching to Preview tab

### Conversation Context

- Last 10 messages sent to backend for context
- Full conversation history stored in database
- Context-aware agent responses
- Conversation-specific landing pages

## 🐛 Troubleshooting

### Port Already in Use

If port 3007 is already in use:
```bash
# Change port in package.json scripts
# Or use:
npm run dev -- -p 3008
```

### API Connection Errors

- Verify backend is running on port 4000
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Ensure CORS is configured on backend
- Check browser console for detailed errors

### Build Errors

- Clear `.next` directory: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run lint`

### Preview Not Rendering

- Check browser console for errors
- Verify code doesn't contain unsupported syntax
- Ensure component is named "LandingPage"
- Check iframe sandbox permissions

## 📚 Dependencies

### Core Dependencies
- `next`: 16.1.1 - React framework
- `react`: 19.2.3 - UI library
- `react-dom`: 19.2.3 - React DOM renderer
- `react-markdown`: 9.0.1 - Markdown rendering

### Dev Dependencies
- `typescript`: 5.x - Type safety
- `tailwindcss`: 3.4.17 - CSS framework
- `autoprefixer`: 10.4.20 - CSS vendor prefixes
- `postcss`: 8.4.47 - CSS processing
- `eslint`: 9.x - Code linting
- `@types/node`, `@types/react`, `@types/react-dom` - TypeScript types

## 🎨 Design Principles

1. **Dark Theme**: Consistent dark color scheme throughout
2. **Gradient Accents**: Green-to-cyan gradients for primary actions
3. **Smooth Animations**: Subtle transitions and animations
4. **Responsive Design**: Mobile-first approach
5. **Accessibility**: Semantic HTML and ARIA labels
6. **Performance**: Optimized rendering and code splitting

## 🔒 Security Considerations

1. **XSS Prevention**: HTML sanitization in `hypertextToHtml`
2. **Token Storage**: JWT in localStorage (consider httpOnly cookies for production)
3. **API Security**: All API calls include authentication headers
4. **Iframe Sandbox**: Preview renderer uses sandboxed iframe
5. **Input Validation**: Form validation on client side

## 📝 Best Practices

1. **TypeScript**: Always use TypeScript for type safety
2. **Component Structure**: Keep components small and focused
3. **API Calls**: Use centralized API client
4. **Error Handling**: Display user-friendly error messages
5. **Loading States**: Show loading indicators during async operations
6. **Code Organization**: Follow Next.js App Router conventions
7. **Styling**: Use Tailwind CSS utility classes
8. **Performance**: Use React hooks efficiently
9. **Accessibility**: Maintain semantic HTML structure

## 🚀 Production Deployment

### Build for Production

```bash
npm run build
npm run start
```

### Environment Variables

Set `NEXT_PUBLIC_API_URL` to your production backend URL:
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Optimization

- Next.js automatically optimizes images
- Code splitting handled automatically
- Static generation for blog pages
- Server-side rendering for dynamic content

## 📄 License

ISC

## 👥 Contributing

1. Follow TypeScript best practices
2. Maintain consistent code style
3. Add proper error handling
4. Update this README for new features
5. Test thoroughly before submitting

---

**Built with ❤️ using Next.js, React, TypeScript, and Tailwind CSS**
