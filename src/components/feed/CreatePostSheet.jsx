import React, { useRef, useState } from 'react';
import { api } from '@/api/client';
import { toast } from '@/components/ui/use-toast';
import { X, ImagePlus, Video, MapPin, Loader2, LocateFixed } from 'lucide-react';

export const MAX_VIDEO_SECONDS = 10;

const readVideoDuration = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    video.src = url;
  });

export default function CreatePostSheet({ onClose, onPosted }) {
  const [text, setText] = useState('');
  const [media, setMedia] = useState(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [coords, setCoords] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const handleFile = async (file, type) => {
    if (!file) return;
    if (type === 'video') {
      const duration = await readVideoDuration(file);
      if (duration === null) {
        toast({ title: 'Video konnte nicht gelesen werden', variant: 'destructive' });
        return;
      }
      if (duration > MAX_VIDEO_SECONDS + 0.2) {
        toast({
          title: 'Video zu lang',
          description: `Maximal ${MAX_VIDEO_SECONDS} Sekunden erlaubt.`,
          variant: 'destructive',
        });
        return;
      }
    }
    if (media?.preview) URL.revokeObjectURL(media.preview);
    setMedia({ file, type, preview: URL.createObjectURL(file) });
  };

  const clearMedia = () => {
    if (media?.preview) URL.revokeObjectURL(media.preview);
    setMedia(null);
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: 'Standort wird nicht unterstützt', variant: 'destructive' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([pos.coords.latitude, pos.coords.longitude]);
        if (!locationLabel.trim()) setLocationLabel('Mein Standort');
      },
      () => toast({ title: 'Standort nicht verfügbar', variant: 'destructive' }),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePublish = async () => {
    const caption = text.trim();
    if (!caption && !media) {
      toast({ title: 'Beitrag ist leer', description: 'Schreib etwas oder füge ein Foto/Video hinzu.' });
      return;
    }
    setSubmitting(true);
    try {
      let media_file_uri = '';
      if (media) {
        const uploaded = await api.integrations.Core.UploadPrivateFile({ file: media.file });
        media_file_uri = uploaded.file_uri;
      }
      const payload = {
        text: caption,
        media_file_uri,
        location_label: locationLabel.trim(),
      };
      if (media) payload.media_type = media.type;
      if (coords) {
        payload.latitude = coords[0];
        payload.longitude = coords[1];
      }
      await api.entities.FeedPost.create(payload);
      clearMedia();
      await onPosted();
    } catch (error) {
      toast({
        title: error.response?.data?.error || 'Posten fehlgeschlagen',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-end sm:items-center sm:justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={submitting ? undefined : onClose} />

      <div className="relative w-full sm:max-w-lg bg-card border border-border rounded-t-3xl sm:rounded-3xl flex flex-col max-h-[92vh] shadow-2xl">
        <div className="flex items-center justify-between px-4 h-14 border-b border-border shrink-0">
          <h2 className="text-sm font-semibold text-foreground">Neuer Beitrag</h2>
          <button
            onClick={onClose}
            disabled={submitting}
            aria-label="Schließen"
            className="w-11 h-11 -mr-2 flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-4 space-y-3 overflow-y-auto scrollbar-none">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Was rauchst du gerade – und wo?"
            className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />

          {media && (
            <div className="relative rounded-xl overflow-hidden bg-muted">
              {media.type === 'video' ? (
                <video src={media.preview} controls playsInline className="w-full max-h-[45vh] bg-black" />
              ) : (
                <img src={media.preview} alt="Vorschau" className="w-full max-h-[45vh] object-cover" />
              )}
              <button
                onClick={clearMedia}
                aria-label="Medien entfernen"
                className="absolute top-2 right-2 w-9 h-9 rounded-full bg-black/60 text-foreground flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={() => imageInputRef.current?.click()}
              className="flex-1 h-11 rounded-lg bg-muted text-foreground/80 text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted/70 transition-colors"
            >
              <ImagePlus size={16} /> Foto
            </button>
            <button
              onClick={() => videoInputRef.current?.click()}
              className="flex-1 h-11 rounded-lg bg-muted text-foreground/80 text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted/70 transition-colors"
            >
              <Video size={16} /> Video
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground text-center">Videos bis {MAX_VIDEO_SECONDS} Sekunden.</p>

          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 h-11">
            <MapPin size={16} className="text-primary shrink-0" />
            <input
              value={locationLabel}
              onChange={(e) => {
                setLocationLabel(e.target.value);
                if (!e.target.value.trim()) setCoords(null);
              }}
              maxLength={80}
              placeholder="Ort (optional)"
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              onClick={useCurrentLocation}
              aria-label="Aktuellen Standort verwenden"
              className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-primary"
            >
              <LocateFixed size={16} />
            </button>
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0], 'image');
              e.target.value = '';
            }}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0], 'video');
              e.target.value = '';
            }}
          />
        </div>

        <div className="px-4 pb-[calc(env(safe-area-inset-bottom)_+_1rem)] pt-3 border-t border-border shrink-0">
          <button
            onClick={handlePublish}
            disabled={submitting}
            className="w-full h-11 rounded-full bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60 transition-opacity"
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            {submitting ? 'Wird gepostet...' : 'Teilen'}
          </button>
        </div>
      </div>
    </div>
  );
}