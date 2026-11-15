import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Loader2, MapPin } from 'lucide-react';

export default function SearchBar({ onSelectLocation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!query.trim() || query.trim().length < 3) {
      setResults([]);
      setOpen(false);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=de&q=${encodeURIComponent(query)}`,
          { headers: { 'Accept': 'application/json' } }
        );
        const data = await res.json();
        setResults(data || []);
        setOpen(true);
      } catch (e) {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const handleSelect = (r) => {
    const lat = parseFloat(r.lat);
    const lon = parseFloat(r.lon);
    setQuery(r.display_name.split(',').slice(0, 2).join(','));
    setOpen(false);
    onSelectLocation([lat, lon]);
  };

  const clear = () => {
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="flex items-center bg-[#1F2228] rounded-lg px-3 h-11 shadow-lg">
        <Search size={18} className="text-white/40 shrink-0" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Adresse oder Ort suchen…"
          className="flex-1 bg-transparent text-white text-sm placeholder:text-white/30 px-2 focus:outline-none"
        />
        {loading && <Loader2 size={16} className="text-white/40 animate-spin" />}
        {query && !loading && (
          <button onClick={clear} className="text-white/40 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center">
            <X size={16} />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-12 left-0 right-0 bg-[#1F2228] rounded-lg shadow-xl overflow-hidden z-[1001] max-h-72 overflow-y-auto scrollbar-none">
          {results.map((r) => (
            <button
              key={r.place_id}
              onClick={() => handleSelect(r)}
              className="w-full flex items-start gap-2.5 px-3 py-2.5 text-left hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
            >
              <MapPin size={15} className="text-[#FF8A00] mt-0.5 shrink-0" />
              <span className="text-white/80 text-sm leading-snug">{r.display_name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}