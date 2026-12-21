import React, { useState, useEffect, useMemo } from 'react';
import { mockDb } from '../../../services/mockDb';
import { PortfolioCard } from '../../../components/index';
import PortfolioProjectModal from '../../../components/PortfolioProjectModal/PortfolioProjectModal';
import TeamSection from '../../institutional/sections/TeamSection';

export default function PortfolioListView() {
  const [projects, setProjects] = useState([]);
  const [team, setTeam] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  useEffect(() => {
    setProjects(mockDb.get('portfolio') || []);
    setTeam(mockDb.get('team') || []);
  }, []);

  // Show only published projects sorted by order ascending
  const publishedProjects = useMemo(() => {
    return [...projects]
      .filter(p => p.published !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [projects]);

  const categories = useMemo(() => {
    return Array.from(
      new Set(publishedProjects.map(p => (p.category || '').trim()).filter(Boolean))
    );
  }, [publishedProjects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'Todos') return publishedProjects;
    return publishedProjects.filter(p => (p.category || '').trim() === selectedCategory);
  }, [publishedProjects, selectedCategory]);

  return (
    <>
      <div className="container" style={{ paddingTop: 'var(--spacing-lg)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-lg)' }}>
          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Nosso <span style={{ background: 'linear-gradient(135deg, var(--accent) 0%, var(--primary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Portfólio</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: 'var(--spacing-xs) auto 0', fontSize: '1.05rem' }}>
            Conheça os projetos, sistemas e soluções sob demanda desenvolvidos pela nossa equipe.
          </p>
        </div>

        {/* Dynamic category tabs */}
        {categories.length > 0 && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.5rem',
            marginBottom: 'var(--spacing-xl)'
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
                    padding: '0.45rem 1.05rem',
                    fontSize: '0.84rem',
                    fontWeight: 700
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 'var(--spacing-lg)'
        }}>
          {filteredProjects.map(project => (
            <PortfolioCard
              key={project.id}
              project={project}
              onLearnMore={setActiveProject}
            />
          ))}
        </div>
      </div>

      <PortfolioProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />

      <div style={{ borderTop: '1px solid var(--border-color)', marginTop: 'var(--spacing-xl)' }}>
        <TeamSection team={team} />
      </div>
    </>
  );
}
