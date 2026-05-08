import { useState, useEffect, lazy, Suspense } from 'react';
import { Toaster } from 'react-hot-toast';
import {
  Satellite, Newspaper, Moon, Sun, RefreshCw, Search,
  ArrowUpDown, Users, Gauge, Navigation, MapPin, Activity, ChevronDown
} from 'lucide-react';

import { useISSData } from './hooks/useISSData';
import { useNews } from './hooks/useNews';
import { useChatbot } from './hooks/useChatbot';
import NewsCard from './components/NewsCard/NewsCard';
import Chatbot from './components/Chatbot/Chatbot';
import { SpeedChart, NewsPieChart } from './components/Charts/Charts';

const ISSMap = lazy(() => import('./components/Map/ISSMap'));

// ---------- Skeleton ----------
function Skeleton({ w = '100%', h = 20, r = 8 }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />;
}

// ---------- Stat Card ----------
function StatCard({ label, value, unit, icon: Icon, color, loading }) {
  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{
        width: 52, height: 52, borderRadius: '14px', flexShrink: 0,
        background: `${color}22`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: `1px solid ${color}44`,
      }}>
        <Icon size={22} color={color} />
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 4 }}>{label}</p>
        {loading
          ? <Skeleton h={28} w="80%" />
          : <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>
              {value} <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 400 }}>{unit}</span>
            </p>
        }
      </div>
    </div>
  );
}

