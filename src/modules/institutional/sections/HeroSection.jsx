import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, MessageSquare, Volume2, VolumeX, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../../components/index';
import heroCosmicBg from '../../../assets/hero-cosmic-bg.jpg';
import styles from './HeroSection.module.css';

export default function HeroSection({ settings }) {
  const heading = settings?.heroHeading || 'Tecnologia & Criatividade que trabalham por você';
  const highlight = settings?.heroHighlight || 'trabalham por você';
  const subheading = settings?.heroSubheading || 'Transformando ideias em projetos, projetos em realidade e possibilidades em conquistas. Se dá para imaginar, dá para criar.';
  const ctaPrimaryText = settings?.heroCtaPrimaryText || 'Ver Produtos';
  const ctaPrimaryLink = settings?.heroCtaPrimaryLink || '/produtos';
  const ctaSecondaryText = settings?.heroCtaSecondaryText || 'Solicitar Orçamento';
  const ctaSecondaryLink = settings?.heroCtaSecondaryLink || '#servicos';
  const trustBadges = settings?.heroTrustBadges || [
    '✓ Entrega imediata em produtos digitais',
    '✓ Suporte especializado',
    '✓ Tecnologia & Design moderno'
  ];

  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);

  const videoSrc = `${import.meta.env.BASE_URL}tf-hub-intro.mp4?v=3`;

  const toggleMute = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !muted;
    videoEl.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted && (videoEl.paused || ended)) {
      if (ended) {
        videoEl.currentTime = 0;
        setEnded(false);
      }
      videoEl.play().catch(() => {});
      setPaused(false);
    }
  };

  const togglePlay = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (ended) {
      videoEl.currentTime = 0;
      videoEl.play().catch(() => {});
      setEnded(false);
      setPaused(false);
    } else if (videoEl.paused) {
      videoEl.play().catch(() => {});
      setPaused(false);
    } else {
      videoEl.pause();
      setPaused(true);
    }
  };

  const handleVideoEnded = () => {
    setEnded(true);
    setPaused(true);
  };

  const renderHeading = () => {
    if (highlight && heading.includes(highlight)) {
      const parts = heading.split(highlight);
      return (
        <>
          {parts[0]}
          <span className={styles.highlight}>{highlight}</span>
          {parts[1]}
        </>
      );
    }
    return heading;
  };

  const handleSecondaryClick = () => {
    if (ctaSecondaryLink.startsWith('#')) {
      const element = document.getElementById(ctaSecondaryLink.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.location.href = ctaSecondaryLink;
    }
  };

  return (
    <section className={styles.hero} aria-label="Hero">
      {/* Cinematic TF Hub logo video stage */}
      <div className={styles.videoStage}>
        <img
          src={heroCosmicBg}
          alt=""
          className={styles.cosmicBackdrop}
          aria-hidden="true"
        />
        <video
          ref={videoRef}
          className={styles.bgVideo}
          src={videoSrc}
          autoPlay
          muted={muted}
          playsInline
          preload="auto"
          onEnded={handleVideoEnded}
          aria-hidden="true"
        />
        <div className={styles.videoTopScrim} aria-hidden="true" />
        <div className={styles.videoBottomScrim} aria-hidden="true" />

        {/* Subtle playback controls */}
        <div className={styles.videoControls}>
          <button
            type="button"
            className={styles.controlBtn}
            onClick={toggleMute}
            aria-label={muted ? 'Ativar som do vídeo' : 'Silenciar vídeo'}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            <span>{muted ? 'Som' : 'Ligado'}</span>
          </button>
          <button
            type="button"
            className={styles.controlBtn}
            onClick={togglePlay}
            aria-label={ended ? 'Reproduzir novamente' : (paused ? 'Reproduzir vídeo' : 'Pausar vídeo')}
          >
            {ended ? <RotateCcw size={15} /> : (paused ? <Play size={15} /> : <Pause size={15} />)}
          </button>
        </div>
      </div>

      {/* Hero text & CTAs positioned cleanly below the logo center */}
      <div className={`container ${styles.content}`}>
        <div className={styles.tag}>
          <span className={styles.tagDot} />
          Plataforma Oficial TF Hub
        </div>

        <h1 className={styles.heading}>
          {renderHeading()}
        </h1>

        <p className={styles.subheading}>
          {subheading}
        </p>

        <div className={styles.cta}>
          <Button
            as={Link}
            to={ctaPrimaryLink}
            variant="accent"
            size="lg"
            iconRight={<ShoppingBag size={18} />}
          >
            {ctaPrimaryText}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            iconRight={<MessageSquare size={18} />}
            onClick={handleSecondaryClick}
          >
            {ctaSecondaryText}
          </Button>
        </div>

        {/* Trust badges */}
        <div className={styles.trust}>
          {trustBadges.map((badge, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className={styles.trustSep} />}
              <span className={styles.trustItem}>{badge}</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className={styles.scrollIndicator} aria-hidden="true">
        <div className={styles.scrollDot} />
      </div>
    </section>
  );
}
