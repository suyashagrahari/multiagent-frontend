# Multi-Agent System Frontend

A modern, AI-powered frontend built with Next.js, TypeScript, and Tailwind CSS. Features a sleek black theme with AI agent aesthetics.

## Features

- 🎨 **Modern Black Theme** - Sleek dark UI with neon accents
- 🤖 **AI Agent Aesthetics** - Animated loading indicators and agentic visual effects
- 💬 **Real-time Chat Interface** - Interactive chat with AI agents
- 📋 **Task Management** - Create, track, and manage tasks
- 🔄 **Conversation Memory** - Persistent conversation history
- 📱 **Responsive Design** - Works on all devices
- ⚡ **Fast & Optimized** - Built with Next.js for optimal performance

## Tech Stack

- **Next.js 16** - React framework
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **React 19** - Latest React features

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## Environment Variables

Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Project Structure

```
frontend/
├── app/
│   ├── page.tsx          # Login/Register page
│   ├── dashboard/
│   │   └── page.tsx      # Main dashboard
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── ChatMessage.tsx   # Chat message component
│   └── LoadingIndicator.tsx # Loading animations
├── lib/
│   ├── api.ts            # API client
│   └── utils.ts          # Utility functions
└── types/
    └── index.ts          # TypeScript types
```

## Key Features

### Hypertext to HTML Conversion

The frontend automatically converts hypertext/markdown format responses from the backend into beautifully formatted HTML, including:

- Headers (H1, H2, H3)
- Bold and italic text
- Code blocks and inline code
- Links
- Lists (ordered and unordered)

### AI Agent Loading States

When the AI is processing, you'll see:
- Animated typing indicators
- Pulsing glow effects
- Smooth transitions

### Black Theme Design

The entire UI uses a sophisticated black theme with:
- Neon green (#00ff88) and cyan (#00d4ff) accents
- Subtle glow effects
- Smooth animations
- Modern glassmorphism effects

## API Integration

The frontend communicates with the backend API at the configured URL. All API calls are handled through the `apiClient` utility in `lib/api.ts`.

## Development

### Code Style

- Use TypeScript for all new files
- Follow React best practices
- Use Tailwind CSS for styling
- Keep components modular and reusable

### Adding New Features

1. Create components in `components/`
2. Add types in `types/index.ts`
3. Update API client in `lib/api.ts` if needed
4. Follow the existing design patterns

## License

ISC