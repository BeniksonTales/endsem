import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'chatbot_messages';
const MAX_MESSAGES = 30;
const HF_API = 'https://router.huggingface.co/v1/chat/completions';
const MODEL = 'deepseek-ai/DeepSeek-V4-Pro:novita';

export function useChatbot(issData, articles) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => {
    const toSave = messages.slice(-MAX_MESSAGES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [messages]);

  function buildContext() {
    const issContext = issData
      ? `ISS Location: Latitude ${issData.lat?.toFixed(4)}, Longitude ${issData.lng?.toFixed(4)}. Speed: ${Math.round(issData.speed)} km/h. Altitude: ${issData.altitude?.toFixed(1)} km.`
      : 'ISS data not yet loaded.';

    const newsContext = articles && articles.length > 0
      ? articles.slice(0, 10).map((a, i) =>
          `${i + 1}. "${a.title}" by ${a.author || 'Unknown'} from ${a.source?.name} (${a.category || 'general'})`
        ).join('\n')
      : 'No news articles loaded yet.';

    return `You are a context-aware dashboard assistant. You ONLY answer questions based on the following dashboard data. If the user asks anything outside this data, politely refuse and say you can only answer questions about the current ISS telemetry and news articles shown on the dashboard.

=== CURRENT ISS DATA ===
${issContext}

=== CURRENT NEWS ARTICLES ===
${newsContext}

Rules:
- ONLY use the above data to answer.
- Do NOT use any external or general knowledge.
- If unsure or out of scope, say: "I can only answer questions about the current ISS data and news articles displayed on the dashboard."
- Keep answers concise and helpful.`;
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMsg = { role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const token = import.meta.env.VITE_AI_TOKEN;
    if (!token || token === 'your_huggingface_token_here') {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Please add your VITE_AI_TOKEN in the .env file to enable the AI chatbot.',
          timestamp: Date.now()
        }]);
        setIsTyping(false);
      }, 800);
      return;
    }

    try {
      const systemPrompt = buildContext();
      const historyMsgs = messages.slice(-6).map(m => ({ role: m.role, content: m.content }));

      const res = await fetch(HF_API, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            ...historyMsgs,
            { role: 'user', content: text },
          ],
          max_tokens: 512,
          temperature: 0.7,
        }),
      });

      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || 'I could not generate a response.';

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: reply,
        timestamp: Date.now()
      }]);
    } catch (err) {
      toast.error('Chatbot error: ' + err.message);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  }

  function clearChat() {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
    toast.success('Chat cleared');
  }

  return { messages, input, setInput, isTyping, isOpen, setIsOpen, sendMessage, clearChat };
}
