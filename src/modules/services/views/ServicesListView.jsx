import React, { useState, useEffect } from 'react';
import { mockDb } from '../../../services/mockDb';
import { MessageCircle, Check, ArrowRight } from 'lucide-react';
import { buildServiceWhatsAppUrl, buildWhatsAppUrl } from '../../../utils/whatsappHelper';

export default function ServicesListView() {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [notes, setNotes] = useState('');
  const [budget, setBudget] = useState('');

  useEffect(() => {
    setServices(mockDb.get('services') || []);
  }, []);

  const handleRequestQuote = (e) => {
    e.preventDefault();
    if (!selectedService) return;

    const parts = [
      `Olá! Estava na página de serviços da TF HUB e tenho interesse em "${selectedService.name}".`
    ];
    if (budget.trim()) parts.push(`Orçamento estimado: ${budget.trim()}`);
    if (notes.trim()) parts.push(`Detalhes do projeto: ${notes.trim()}`);
    parts.push('Poderiam me passar mais informações?');

    window.open(buildWhatsAppUrl(parts.join('\n\n')), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-lg)', paddingBottom: 'var(--spacing-xl)' }}>
      <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-xl)' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Nossos Serviços</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Desenvolvimento de soluções sob medida com alta excelência técnica e criativa.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 'var(--spacing-xl)' }}>
        {/* Services List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
          {services.map(service => (
            <div key={service.id} className="card" style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--spacing-md)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              backgroundColor: 'var(--bg-secondary)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
                <img
                  src={service.images[0]}
                  alt={service.name}
                  style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                />
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>{service.name}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', margin: '4px 0 0' }}>
                    {service.description}
                  </p>
                </div>
              </div>

              {service.included && (
                <div style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  <strong style={{ color: 'var(--accent)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.5rem' }}>O que está incluso:</strong>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {service.included.map((item, idx) => (
                      <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem', color: 'var(--text-secondary)' }}>
                        <Check size={14} style={{ color: 'var(--accent)', marginTop: '2px', flexShrink: 0 }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {service.tiers && (
                <div style={{ fontSize: '0.8rem', background: 'var(--bg-tertiary)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <strong style={{ color: 'var(--accent)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.35rem' }}>Planos Disponíveis:</strong>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {service.tiers.map((tier, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                        <span>{tier.name}</span>
                        <strong style={{ color: 'var(--text-primary)' }}>{tier.price}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {service.note && (
                <p style={{ fontSize: '0.75rem', fontStyle: 'italic', color: 'var(--text-muted)', margin: 0 }}>
                  * {service.note}
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Investimento:</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--accent)' }}>{service.priceText}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedService(service)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    Detalhar <ArrowRight size={14} />
                  </button>
                  <a
                    href={buildServiceWhatsAppUrl(service.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      background: '#25d366',
                      color: '#06210f',
                      fontWeight: 800,
                      textDecoration: 'none'
                    }}
                  >
                    <MessageCircle size={15} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* WhatsApp Quote Builder */}
        <div className="card" style={{ alignSelf: 'start', position: 'sticky', top: '130px' }}>
          <h3>Solicitar Orçamento no WhatsApp</h3>
          <hr style={{ border: '0', borderTop: '1px solid var(--border-color)', margin: 'var(--spacing-md) 0' }} />

          {selectedService ? (
            <form onSubmit={handleRequestQuote} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>Serviço Selecionado</label>
                <input type="text" readOnly value={selectedService.name} style={{ width: '100%', padding: 'var(--spacing-sm)', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>Orçamento Estimado (opcional)</label>
                <input type="text" placeholder="Ex: R$ 1.000" value={budget} onChange={(e) => setBudget(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px' }}>Descrição do Projeto (opcional)</label>
                <textarea rows="4" placeholder="Conte um pouco sobre sua ideia..." value={notes} onChange={(e) => setNotes(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}></textarea>
              </div>
              <button
                type="submit"
                className="btn"
                style={{
                  background: '#25d366',
                  color: '#06210f',
                  fontWeight: 800,
                  gap: '8px'
                }}
              >
                <MessageCircle size={18} />
                <span>Abrir conversa no WhatsApp</span>
              </button>
            </form>
          ) : (
            <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <MessageCircle size={46} style={{ color: '#25d366' }} />
              <p>Selecione um serviço ao lado para montar sua mensagem ou inicie uma conversa direta agora mesmo.</p>
              <a
                href={buildWhatsAppUrl('Olá! Gostaria de conversar sobre os serviços da TF HUB.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{
                  background: '#25d366',
                  color: '#06210f',
                  fontWeight: 800,
                  gap: '6px',
                  textDecoration: 'none'
                }}
              >
                <MessageCircle size={17} />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
