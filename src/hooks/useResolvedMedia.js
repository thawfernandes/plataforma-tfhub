import { useEffect, useState } from 'react';
import { isIdbRef, resolveMediaUrl } from '../services/mediaStore';

/**
 * Hook que resolve URLs comuns ou referências locais `idb://...` para uso em <img> e <video>.
 */
export function useResolvedMedia(src) {
  const [resolved, setResolved] = useState(() => (isIdbRef(src) ? '' : (src || '')));

  useEffect(() => {
    let active = true;

    if (!src) {
      setResolved('');
      return () => { active = false; };
    }

    if (!isIdbRef(src)) {
      setResolved(src);
      return () => { active = false; };
    }

    resolveMediaUrl(src).then(url => {
      if (active) setResolved(url);
    });

    return () => { active = false; };
  }, [src]);

  return resolved;
}

/**
 * Hook para resolver uma lista de imagens (galeria) contendo URLs e/ou referências `idb://...`.
 */
export function useResolvedMediaList(list) {
  const key = Array.isArray(list) ? list.join('|') : '';
  const [resolvedList, setResolvedList] = useState(() =>
    Array.isArray(list) ? list.filter(Boolean).map(item => (isIdbRef(item) ? '' : item)) : []
  );

  useEffect(() => {
    let active = true;
    const clean = Array.isArray(list) ? list.filter(Boolean) : [];

    if (clean.length === 0) {
      setResolvedList([]);
      return () => { active = false; };
    }

    Promise.all(clean.map(item => resolveMediaUrl(item))).then(results => {
      if (active) setResolvedList(results.filter(Boolean));
    });

    return () => { active = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return resolvedList;
}
