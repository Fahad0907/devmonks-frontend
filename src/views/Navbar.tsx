import React from 'react'

interface NavbarProps {
  activeTab: 'feed' | 'bookmarks'
  onTabChange: (tab: 'feed' | 'bookmarks') => void
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="navbar navbar-expand hn-navbar px-3 py-2 mb-3">
      <span className="navbar-brand fw-bold me-3">
        <i className="bi bi-triangle-fill me-1" />
        Hacker News
      </span>

      <div className="navbar-nav">
        <button
          className={`nav-link btn btn-link feed-tab me-2 ${activeTab === 'feed' ? 'active' : ''}`}
          onClick={() => onTabChange('feed')}
        >
          Feed
        </button>
        <button
          className={`nav-link btn btn-link feed-tab ${activeTab === 'bookmarks' ? 'active' : ''}`}
          onClick={() => onTabChange('bookmarks')}
        >
          <i className="bi bi-bookmark-fill me-1" />
          Bookmarks
        </button>
      </div>
    </nav>
  )
}

export default Navbar