// ---------- App ----------
export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const { issData, path, speedHistory, astronauts, loading: issLoading } = useISSData();
  const {
    articles, allArticles, loading: newsLoading,
    search, setSearch, sortBy, setSortBy,
    activeCategory, setActiveCategory,
    categoryStats, refetch: refetchNews, categories
  } = useNews();

  const chatbot = useChatbot(issData, allArticles);

  const [activeSection, setActiveSection] = useState('iss'); // 'iss' | 'news'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '12px' }
        }}
      />

      {/* ===== NAVBAR ===== */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(20px)',
        padding: '0 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 64,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: 38, height: 38, borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Satellite size={20} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: 16, fontWeight: 700, lineHeight: 1 }} className="gradient-text">ISS & News Dashboard</h1>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Real-time tracking & live news</p>
          </div>
        </div>

        {/* Nav tabs */}
        <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-glass)', borderRadius: '12px', padding: '4px', border: '1px solid var(--border)' }}>
          {[
            { key: 'iss', label: 'ISS Tracker', icon: Satellite },
            { key: 'news', label: 'News', icon: Newspaper },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveSection(tab.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '7px 16px', borderRadius: '9px', border: 'none', cursor: 'pointer',
                background: activeSection === tab.key ? 'var(--accent)' : 'transparent',
                color: activeSection === tab.key ? 'white' : 'var(--text-secondary)',
                fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              <tab.icon size={15} /> {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          className="btn btn-ghost"
          style={{ padding: '8px 14px' }}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </nav>

      {/* ===== MAIN CONTENT ===== */}
      <main style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 20px 100px' }}>

        {/* ===== ISS SECTION ===== */}
        {activeSection === 'iss' && (
          <div className="fade-in">
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>🛸 Live ISS Tracker</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Real-time International Space Station position — updates every 15 seconds</p>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
              <StatCard label="Latitude" value={issData ? issData.lat.toFixed(4) + '°' : '—'} icon={MapPin} color="#6366f1" loading={issLoading} />
              <StatCard label="Longitude" value={issData ? issData.lng.toFixed(4) + '°' : '—'} icon={Navigation} color="#06b6d4" loading={issLoading} />
              <StatCard label="Speed" value={issData ? Math.round(issData.speed).toLocaleString() : '—'} unit="km/h" icon={Gauge} color="#10b981" loading={issLoading} />
              <StatCard label="Altitude" value={issData ? issData.altitude?.toFixed(1) : '—'} unit="km" icon={Activity} color="#f59e0b" loading={issLoading} />
              <StatCard
                label="People in Space"
                value={astronauts ? astronauts.number : '—'}
                icon={Users}
                color="#ec4899"
                loading={issLoading && !astronauts}
              />
            </div>

            {/* Map + Speed Chart */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, marginBottom: 24 }}>
              <div className="glass-card" style={{ padding: '16px', minHeight: 380 }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={15} color="#6366f1" /> Live Map
                  {issData && (
                    <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} className="pulse-ring" />
                      <span style={{ color: '#10b981', fontWeight: 600 }}>LIVE</span>
                    </span>
                  )}
                </h3>
                <Suspense fallback={<Skeleton h={340} />}>
                  <ISSMap issData={issData} path={path} theme={theme} />
                </Suspense>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Speed Chart */}
                <div className="glass-card" style={{ padding: '16px', flex: 1 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>📈 Speed Trend (last {speedHistory.length} readings)</h3>
                  <SpeedChart speedHistory={speedHistory} />
                </div>

                {/* Astronauts */}
                <div className="glass-card" style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
                    <Users size={14} style={{ display: 'inline', marginRight: 6 }} />
                    People in Space
                    {astronauts && <span style={{ marginLeft: 8, color: '#6366f1', fontSize: 13 }}>({astronauts.number})</span>}
                  </h3>
                  {!astronauts ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {[...Array(4)].map((_, i) => <Skeleton key={i} h={16} />)}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {astronauts.people.map((p, i) => (
                        <span key={i} className="stat-badge" style={{ background: 'var(--bg-glass)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: 12, padding: '5px 10px' }}>
                          🧑‍🚀 {p.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== NEWS SECTION ===== */}
        {activeSection === 'news' && (
          <div className="fade-in">
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>📰 News Dashboard</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Latest headlines — cached for 15 minutes</p>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: 20, alignItems: 'center' }}>
              {/* Search */}
              <div style={{ position: 'relative', flex: '1', minWidth: 200 }}>
                <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Search articles..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {/* Sort */}
              <div style={{ position: 'relative' }}>
                <select
                  className="input"
                  style={{ paddingRight: 32, appearance: 'none', cursor: 'pointer', minWidth: 150 }}
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                >
                  <option value="date">Sort by Date</option>
                  <option value="source">Sort by Source</option>
                </select>
                <ChevronDown size={14} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', pointerEvents: 'none' }} />
              </div>

              {/* Refresh */}
              <button onClick={refetchNews} className="btn btn-primary">
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {/* Category filters */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: 20 }}>
              {['all', ...categories].map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="btn"
                  style={{
                    padding: '6px 14px', fontSize: 12,
                    background: activeCategory === cat ? 'var(--accent)' : 'var(--bg-glass)',
                    color: activeCategory === cat ? 'white' : 'var(--text-secondary)',
                    border: `1px solid ${activeCategory === cat ? 'var(--accent)' : 'var(--border)'}`,
                  }}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>

            {/* News grid + pie chart */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'start' }}>
              {/* Articles grid */}
              <div>
                {newsLoading ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="glass-card" style={{ padding: 16 }}>
                        <Skeleton h={160} r={10} />
                        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <Skeleton h={16} />
                          <Skeleton h={14} w="70%" />
                          <Skeleton h={12} w="50%" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : articles.length === 0 ? (
                  <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <Newspaper size={40} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
                    <p>No articles found. Try a different search or category.</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                    {articles.map((a, i) => <NewsCard key={i} article={a} index={i} />)}
                  </div>
                )}
              </div>

              {/* Pie chart sidebar */}
              <div style={{ position: 'sticky', top: 88 }}>
                <div className="glass-card" style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>📊 By Category</h3>
                  <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 12 }}>Click slice to filter</p>
                  <NewsPieChart categoryStats={categoryStats} onCategoryClick={setActiveCategory} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                    {Object.entries(categoryStats).map(([cat, count], i) => {
                      const colors = ['#6366f1','#06b6d4','#10b981','#f59e0b','#ec4899','#8b5cf6'];
                      return (
                        <div key={cat} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 10, height: 10, borderRadius: '50%', background: colors[i % colors.length], display: 'inline-block' }} />
                            <span style={{ color: 'var(--text-secondary)' }}>{cat}</span>
                          </span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ===== CHATBOT ===== */}
      <Chatbot {...chatbot} />
    </div>
  );
}
