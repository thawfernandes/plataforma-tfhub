import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PortfolioCard } from '../../../components/index';
import PortfolioProjectModal from '../../../components/PortfolioProjectModal/PortfolioProjectModal';
import styles from './SectionShared.module.css';

export default function PortfolioSection({ projects }) {
  const [activeProject, setActiveProject] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  // Show only published & featured projects ordered ascending
  const visibleProjects = useMemo(() => {
    return [...(projects || [])]
      .filter(p => p.published !== false && p.featured !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [projects]);

  // Build category tabs dynamically from projects that actually exist
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(visibleProjects.map(p => (p.category || '').trim()).filter(Boolean))
    );
    return unique;
  }, [visibleProjects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todos') return visibleProjects;
    return visibleProjects.filter(p => (p.category || '').trim() === selectedCategory);
  }, [visibleProjects, selectedCategory]);

  return (
    <section className={styles.section} id="portfolio">
      <div className="container">
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionEyebrow}>Portfólio</p>
            <h2 className={styles.sectionTitle}>Projetos que entregamos</h2>
            <p className={styles.sectionSubtitle}>
              Cases reais desenvolvidos com tecnologia moderna e comprometimento total.
            </p>
          </div>
          <Link to="/portfolio" className={styles.seeAll}>
            Ver todos <ArrowRight size={16} />
          </Link>
        </div>

        {/* Dynamic category filters — shown only when categories exist */}
        {categories.length > 0 && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '2rem'
          }}>
            {['Todos', ...categories].map(cat => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                  style={{
                    borderRadius: '999px',
                    padding: '0.45rem 1rem',
                    fontSize: '0.82rem',
                    fontWeight: 700
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {filtered.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            color: 'var(--text-muted)',
            background: 'var(--bg-secondary)',
            borderRadius: 14,
            border: '1px dashed var(--border-color)'
          }}>
            <p>Em breve, nossos projetos serão exibidos aqui.</p>
          </div>
        ) : (
          <div className={styles.grid3}>
            {filtered.map(project => (
              <PortfolioCard
                key={project.id}
                project={project}
                onLearnMore={setActiveProject}
              />
            ))}
          </div>
        )}
      </div>

      <PortfolioProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
