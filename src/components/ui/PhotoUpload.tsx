import React, { useRef, useState } from 'react';
import { Camera, ImagePlus, Loader2, Star, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '../../lib/api';

const MAX_BYTES = 2.5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Impossible de lire le fichier image.'));
      }
    };
    reader.onerror = () => reject(new Error('Erreur de lecture du fichier.'));
    reader.readAsDataURL(file);
  });
}

async function uploadImageFile(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error('Format accepté uniquement : JPG, PNG ou WEBP.');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('La taille de l’image ne doit pas dépasser 2,5 Mo.');
  }
  const dataUrl = await readFileAsDataUrl(file);
  const res = await apiRequest<{ url: string }>('/api/uploads', {
    method: 'POST',
    body: JSON.stringify({ dataUrl }),
  });
  return res.url;
}

interface PhotoUploadProps {
  label?: string;
  value?: string;
  onChange: (url: string) => void;
  shape?: 'circle' | 'square' | 'banner';
  helperText?: string;
  placeholderInitial?: string;
}

export function PhotoUpload({
  label,
  value,
  onChange,
  shape = 'square',
  helperText = 'JPG, PNG ou WEBP · 2,5 Mo max',
  placeholderInitial = 'A',
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’envoi de la photo');
    } finally {
      setUploading(false);
    }
  };

  const previewClass =
    shape === 'circle'
      ? 'w-20 h-20 rounded-full'
      : shape === 'banner'
      ? 'w-full h-32 rounded-2xl'
      : 'w-20 h-20 rounded-2xl';

  return (
    <div className="space-y-2">
      {label && (
        <span className="block text-xs font-semibold text-[#4E382E]">{label}</span>
      )}

      <div
        className={
          shape === 'banner'
            ? 'space-y-3'
            : 'flex items-center gap-4 p-3 rounded-2xl bg-[#FAF5EE] border border-[#E6D8C8]'
        }
      >
        <div
          className={`${previewClass} overflow-hidden bg-[#F4EBDD] border border-[#E6D8C8] shrink-0 flex items-center justify-center relative`}
        >
          {value ? (
            <img
              src={value}
              alt={label || 'Aperçu photo'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-display text-xl font-bold text-[#9A3F23]">
              {placeholderInitial}
            </span>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-[#2B1810]/45 flex items-center justify-center text-white">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#F4EBDD] border border-[#DFCBB5] text-xs font-semibold text-[#2B1810] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Camera className="w-3.5 h-3.5 text-[#9A3F23]" />
            {uploading ? 'Envoi en cours...' : value ? 'Changer la photo' : 'Importer une photo'}
          </button>
          <span className="text-[11px] text-[#6E564B]">{helperText}</span>
        </div>
      </div>

      {error && <p className="text-xs font-medium text-[#8E2222]">{error}</p>}
    </div>
  );
}

interface MultiPhotoUploadProps {
  label?: string;
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

export function MultiPhotoUpload({
  label = 'Photos du produit',
  images,
  onChange,
  maxImages = 5,
}: MultiPhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      setError(`Maximum ${maxImages} photos autorisées.`);
      return;
    }

    setError('');
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, remaining)) {
        const url = await uploadImageFile(file);
        uploaded.push(url);
      }
      onChange([...images, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du téléversement');
    } finally {
      setUploading(false);
    }
  };

  const setPrimary = (idx: number) => {
    if (idx === 0) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    onChange([picked, ...next]);
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#4E382E]">{label}</span>
        <span className="text-[11px] text-[#6E564B] tabular-nums">
          {images.length}/{maxImages} photos · JPG, PNG, WEBP
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {images.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className="group relative aspect-square rounded-xl overflow-hidden bg-[#F4EBDD] border border-[#E6D8C8]"
          >
            <img
              src={url}
              alt={`Photo ${idx + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {idx === 0 && (
              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#9A3F23] text-white text-[10px] font-semibold">
                Principale
              </span>
            )}
            <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {idx > 0 && (
                <button
                  type="button"
                  onClick={() => setPrimary(idx)}
                  title="Définir comme photo principale"
                  className="p-1.5 rounded-lg bg-[#FFFDF9]/95 text-[#9A3F23] shadow-xs cursor-pointer"
                >
                  <Star className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => removeAt(idx)}
                title="Supprimer cette photo"
                className="p-1.5 rounded-lg bg-[#FFFDF9]/95 text-[#8E2222] shadow-xs cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}

        {images.length < maxImages && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="aspect-square rounded-xl border-2 border-dashed border-[#DFCBB5] bg-[#FAF5EE] hover:bg-[#F4EBDD] hover:border-[#9A3F23] flex flex-col items-center justify-center gap-1.5 text-center p-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="w-5 h-5 text-[#9A3F23] animate-spin" />
            ) : (
              <>
                <ImagePlus className="w-5 h-5 text-[#9A3F23]" />
                <span className="text-[11px] font-semibold text-[#4E382E] leading-tight">
                  Importer
                </span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      {images.length === 0 && (
        <div className="flex items-center gap-2 text-xs text-[#6E564B]">
          <Upload className="w-3.5 h-3.5 text-[#9A3F23]" />
          Importez au moins une photo de votre création (2,5 Mo max par image).
        </div>
      )}
      {error && <p className="text-xs font-medium text-[#8E2222]">{error}</p>}
    </div>
  );
}
