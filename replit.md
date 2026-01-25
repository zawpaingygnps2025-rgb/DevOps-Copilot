# DevOps Copilot

## Overview

A Kubernetes DevOps assistant application that helps users manage, monitor, and troubleshoot Kubernetes clusters. The app provides a web-based dashboard for cluster health monitoring, AI-powered chat for diagnostics and troubleshooting, and direct cluster management capabilities.

Key features:
- Cluster management (add, remove, test connections)
- AI-powered chat interface for Kubernetes troubleshooting
- Real-time cluster health dashboards
- Event timeline and log analysis
- Resource usage visualization
- Export diagnostics reports

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state, React hooks for local state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with a dark-first theme designed for developer/technical users
- **Animations**: Framer Motion for smooth transitions and animations

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints with typed route definitions in `shared/routes.ts`
- **Database ORM**: Drizzle ORM with PostgreSQL
- **AI Integration**: OpenAI SDK configured through Replit AI Integrations for chat and voice features
- **Kubernetes Client**: `@kubernetes/client-node` for cluster interactions

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all database table definitions
- **Migrations**: Drizzle Kit for schema migrations (`drizzle-kit push`)
- **Tables**: 
  - `clusters` - Kubernetes cluster configurations
  - `conversations` - Chat conversation metadata
  - `messages` - Individual chat messages

### Key Design Patterns
- **Shared Types**: TypeScript schemas in `shared/` are used by both frontend and backend for type safety
- **API Route Definitions**: Centralized in `shared/routes.ts` with Zod validation schemas
- **Storage Abstraction**: Database operations wrapped in storage classes (`server/storage.ts`, `server/replit_integrations/chat/storage.ts`)
- **SSE Streaming**: Chat responses use Server-Sent Events for real-time streaming

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components including dashboard widgets
    pages/        # Route pages (Dashboard, Clusters, Query)
    hooks/        # React Query hooks for data fetching
    lib/          # Utilities and mock data
server/           # Express backend
  replit_integrations/  # AI integration modules (chat, audio, image)
  lib/            # Kubernetes client wrapper
shared/           # Shared types, schemas, route definitions
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable

### AI Services (via Replit AI Integrations)
- **OpenAI API**: Powers the chat assistant and voice features
- **Environment Variables**: 
  - `AI_INTEGRATIONS_OPENAI_API_KEY`
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Kubernetes
- **@kubernetes/client-node**: Direct Kubernetes API access for cluster operations
- Clusters store connection info (kubeconfig or token + endpoint) in the database

### Key NPM Packages
- `drizzle-orm` / `drizzle-zod`: Database ORM and schema validation
- `@tanstack/react-query`: Data fetching and caching
- `react-markdown`: Rendering AI chat responses
- `framer-motion`: UI animations
- `date-fns`: Date formatting
- `zod`: Runtime type validation