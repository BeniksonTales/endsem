import { useState, useEffect, useRef, useCallback } from 'react';
import { haversineDistance } from '../utils/helpers';
import toast from 'react-hot-toast';

const ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544';
const ASTRONAUTS_URL = 'http://api.open-notify.org/astros.json';
const MAX_PATH = 15;
const MAX_SPEED_HISTORY = 30;
const INTERVAL_MS = 15000;

export function useISSData() {
  const [issData, setIssData] = useState(null);
  const [path, setPath] = useState([]);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [astronauts, setAstronauts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const prevPosRef = useRef(null);
  const prevTimeRef = useRef(null);

  const fetchAstronauts = useCallback(async () => {
    try {
      // Use a CORS proxy for open-notify
      const res = await fetch('https://corsproxy.io/?http://api.open-notify.org/astros.json');
      const data = await res.json();
      setAstronauts(data);
    } catch {
      // fallback silent fail
    }
  }, []);

  const fetchISS = useCallback(async () => {
    try {
      let lat, lng, alt, vel;
      try {
        const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
        if (!res.ok) throw new Error('Primary API failed');
        const data = await res.json();
        lat = parseFloat(data.latitude);
        lng = parseFloat(data.longitude);
        alt = data.altitude;
        vel = data.velocity;
      } catch (err) {
        const fallbackRes = await fetch('https://api.allorigins.win/raw?url=http://api.open-notify.org/iss-now.json');
        if (!fallbackRes.ok) throw new Error('Fallback API failed');
        const fallbackData = await fallbackRes.json();
        lat = parseFloat(fallbackData.iss_position.latitude);
        lng = parseFloat(fallbackData.iss_position.longitude);
        alt = 408; // approx ISS altitude
        vel = 27600 / 3.6; // approx velocity
      }

      const now = Date.now();
      let speed = 0;

      if (prevPosRef.current && prevTimeRef.current) {
        const dist = haversineDistance(
          prevPosRef.current.lat, prevPosRef.current.lng,
          lat, lng
        );
        const timeDiff = (now - prevTimeRef.current) / 3600000; // hours
        speed = timeDiff > 0 ? dist / timeDiff : 0;
      }

      const pos = { lat, lng };
      prevPosRef.current = pos;
      prevTimeRef.current = now;

      const speedKmh = speed > 0 ? speed : (vel ? vel * 3.6 : 27600);

      setIssData({
        lat: pos.lat,
        lng: pos.lng,
        altitude: alt,
        speed: speedKmh,
        timestamp: now,
      });

      setPath(prev => {
        const next = [...prev, pos];
        return next.length > MAX_PATH ? next.slice(-MAX_PATH) : next;
      });

      setSpeedHistory(prev => {
        const next = [...prev, { time: new Date(now).toLocaleTimeString(), speed: Math.round(speedKmh) }];
        return next.length > MAX_SPEED_HISTORY ? next.slice(-MAX_SPEED_HISTORY) : next;
      });

      setLoading(false);
      setError(null);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      toast.error('Failed to fetch ISS data');
    }
  }, []);

  useEffect(() => {
    fetchISS();
    fetchAstronauts();
    const interval = setInterval(fetchISS, INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchISS, fetchAstronauts]);

  return { issData, path, speedHistory, astronauts, loading, error, refetch: fetchISS };
}
