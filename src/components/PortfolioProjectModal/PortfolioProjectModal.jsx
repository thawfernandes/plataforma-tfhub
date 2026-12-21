import React, { useState, useEffect } from 'react';
import { ExternalLink, Calendar, CheckCircle2, Folder, User, MapPin, MessageCircle } from 'lucide-react';
import Modal from '../Modal/Modal';
import { thumbnailService } from '../../services/thumbnailService';
import { buildProjectWhatsAppUrl, getYouTubeEmbedUrl } from '../../utils/whatsappHelper';
import { useResolvedMedia, useResolvedMediaList } from '../../hooks/useResolvedMedia';

export default function PortfolioProjectModal({ project, onClose }) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(null);

  useEffect(() => {
    setSelectedImageIdx(null);
  }, [project?.id]);

  const rawGallery = Array.isArray(project?.images) ? project.images.filter(Boolean) : [];
  const resolvedGallery = useResolvedMediaList(rawGallery);
  const rawCover = project ? thumbnailService.getProjectImage(project) : null;
  const resolvedCover = useResolvedMedia(rawCover);
  const resolvedVideo = useResolvedMedia(project?.videoUrl || '');

  if (!project) return null;

  const selectedImage = selectedImageIdx !== null ? resolvedGallery[selectedImageIdx] : null;
  const primaryImage = selectedImage || resolvedCover;
  const ytEmbed = getYouTubeEmbedUrl(project.videoUrl);
  const showDirectVideo = !!resolvedVideo && !ytEmbed && !selectedImage;
  const showYtVideo = !!ytEmbed && !selectedImage;
  const materialsList = (project.materials && project.materials.length > 0)
    ? project.materials
    : [];
  const techList = (project.technologies && project.technologies.length > 0)
    ? project.technologies
    : [];
  const showClient = project.showClient !== false && !!project.client?.trim();
  const gallery = resolvedGallery;
  const whatsappUrl = buildProjectWhatsAppUrl(project.name);

  return (
    <Modal
      open={!!project}
      onClose={onClose}
      title={project.name || ''}
      size="lg"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
        {/* Mídia principal: vídeo de apresentação ou imagem */}
        <div style={{
          width: '100%',
          aspectRatio: '16 / 9',
          maxHeight: '360px',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          position: 'relative',
          backgroundColor: 'var(--bg-tertiary)',
          border: '1px solid var(--border-color)'
        }}>
          {showYtVideo ? (
            <iframe
              src={ytEmbed}
              title={`Vídeo do projeto ${project.name}`}
              style={{ width: '100%', height: '100%', border: 0 }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : showDirectVideo ? (
            <video
              src={resolvedVideo}
              poster={resolvedCover || undefined}
              controls
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#050408' }}
            />
          ) : primaryImage ? (
            <img
              src={primaryImage}
              alt={project.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                if (project?.link && e.target.src !== thumbnailService.getFallbackScreenshot(project.link)) {
                  e.target.src = thumbnailService.getFallbackScreenshot(project.link);
                }
              }}
            />
          ) : (
            <div style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
              color: 'var(--text-muted)',
              textAlign: 'center',
              padding: '2rem'
            }}>
              <span style={{ fontSize: '3rem', fontWeight: 800, opacity: 0.3 }}>
                {(project.name || 'TF').split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase()}
              </span>
              <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', fontWeight: 500 }}>Imagem do projeto em breve</p>
            </div>
          )}
        </div>

        {/* Galeria clicável quando houver mais de 1 imagem (ou vídeo + imagens) */}
        {(gallery.length > 1 || (project.videoUrl && gallery.length > 0)) && (
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 'var(--spacing-xs)', color: 'var(--text-secondary)' }}>
              Galeria do Projeto
            </h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {project.videoUrl && (
                <button
                  type="button"
                  onClick={() => setSelectedImageIdx(null)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1.5px solid ${selectedImageIdx === null ? 'var(--accent)' : 'var(--border-color)'}`,
                    background: selectedImageIdx === null ? 'var(--accent-light)' : 'var(--bg-tertiary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  ▶ Vídeo
                </button>
              )}
              {gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  style={{
                    padding: 0,
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    width: '96px',
                    height: '64px',
                    border: `2px solid ${selectedImageIdx === idx ? 'var(--accent)' : 'var(--border-color)'}`,
                    cursor: 'pointer',
                    background: 'var(--bg-tertiary)'
                  }}
                >
                  <img src={imgUrl} alt={`${project.name} - imagem ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Ficha técnica */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 'var(--spacing-sm)',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--spacing-md)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Folder size={18} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Categoria</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{project.category || project.projectType}</div>
            </div>
          </div>

          {project.year && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Ano</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{project.year}</div>
              </div>
            </div>
          )}

          {project.status && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Status</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{project.status}</div>
              </div>
            </div>
          )}

          {showClient && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={18} style={{ color: 'var(--silver)', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Identificação</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{project.client}</div>
              </div>
            </div>
          )}

          {(project.address || project.location) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Localização</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{project.address || project.location}</div>
              </div>
            </div>
          )}
        </div>

        {/* Descrição */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--spacing-xs)' }}>Sobre o Projeto</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.65' }}>{project.description}</p>
        </div>

        {/* Materiais desenvolvidos */}
        {materialsList.length > 0 && (
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--spacing-xs)' }}>Materiais Desenvolvidos</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {materialsList.map((mat, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    background: 'var(--accent-light)',
                    border: '1px solid rgba(244, 114, 182, 0.25)',
                    color: 'var(--accent)',
                    padding: '4px 10px',
                    borderRadius: '999px'
                  }}
                >
                  {mat}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tecnologias */}
        {techList.length > 0 && (
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--spacing-xs)' }}>Tecnologias Utilizadas</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {techList.map((tech, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Ações: WhatsApp + Visitar projeto */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap', marginTop: 'var(--spacing-sm)' }}>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{
              gap: '7px',
              background: '#25d366',
              color: '#06210f',
              fontWeight: 800,
              textDecoration: 'none'
            }}
          >
            <MessageCircle size={17} />
            <span>Conversar sobre esse design</span>
          </a>

          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ gap: '6px', textDecoration: 'none' }}
            >
              <span>Visitar Projeto</span>
              <ExternalLink size={16} />
            </a>
          )}
        </div>
      </div>
    </Modal>
  );
}
