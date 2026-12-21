import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Film, Link as LinkIcon, Trash2, Plus, Loader2 } from 'lucide-react';
import { saveMediaFile, deleteMediaFile, isIdbRef } from '../../services/mediaStore';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';
import { getYouTubeEmbedUrl } from '../../utils/whatsappHelper';
import styles from './MediaField.module.css';

function ThumbnailItem({ src, label, onRemove }) {
  const resolved = useResolvedMedia(src);
  return (
    <div className={styles.thumbItem}>
      {resolved ? (
        <img src={resolved} alt={label || 'Prévia'} className={styles.thumbImg} />
      ) : (
        <div className={styles.thumbPlaceholder}>
          <Loader2 size={16} className={styles.spin} />
        </div>
      )}
      <button
        type="button"
        onClick={onRemove}
        className={styles.thumbRemove}
        title="Remover imagem"
        aria-label="Remover imagem"
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
}

function VideoPreview({ src }) {
  const resolved = useResolvedMedia(src);
  const ytEmbed = getYouTubeEmbedUrl(src);

  if (ytEmbed) {
    return (
      <div className={styles.videoFrame}>
        <iframe
          src={ytEmbed}
          title="Prévia do vídeo"
          allowFullScreen
          style={{ width: '100%', height: '100%', border: 0 }}
        />
      </div>
    );
  }

  if (!resolved) {
    return (
      <div className={styles.videoFrame} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={20} className={styles.spin} />
      </div>
    );
  }

  return (
    <video
      src={resolved}
      controls
      playsInline
      className={styles.videoPreview}
    />
  );
}

/**
 * Campo visual reutilizável para enviar PNG/JPG/WEBP, vídeos MP4/WEBM ou colar links.
 * mode: 'image' | 'gallery' | 'video'
 */
export default function MediaField({
  label,
  hint,
  mode = 'image',
  value,
  onChange
}) {
  const fileInputRef = useRef(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const isVideo = mode === 'video';
  const isGallery = mode === 'gallery';
  const accept = isVideo ? 'video/mp4,video/webm,video/quicktime' : 'image/png,image/jpeg,image/webp,image/gif';

  const currentItems = isGallery
    ? (Array.isArray(value) ? value.filter(Boolean) : [])
    : (value ? [value] : []);

  const processFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setError('');
    setUploading(true);
    try {
      const savedRefs = [];
      for (const file of files) {
        if (isVideo && !file.type.startsWith('video/')) {
          setError('Envie um arquivo de vídeo válido (MP4 ou WEBM).');
          continue;
        }
        if (!isVideo && !file.type.startsWith('image/')) {
          setError('Envie uma imagem válida (PNG, JPG, WEBP ou GIF).');
          continue;
        }
        const maxMb = isVideo ? 60 : 12;
        if (file.size > maxMb * 1024 * 1024) {
          setError(`Arquivo muito grande (${(file.size / 1024 / 1024).toFixed(1)} MB). Limite sugerido: ${maxMb} MB.`);
          continue;
        }
        const result = await saveMediaFile(file);
        savedRefs.push(result.ref);
      }

      if (savedRefs.length > 0) {
        if (isGallery) {
          onChange([...currentItems, ...savedRefs]);
        } else {
          onChange(savedRefs[0]);
        }
      }
    } catch {
      setError('Não foi possível salvar o arquivo neste navegador. Tente um arquivo menor ou cole um link.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    const clean = urlDraft.trim();
    if (!clean) return;
    setError('');
    if (isGallery) {
      onChange([...currentItems, clean]);
    } else {
      onChange(clean);
    }
    setUrlDraft('');
  };

  const handleRemove = async (targetSrc, idx) => {
    if (isIdbRef(targetSrc)) {
      await deleteMediaFile(targetSrc);
    }
    if (isGallery) {
      onChange(currentItems.filter((_, i) => i !== idx));
    } else {
      onChange('');
    }
  };

  return (
    <div className={styles.field}>
      {label && <label className={styles.label}>{label}</label>}

      {/* Dropzone */}
      <div
        className={`${styles.dropzone} ${dragging ? styles.dropzoneActive : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click(); } }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={isGallery}
          onChange={(e) => processFiles(e.target.files)}
          style={{ display: 'none' }}
        />

        {uploading ? (
          <div className={styles.dropContent}>
            <Loader2 size={22} className={styles.spin} style={{ color: 'var(--accent)' }} />
            <span>Salvando arquivo...</span>
          </div>
        ) : (
          <div className={styles.dropContent}>
            <div className={styles.dropIcon}>
              {isVideo ? <Film size={20} /> : <ImageIcon size={20} />}
            </div>
            <div className={styles.dropText}>
              <strong>
                <Upload size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: '-2px' }} />
                Clique ou arraste {isVideo ? 'seu vídeo MP4' : isGallery ? 'imagens PNG / JPG' : 'uma imagem PNG / JPG'}
              </strong>
              <span>{hint || (isVideo ? 'Formatos aceitos: MP4, WEBM' : 'Formatos aceitos: PNG, JPG, WEBP, GIF')}</span>
            </div>
          </div>
        )}
      </div>

      {/* Paste external link option */}
      <div className={styles.urlRow}>
        <div className={styles.urlInputWrap}>
          <LinkIcon size={14} className={styles.urlIcon} />
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddUrl();
              }
            }}
            placeholder={isVideo ? 'Ou cole link do YouTube / MP4...' : 'Ou cole o link da imagem...'}
            className={styles.urlInput}
          />
        </div>
        <button
          type="button"
          onClick={handleAddUrl}
          className={styles.urlAddBtn}
          disabled={!urlDraft.trim()}
        >
          <Plus size={15} />
          <span>Adicionar</span>
        </button>
      </div>

      {error && <p className={styles.errorText}>{error}</p>}

      {/* Previews */}
      {currentItems.length > 0 && (
        isVideo ? (
          <div className={styles.videoPreviewWrap}>
            <VideoPreview src={currentItems[0]} />
            <button
              type="button"
              className={styles.clearVideoBtn}
              onClick={() => handleRemove(currentItems[0], 0)}
            >
              <Trash2 size={14} />
              <span>Remover vídeo</span>
            </button>
          </div>
        ) : (
          <div className={styles.thumbGrid}>
            {currentItems.map((item, idx) => (
              <ThumbnailItem
                key={`${item.slice(0, 24)}_${idx}`}
                src={item}
                label={`Imagem ${idx + 1}`}
                onRemove={() => handleRemove(item, idx)}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}
