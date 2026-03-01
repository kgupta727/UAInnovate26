'use client';

import { useStore } from '@/lib/store';
import { FEED_ITEMS } from '@/lib/constants';
import { FeedItem } from '@/types';

function getTagClass(type: FeedItem['tagType']) {
  switch (type) {
    case 'critical': return 'tag-crit';
    case 'warning': return 'tag-warn';
    case 'climate': return 'tag-warn';
    case 'stable': return 'tag-ok';
    default: return 'tag-crit';
  }
}

export default function Header() {
  const { darkMode, toggleDarkMode, showInsights, toggleInsights, activateCrisis, activeCrisisId, crisisMode } = useStore();

  return (
    <>
      {/* HEADER */}
      <header className="header">
        <div className="wordmark">
          <div className="wordmark-dot" />
          The Butterfly Effect
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text3)' }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: crisisMode ? 'var(--amber)' : 'var(--green)',
              animation: 'blink 2s ease infinite'
            }} />
            {crisisMode ? 'Crisis mode' : 'Signals active'}
          </div>
          <button
            className="dark-toggle"
            onClick={toggleDarkMode}
            title="Toggle dark mode"
            style={{
              width: 32, height: 32, borderRadius: 6,
              background: 'var(--surface2)', border: '1px solid var(--border)',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 14, color: 'var(--text2)',
              transition: 'all 0.2s'
            }}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
          <div style={{
            fontFamily: "'Inter', sans-serif", fontSize: 11,
            fontWeight: 500, color: 'var(--text3)',
            background: 'var(--bg2)', border: '1px solid var(--border)',
            padding: '4px 10px', borderRadius: 4
          }}>
            Coca-Cola · Prototype
          </div>
        </div>
      </header>

      {/* FEED BAR */}
      <div className="feed-bar">
        <div className="feed-label">LIVE FEED</div>
        <button
          className={`insights-btn${showInsights ? ' insights-btn-active' : ''}`}
          onClick={toggleInsights}
        >
          <span style={{ fontSize: 13 }}>🔍</span>
          AI Insights
        </button>
        <div className="feed-track">
          <div className="feed-items">
            {/* Doubled for continuous scroll — first copy is clickable */}
            {[...FEED_ITEMS, ...FEED_ITEMS].map((item, i) => {
              const isActive = item.id === activeCrisisId;
              return (
                <div
                  key={i}
                  className="feed-item"
                  onClick={i < FEED_ITEMS.length ? () => activateCrisis(item.id) : undefined}
                  style={{
                    cursor: i < FEED_ITEMS.length ? 'pointer' : 'default',
                    background: isActive ? (item.tagType === 'critical' ? 'var(--accent-dim)' : item.tagType === 'warning' ? 'rgba(215,167,87,0.1)' : 'var(--green-dim)') : undefined,
                    border: isActive ? `1px solid ${item.tagType === 'critical' ? 'rgba(201,100,66,0.3)' : item.tagType === 'warning' ? 'rgba(215,167,87,0.3)' : 'rgba(106,170,130,0.3)'}` : undefined,
                    borderRadius: isActive ? 4 : undefined,
                    transition: 'background 0.2s',
                  }}
                >
                  <span className={`tag ${getTagClass(item.tagType)}`}>{item.tag}</span>
                  {item.text}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

