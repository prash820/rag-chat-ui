# RAG Chat UI

A modern, streaming chat interface for RAG (Retrieval-Augmented Generation) systems. Built with Next.js 16, React 19, and Tailwind CSS.

## Features

- **Streaming responses** - Real-time token streaming via Server-Sent Events (SSE)
- **Source citations** - Expandable source panels showing retrieved documents
- **Conversation history** - Persistent conversations with sidebar navigation
- **Agentic mode** - Toggle between standard RAG and agentic tool-calling mode
- **Thinking steps** - Visual display of reasoning/processing steps
- **Dark/Light mode** - Theme toggle with system preference detection
- **Mobile responsive** - Works on all screen sizes

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19 + Tailwind CSS + shadcn/ui
- **State**: Zustand
- **Markdown**: react-markdown + remark-gfm

## Getting Started

### Prerequisites

- Node.js 18+
- A compatible RAG backend (see API Contract below)

### Installation

```bash
# Clone the repo
git clone <repo-url>
cd rag-chat-ui

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Edit .env.local with your backend URL
# NEXT_PUBLIC_API_URL=http://localhost:8000

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Contract

Your backend must implement these endpoints:

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat` | Streaming chat (SSE response) |
| `GET` | `/api/conversations` | List all conversations |
| `POST` | `/api/conversations` | Create new conversation |
| `GET` | `/api/conversations/:id` | Get conversation with messages |
| `DELETE` | `/api/conversations/:id` | Delete conversation |
| `GET` | `/api/health` | Health check |

### Chat Request

```json
POST /api/chat
Content-Type: application/json

{
  "message": "How does feature X work?",
  "conversation_id": "uuid-optional",
  "agentic": true
}
```

### SSE Events

The `/api/chat` endpoint must return Server-Sent Events:

```
event: thinking
data: {"step": 1, "type": "classify", "description": "Analyzing query..."}

event: sources
data: [{"file_path": "/path/to/file", "function_name": "myFunc", "content": "...", "score": 0.85}]

event: token
data: {"token": "The"}

event: done
data: {"conversation_id": "uuid", "message_id": "uuid"}
```

### Message Format

```typescript
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sources?: SourceCitation[];
  thinking_steps?: ThinkingStep[];
}

interface SourceCitation {
  file_path: string;
  function_name?: string;
  content: string;
  score: number;
}

interface ThinkingStep {
  step: number;
  type: "classify" | "graph_walk" | "vector_search" | "generate";
  description: string;
}
```

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Main chat page
│   └── globals.css         # Global styles
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── chat/               # Chat components
│   │   ├── ChatInterface.tsx
│   │   ├── MessageList.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── MessageInput.tsx
│   │   └── StreamingText.tsx
│   ├── sidebar/            # Conversation sidebar
│   └── thinking/           # Thinking steps display
├── hooks/
│   ├── useChat.ts          # Main chat orchestration
│   ├── useSSE.ts           # SSE streaming handler
│   └── useConversations.ts # Conversation management
├── stores/
│   └── chatStore.ts        # Zustand state store
└── lib/
    ├── api.ts              # API client
    ├── types.ts            # TypeScript types
    └── utils.ts            # Utilities
```

## Customization

To customize for your own knowledge base:

1. Update branding in `ChatInterface.tsx` (app name)
2. Update placeholder in `MessageInput.tsx`
3. Update empty state in `MessageList.tsx`
4. Modify source display in `MessageBubble.tsx` if needed

## License

MIT
