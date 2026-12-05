import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Loader2, MapPin } from 'lucide-react';

export default function SearchBar({ onSelectLocation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);
  const containerRef = useRef(null);
  // The text a picked result put into the field; it must not start a new search.
  const pickedRef = useRef(null);

  useEffect(() => {
    if (query === pickedRef.current) return;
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
    const label = r.display_name.split(',').slice(0, 2).join(',');
    pickedRef.current = label;
    setQuery(label);
    setOpen(false);
    onSelectLocation([lat, lon]);
  };

  const clear = () => {
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <div className="flex h-12 items-center rounded-full bg-background/95 pl-4 pr-1 shadow-lg ring-1 ring-black/5 backdrop-blur">
        <Search size={18} className="shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Adresse oder Ort suchen…"
          className="min-w-0 flex-1 bg-transparent px-2.5 text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {loading && <Loader2 size={16} className="mr-3 animate-spin text-muted-foreground" />}
        {query && !loading && (
          <button onClick={clear} aria-label="Suche leeren" className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
            <X size={16} />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 top-14 z-[1001] max-h-72 overflow-hidden overflow-y-auto rounded-2xl bg-background shadow-xl ring-1 ring-black/5 scrollbar-none">
          {results.map((r) => (
            <button
              key={r.place_id}
              onClick={() => handleSelect(r)}
              className="flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition-colors last:border-0 hover:bg-muted"
            >
              <MapPin size={15} className="mt-0.5 shrink-0 text-primary" />
              <span className="text-sm leading-snug text-foreground">{r.display_name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}