import { formatDate } from '../../utils/helpers';
import { ExternalLink, User, Calendar, Tag } from 'lucide-react';

const CATEGORY_COLORS = {
  technology: '#6366f1',
  science: '#06b6d4',
  health: '#10b981',
  business: '#f59e0b',
  entertainment: '#ec4899',
  general: '#94a3b8',
};

export default function NewsCard({ article, index }) {
  const color = CATEGORY_COLORS[article.category] || '#94a3b8';

  return (
    <div
      className="glass-card fade-in"
      style={{
        animationDelay: `${index * 0.07}s`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', height: '180px', overflow: 'hidden', borderRadius: '12px 12px 0 0' }}>
        <img
          src={article.urlToImage || `https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400`}
          alt={article.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
          onMouseOver={e => e.target.style.transform = 'scale(1.05)'}
          onMouseOut={e => e.target.style.transform = 'scale(1)'}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400'; }}
        />
        {/* Category badge */}
        <span
          className="stat-badge"
          style={{
            position: 'absolute', top: 10, left: 10,
            background: color + '22', color, border: `1px solid ${color}55`,
          }}
        >
          <Tag size={10} /> {article.category || 'general'}
        </span>
      </div>

      {/* Content */}
      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, lineHeight: 1.5, color: 'var(--text-primary)' }}>
          {article.title}
        </h3>

        {article.description && (
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {article.description?.slice(0, 100)}...
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: 'auto' }}>
          {article.author && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <User size={11} /> {article.author?.slice(0, 30)}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--text-secondary)' }}>
              <Calendar size={11} /> {formatDate(article.publishedAt)}
            </div>
            <span style={{ fontSize: '11px', fontWeight: 600, color }}>
              {article.source?.name}
            </span>
          </div>
        </div>

        <a
          href={article.url || '#'}
          target="_blank"
          rel="noreferrer"
          className="btn btn-primary"
          style={{ marginTop: '8px', justifyContent: 'center', textDecoration: 'none', background: `linear-gradient(135deg, ${color}, ${color}aa)` }}
        >
          Read More <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}
