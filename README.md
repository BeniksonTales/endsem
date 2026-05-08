# 🛸 Real-Time ISS & News Dashboard

A full-featured React (Vite) web application featuring live ISS tracking, a news dashboard, data visualizations, and an AI chatbot assistant.

## 🚀 Features

- **🛰️ Live ISS Tracker** — Real-time position, speed (via Haversine formula), and altitude updated every 15 seconds
- **🗺️ Leaflet Map** — Custom ISS marker with polyline trail (last 15 positions) on a dark tile map
- **👨‍🚀 Astronauts** — Live count + names of all people currently in space
- **📰 News Dashboard** — 10 articles across categories with search, sort, and category filtering
- **📊 Charts** — Speed trend line chart (Recharts) + interactive donut chart for news categories
- **🤖 AI Chatbot** — Context-aware assistant using `Qwen/Qwen3-1.7B` via Hugging Face, restricted to dashboard data only
- **🌗 Dark / Light Mode** — Persisted in localStorage
- **💾 News Caching** — localStorage with 15-minute TTL
- **💬 Chat Persistence** — Last 30 messages saved to localStorage
- **⚡ Skeleton Loaders** — Smooth loading states for all async data
- **🔔 Toast Notifications** — Success/error feedback via react-hot-toast

## 🧠 AI Model

> **Model Used:** `Qwen/Qwen3-1.7B:featherless-ai` via Hugging Face Inference API  
>
> **Why?** This model is highly efficient for instruction-following tasks. Its strong performance-to-size ratio makes it ideal for low-latency API calls. Most importantly, it reliably follows the **system prompt constraints** that restrict it from answering anything outside the current ISS telemetry and news articles shown on the dashboard — refusing general knowledge questions as required.

## 📁 Project Structure

```
src/
├── components/
│   ├── Map/          → ISSMap.jsx (Leaflet)
│   ├── NewsCard/     → NewsCard.jsx
│   ├── Charts/       → Charts.jsx (SpeedChart + NewsPieChart)
│   └── Chatbot/      → Chatbot.jsx
├── hooks/
│   ├── useISSData.js → ISS fetching + Haversine speed calc
│   ├── useNews.js    → News fetching + caching + filtering
│   └── useChatbot.js → AI chat logic + localStorage persistence
├── utils/
│   └── helpers.js    → Haversine, date formatter, localStorage TTL
├── App.jsx
├── main.jsx
└── index.css
```

## ⚙️ Setup

1. **Clone and install:**
   ```bash
   npm install
   ```

2. **Configure environment variables** — copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Then fill in your keys:
   ```
   VITE_NEWS_API_KEY=your_newsapi_key_from_newsapi_org
   VITE_AI_TOKEN=your_huggingface_access_token
   ```

3. **Run locally:**
   ```bash
   npm run dev
   ```
   Open → [http://localhost:5173](http://localhost:5173)

4. **Production build:**
   ```bash
   npm run build
   ```

## 🔑 API Keys

| Key | Source | Required |
|-----|--------|----------|
| `VITE_NEWS_API_KEY` | [newsapi.org](https://newsapi.org) | Optional (mock data used if missing) |
| `VITE_AI_TOKEN` | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) | Optional (chatbot disabled if missing) |

> ℹ️ The app works without API keys using built-in mock news data and a disabled chatbot.

## 🌐 Deployment (Vercel)

1. Push to GitHub
2. Import repo in [vercel.com](https://vercel.com)
3. Add environment variables in **Project Settings → Environment Variables**:
   - `VITE_NEWS_API_KEY`
   - `VITE_AI_TOKEN`
4. Deploy!

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + Vite 8 |
| Styling | Tailwind CSS v4 + Custom CSS |
| Map | Leaflet + React-Leaflet |
| Charts | Recharts |
| Icons | Lucide React |
| Toasts | React Hot Toast |
| AI API | Hugging Face Inference API |
| ISS Data | wheretheiss.at API |
| News | NewsAPI.org |
