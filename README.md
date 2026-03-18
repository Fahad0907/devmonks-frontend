# HN Frontend - AI-Powered Hacker News Client

A modern, React-based Hacker News client with AI-powered comment summarization, built with TypeScript, Vite, and React Query.

## ✨ Features

- 📰 **Browse Stories** - View Top, New, and Best stories from Hacker News
- 🔖 **Bookmarks** - Save and manage your favorite stories
- 💬 **Nested Comments** - Read discussions with full comment trees
- 🤖 **AI Summaries** - Generate intelligent summaries of story discussions using Celery async processing
- 🔍 **Search** - Search through your bookmarked stories
- ⚡ **Fast & Responsive** - Built with Vite for lightning-fast development and production builds

## 🛠️ Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite 5** - Build tool and dev server
- **TanStack Query (React Query)** - Data fetching, caching, and state management
- **Axios** - HTTP client
- **Bootstrap 5** - CSS framework
- **Bootstrap Icons** - Icon library

## 📋 Prerequisites

Choose one of the following:

### Option 1: Local Development
- **Node.js** 18 or higher
- **npm** (comes with Node.js)

### Option 2: Docker
- **Docker** installed
- **Docker Compose** (optional, but recommended)

## 🚀 Quick Start

### Method 1: Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure the API endpoint** (if needed)
   
   Edit `src/utils/api/index.ts` to set your backend URL:
   ```typescript
   const api = axios.create({
     baseURL: 'http://127.0.0.1:8000/api/',
     headers: { 'Content-Type': 'application/json' },
   })
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   
   Navigate to: `http://localhost:5173`

### Method 2: Docker

1. **Using Docker Compose** (Recommended)
   ```bash
   docker compose up --build
   ```

   Or with older Docker Compose:
   ```bash
   docker-compose up --build
   ```

2. **Using Docker directly**
   ```bash
   # Build the image
   docker build -t hn-frontend .

   # Run the container
   docker run -p 5173:5173 \
     -v $(pwd):/app \
     -v /app/node_modules \
     hn-frontend
   ```

3. **Open your browser**
   
   Navigate to: `http://localhost:5173`

4. **Stop the container**
   ```bash
   # With Docker Compose
   docker compose down
   
   # Or press Ctrl+C in the terminal
   ```

## 📂 Project Structure

```
front-end/
├── src/
│   ├── main.tsx                    # Application entry point
│   ├── types/
│   │   └── index.ts                # TypeScript type definitions
│   ├── utils/
│   │   ├── api/
│   │   │   └── index.ts            # API client and endpoints
│   │   └── hooks/
│   │       └── index.ts            # React Query hooks
│   └── views/
│       ├── App.tsx                 # Main application component
│       ├── Navbar.tsx              # Navigation bar
│       ├── StoryFeed.tsx           # Story feed with filters
│       ├── StoryCard.tsx           # Individual story card
│       ├── StoryDetail.tsx         # Story detail with comments
│       ├── CommentTree.tsx         # Recursive comment display
│       ├── AISummaryCard.tsx       # AI summary display
│       └── BookmarksPage.tsx       # Bookmarks management
├── index.html                      # HTML entry point
├── vite.config.ts                  # Vite configuration
├── package.json                    # Dependencies
├── Dockerfile                      # Docker image definition
├── docker-compose.yml              # Docker Compose configuration
└── README.md                       # This file
```

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |

## 🌐 Backend Configuration

The frontend requires a running backend API. Make sure your backend is running and configure the base URL:

**Default API URL:** `http://127.0.0.1:8000/api/`

