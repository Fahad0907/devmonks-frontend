import React, { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import Navbar from './Navbar'
import StoryFeed from './StoryFeed'
import BookmarksPage from './BookmarksPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
})

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'feed' | 'bookmarks'>('feed')

  return (
    <QueryClientProvider client={queryClient}>
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="container" style={{ maxWidth: 800 }}>
        {activeTab === 'feed' ? <StoryFeed /> : <BookmarksPage />}
      </div>

      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}

export default App
