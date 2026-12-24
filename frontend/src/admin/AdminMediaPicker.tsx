import { useState } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';
import { apiRequest, ApiError, resolveMediaUrl } from '../services/api';
import { MediaAsset } from '../types';

interface AdminMediaPickerProps {
  label: string;
  allowedTypes?: 'image' | 'document' | 'both';
  currentUrl?: string | null;
  onUploaded: (asset: MediaAsset) => void;
}

export function AdminMediaPicker({
  label,
  allowedTypes = 'image',
  currentUrl,
  onUploaded,
}: AdminMediaPickerProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('allowedTypes', allowedTypes);
      formData.append('altText', file.name.replace(/\.[^/.]+$/, ''));
      const asset = await apiRequest<MediaAsset>('/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      setUploadedName(asset.originalName);
      onUploaded(asset);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-lg border border-sage-border bg-surface-alt p-3.5">
      <p className="text-xs font-semibold text-navy">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-sage-border bg-ivory-card px-3 py-2 text-xs font-semibold text-navy hover:bg-ivory-alt">
          <Upload className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
          <input
            type="file"
            className="visually-hidden"
            accept={allowedTypes === 'image' ? 'image/jpeg,image/png,image/webp,image/avif' : allowedTypes === 'document' ? '.pdf,.ppt,.pptx' : '*'}
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </label>
        {uploadedName && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-teal">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploadedName}</span>
          </span>
        )}
        {currentUrl && (
          <a
            href={resolveMediaUrl(currentUrl) || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-navy underline"
          >
            View Current Asset
          </a>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