### API Endpoints Used

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/stories/` | GET | Fetch paginated stories |
| `/api/stories/:id/` | GET | Fetch single story with comments |
| `/api/stories/:id/summarize/` | POST | Start async AI summarization |
| `/api/stories/:id/summary-status/` | GET | Poll summarization status |
| `/api/bookmarks/` | GET | Fetch user bookmarks |
| `/api/bookmarks/create/` | POST | Create a bookmark |
| `/api/bookmarks/:story_id/` | DELETE | Delete a bookmark |
| `/api/bookmarks/:story_id/check/` | GET | Check bookmark status |

## 🤖 AI Summarization (Async with Celery)

The AI summarization feature uses **Celery + Redis** for async task processing:

### How It Works

1. **User clicks** "Summarize Discussion with AI"
2. **Backend responds immediately** with a `task_id` (no waiting)
3. **Frontend polls** status every 3 seconds
4. **Summary appears** automatically when ready
5. **Cached summaries** load instantly

### Benefits

- ✅ No timeout issues (API responds in <100ms)
- ✅ Better UX with loading indicators
- ✅ Multiple summaries can process in parallel
- ✅ Automatic retry on failure

## 📖 Key Features Guide

### Story Feeds

Browse three types of stories:
- **Top** - Most popular stories
- **New** - Latest submissions
- **Best** - Best ranked stories

Click any story to view full details and comments.

### Bookmarks

- **Save Stories** - Click the bookmark icon (📄) on any story
- **View All** - Switch to the Bookmarks tab
- **Search** - Find bookmarks by title
- **Delete** - Remove bookmarks with confirmation modal

### AI Summaries

- **Generate** - Click "🤖 Summarize Discussion with AI" on any story
- **Real-time** - See progress during processing (up to 60 seconds)
- **Cached** - Previously generated summaries load instantly
- **Sentiment** - View overall discussion sentiment
- **Key Points** - Get bullet-point highlights

## 🐳 Docker Details

### Configuration

The Docker setup includes:
- **Node.js 20 Alpine** - Lightweight base image
- **Volume mounts** - Source code mounted for hot reload
- **Port 5173** - Vite development server
- **Automatic rebuild** - Changes reflect immediately

### Docker Compose Features

```yaml
services:
  frontend:
    build: .
    ports:
      - "5173:5173"
    volumes:
      - .:/app
      - /app/node_modules  # Prevent node_modules sync issues
```

## 🔥 Hot Module Replacement (HMR)

Vite provides instant Hot Module Replacement:
- Changes reflect immediately in the browser
- No full page reload needed
- Component state is preserved
- Works in both local and Docker environments

## 🐛 Troubleshooting

### Port Already in Use

If port 5173 is busy, change it in `vite.config.ts`:

```typescript
export default defineConfig({
  server: {
    port: 3000, // Your preferred port
  },
})
```

### Docker Hot Reload Not Working

Ensure `usePolling: true` is set in `vite.config.ts` (already configured for Docker).

### API Connection Errors

1. **Check backend is running**: `http://127.0.0.1:8000`
2. **Verify CORS settings** on the backend
3. **Check API base URL** in `src/utils/api/index.ts`
4. **Review browser console** for detailed error messages

### Build Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

## 🎨 Development Tips

### Code Organization

- **views/** - All UI components
- **utils/api/** - Backend communication
- **utils/hooks/** - React Query hooks
- **types/** - TypeScript definitions

### State Management

We use **React Query** for server state:
- Automatic caching
- Background refetching
- Optimistic updates
- Request deduplication

### Styling

Bootstrap 5 classes are used throughout:
- Responsive grid system
- Utility classes for spacing
- Component styles
- Custom CSS in `index.html`

## 📝 Environment Variables

Create a `.env` file for custom configuration:

```env
VITE_API_URL=http://127.0.0.1:8000/api/
```

Use in code:
```typescript
const apiUrl = import.meta.env.VITE_API_URL || '/api'
```

## 🔒 Production Build

Build optimized production assets:

```bash
npm run build
```

Output will be in the `dist/` folder. Serve with:

```bash
npm run preview
```

Or deploy to any static hosting service (Vercel, Netlify, etc.).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is part of the Dev Monks development environment.

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review backend logs for API errors
3. Check browser console for frontend errors
4. Verify all prerequisites are installed

---

**Happy Coding! 🚀**

Built with ❤️ using React + TypeScript + Vite
