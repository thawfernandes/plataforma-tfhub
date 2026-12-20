import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import styles from './IntroVideo.module.css';

export default function IntroVideo() {
  const location = useLocation();
  const isHomeRoute = location.pathname === '/' || location.pathname === '';
  const [visible, setVisible] = useState(() => isHomeRoute);
  const [fading, setFading] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef(null);
  const hasDismissedRef = useRef(false);

  const videoSrc = `${import.meta.env.BASE_URL}tf-hub-intro.mp4`;

  const dismissIntro = () => {
    if (hasDismissedRef.current) return;
    hasDismissedRef.current = true;
    setFading(true);
    setTimeout(() => {
      setVisible(false);
    }, 650);
  };

  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.play().catch(() => {
        // If autoplay is completely blocked by browser policy, dismiss gracefully
        dismissIntro();
      });
    }

    // Safety timeout in case media hangs indefinitely on a slow connection
    const safetyTimer = setTimeout(() => {
      dismissIntro();
    }, 15000);

    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(safetyTimer);
    };
  }, [visible]);

  const toggleMute = (e) => {
    e.stopPropagation();
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !muted;
    videoEl.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted) {
      videoEl.play().catch(() => {});
    }
  };

  if (!visible) return null;

  return (
    <div
      className={`${styles.overlay} ${fading ? styles.fadeOut : ''}`}
      role="dialog"
      aria-label="Vídeo de abertura TF Hub"
    >
      <video
        ref={videoRef}
        className={styles.video}
        src={videoSrc}
        autoPlay
        muted={muted}
        playsInline
        preload="auto"
        onEnded={dismissIntro}
        onError={dismissIntro}
      />

      <div className={styles.bottomControls}>
        <button
          type="button"
          className={styles.controlBtn}
          onClick={toggleMute}
          aria-label={muted ? 'Ativar som do vídeo' : 'Silenciar vídeo'}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          <span>{muted ? 'Ativar som' : 'Som ligado'}</span>
        </button>

        <button
          type="button"
          className={`${styles.controlBtn} ${styles.skipBtn}`}
          onClick={dismissIntro}
        >
          <span>Pular intro</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
