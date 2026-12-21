import React from 'react';
import { Clock, Calendar, Sparkles, ShieldAlert, CheckCircle2, Lightbulb } from 'lucide-react';
import Modal from '../Modal/Modal';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';
import styles from './ArticleReaderModal.module.css';

export default function ArticleReaderModal({ article, onClose }) {
  const resolvedCover = useResolvedMedia(article?.images?.[0]);
  if (!article) return null;

  const meta = article.metadata || {};
  const sections = meta.sections || [];
  const goodPoints = meta.goodPoints || [];
  const badPoints = meta.badPoints || [];
  const tips = meta.tips || [];

  return (
    <Modal open={!!article} onClose={onClose} title={article.title} size="lg">
      <article className={styles.article}>
        {resolvedCover && (
          <div className={styles.coverWrapper}>
            <img src={resolvedCover} alt={article.title} className={styles.coverImage} />
          </div>
        )}

        <div className={styles.metaRow}>
          {meta.category && <span className={styles.categoryBadge}>{meta.category}</span>}
          {meta.readingTime && (
            <span className={styles.metaItem}>
              <Clock size={14} />
              {meta.readingTime} de leitura
            </span>
          )}
          {meta.publishedAt && (
            <span className={styles.metaItem}>
              <Calendar size={14} />
              {meta.publishedAt}
            </span>
          )}
        </div>

        {meta.lead && <p className={styles.lead}>{meta.lead}</p>}

        {sections.length > 0 ? (
          <div className={styles.sections}>
            {sections.map((section, idx) => (
              <section key={idx} className={styles.section}>
                {section.heading && <h3 className={styles.heading}>{section.heading}</h3>}
                {section.paragraphs?.map((paragraph, pIdx) => (
                  <p key={pIdx} className={styles.paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
          </div>
        ) : (
          <p className={styles.paragraph} style={{ whiteSpace: 'pre-line' }}>{article.body}</p>
        )}

        {(goodPoints.length > 0 || badPoints.length > 0) && (
          <div className={styles.dualityGrid}>
            {goodPoints.length > 0 && (
              <div className={`${styles.dualityCard} ${styles.goodCard}`}>
                <div className={styles.dualityHeader}>
                  <Sparkles size={18} />
                  <h4>{meta.goodTitle || 'O lado do bem'}</h4>
                </div>
                <ul className={styles.dualityList}>
                  {goodPoints.map((point, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={15} className={styles.goodIcon} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {badPoints.length > 0 && (
              <div className={`${styles.dualityCard} ${styles.badCard}`}>
                <div className={styles.dualityHeader}>
                  <ShieldAlert size={18} />
                  <h4>{meta.badTitle || 'O lado do mal (e as polêmicas)'}</h4>
                </div>
                <ul className={styles.dualityList}>
                  {badPoints.map((point, idx) => (
                    <li key={idx}>
                      <ShieldAlert size={15} className={styles.badIcon} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {tips.length > 0 && (
          <div className={styles.tipsBox}>
            <div className={styles.tipsHeader}>
              <Lightbulb size={18} />
              <h4>{meta.tipsTitle || 'Como usar com calma e segurança'}</h4>
            </div>
            <ul className={styles.tipsList}>
              {tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

        {meta.conclusion && (
          <div className={styles.conclusion}>
            <p>{meta.conclusion}</p>
          </div>
        )}
      </article>
    </Modal>
  );
}
