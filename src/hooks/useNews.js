import { useState, useEffect, useCallback } from 'react';
import { setWithExpiry, getWithExpiry } from '../utils/helpers';
import toast from 'react-hot-toast';

const CACHE_KEY = 'news_cache';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

const CATEGORIES = ['technology', 'science', 'health', 'business', 'entertainment'];

// Fallback mock news when API key is missing
const MOCK_NEWS = [
  { title: 'NASA Artemis Mission Update', source: { name: 'Space.com' }, author: 'Sarah Johnson', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1451186859696-371d9477be93?w=400', url: '#', category: 'science', description: 'NASA updates on the latest Artemis moon mission progress.' },
  { title: 'SpaceX Starship Completes Test', source: { name: 'TechCrunch' }, author: 'Mike Chen', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?w=400', url: '#', category: 'technology', description: 'SpaceX successfully completes another Starship integrated flight test.' },
  { title: 'AI Breakthrough in Medical Imaging', source: { name: 'HealthLine' }, author: 'Dr. Amy Torres', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400', url: '#', category: 'health', description: 'New AI model detects early cancer markers with 98% accuracy.' },
  { title: 'Global Tech Markets Rally', source: { name: 'Reuters' }, author: 'James O\'Brien', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400', url: '#', category: 'business', description: 'Technology stocks surge amid strong earnings reports.' },
  { title: 'Quantum Computing Milestone', source: { name: 'MIT Review' }, author: 'Lisa Park', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400', url: '#', category: 'technology', description: 'Researchers achieve 1000-qubit stable quantum processor.' },
  { title: 'Climate Change Summit Results', source: { name: 'BBC' }, author: 'Tom Williams', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400', url: '#', category: 'science', description: 'World leaders agree on new carbon emission targets.' },
  { title: 'Streaming Wars Intensify', source: { name: 'Variety' }, author: 'Emma Davis', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400', url: '#', category: 'entertainment', description: 'Netflix, Disney+ and Apple TV+ battle for subscribers.' },
  { title: 'Electric Vehicle Adoption Surges', source: { name: 'Bloomberg' }, author: 'Chris Lee', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=400', url: '#', category: 'business', description: 'EV sales hit record high with 40% YoY growth globally.' },
  { title: 'New Exoplanet Discovered', source: { name: 'NASA JPL' }, author: 'Dr. Raj Patel', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400', url: '#', category: 'science', description: 'Webb telescope spots potentially habitable exoplanet 40 light-years away.' },
  { title: 'Cybersecurity Threats Rising', source: { name: 'Wired' }, author: 'Nina Scott', publishedAt: new Date().toISOString(), urlToImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400', url: '#', category: 'technology', description: 'Global ransomware attacks increased by 67% in 2025.' },
];

export function useNews() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [activeCategory, setActiveCategory] = useState('all');
  const [categoryStats, setCategoryStats] = useState({});

  const fetchNews = useCallback(async (force = false) => {
    if (!force) {
      const cached = getWithExpiry(CACHE_KEY);
      if (cached) {
        setArticles(cached);
        buildStats(cached);
        setLoading(false);
        return;
      }
    }

    const apiKey = import.meta.env.VITE_NEWS_API_KEY;
    if (!apiKey || apiKey === 'your_newsapi_key_here') {
      // Use mock data
      setArticles(MOCK_NEWS);
      buildStats(MOCK_NEWS);
      setWithExpiry(CACHE_KEY, MOCK_NEWS, CACHE_TTL);
      setLoading(false);
      toast('Using demo news data. Add VITE_NEWS_API_KEY for live news.', { icon: 'ℹ️' });
      return;
    }

    setLoading(true);
    try {
      const results = [];
      for (const cat of CATEGORIES.slice(0, 2)) {
        const res = await fetch(
          `https://newsapi.org/v2/top-headlines?category=${cat}&pageSize=5&apiKey=${apiKey}`
        );
        const data = await res.json();
        if (data.articles) {
          results.push(...data.articles.map(a => ({ ...a, category: cat })));
        }
      }
      const unique = results.filter(a => a.title && a.title !== '[Removed]').slice(0, 10);
      setArticles(unique);
      buildStats(unique);
      setWithExpiry(CACHE_KEY, unique, CACHE_TTL);
      toast.success('News refreshed!');
    } catch (err) {
      setError(err.message);
      setArticles(MOCK_NEWS);
      buildStats(MOCK_NEWS);
      toast.error('News API error, showing demo data');
    } finally {
      setLoading(false);
    }
  }, []);

  function buildStats(data) {
    const stats = {};
    data.forEach(a => {
      const cat = a.category || 'general';
      stats[cat] = (stats[cat] || 0) + 1;
    });
    setCategoryStats(stats);
  }

  useEffect(() => { fetchNews(); }, [fetchNews]);

  const filtered = articles
    .filter(a => {
      const q = search.toLowerCase();
      const matchSearch = !q || a.title?.toLowerCase().includes(q) || a.source?.name?.toLowerCase().includes(q);
      const matchCat = activeCategory === 'all' || a.category === activeCategory;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.publishedAt) - new Date(a.publishedAt);
      if (sortBy === 'source') return a.source?.name?.localeCompare(b.source?.name);
      return 0;
    });

  return {
    articles: filtered,
    allArticles: articles,
    loading,
    error,
    search,
    setSearch,
    sortBy,
    setSortBy,
    activeCategory,
    setActiveCategory,
    categoryStats,
    refetch: () => fetchNews(true),
    categories: CATEGORIES,
  };
}
