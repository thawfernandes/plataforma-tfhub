import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { ServiceCard, Modal, Textarea, Input, Button } from '../../../components/index';
import { buildWhatsAppUrl, buildServiceWhatsAppUrl } from '../../../utils/whatsappHelper';
import styles from './SectionShared.module.css';

export default function ServicesSection({ services }) {
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: '', message: '' });

  const handleQuote = (service) => {
    setSelected(service);
    setForm({ name: '', message: '' });
  };

  const handleSendWhatsApp = () => {
    const serviceName = selected?.name || 'serviços da TF HUB';
    const parts = [
      `Olá! Estava no site da TF HUB e gostaria de conversar sobre o serviço "${serviceName}".`
    ];
    if (form.name.trim()) parts.push(`Meu nome: ${form.name.trim()}`);
    if (form.message.trim()) parts.push(`Sobre o projeto: ${form.message.trim()}`);
    parts.push('Poderiam me passar mais informações e valores?');

    const url = buildWhatsAppUrl(parts.join('\n\n'));
    window.open(url, '_blank', 'noopener,noreferrer');
    setSelected(null);
  };

  return (
    <section className={styles.section} id="servicos">
      <div className="container">
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionEyebrow}>Serviços</p>
            <h2 className={styles.sectionTitle}>Projetos desenvolvidos para você</h2>
            <p className={styles.sectionSubtitle}>
              Soluções personalizadas com alta tecnologia, segurança e entrega planejada.
            </p>
          </div>
          <Link to="/servicos" className={styles.seeAll}>
            Ver todos <ArrowRight size={16} />
          </Link>
        </div>

        <div className={styles.grid3}>
          {services.map(s => (
            <ServiceCard key={s.id} service={s} onRequestQuote={handleQuote} />
          ))}
        </div>
      </div>

      {/* WhatsApp Quote Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Orçamento: ${selected?.name || ''}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Cancelar</Button>
            <a
              href={buildServiceWhatsAppUrl(selected?.name)}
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
              onClick={(e) => {
                e.preventDefault();
                handleSendWhatsApp();
              }}
            >
              <MessageCircle size={17} />
              <span>Conversar no WhatsApp</span>
            </a>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Todas as solicitações e orçamentos são atendidos diretamente pelo nosso <strong>WhatsApp oficial</strong>. Se preferir, preencha os detalhes abaixo para agilizar a conversa (você poderá editar a mensagem antes de enviar).
          </p>
          <Input
            label="Seu nome (opcional)"
            placeholder="Como devemos te chamar?"
            value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
          />
          <Textarea
            label="Conte um pouco sobre seu projeto (opcional)"
            placeholder="O que você precisa? Quanto maior o detalhe, mais rápido conseguimos te ajudar."
            value={form.message}
            onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
            rows={4}
          />
          <div style={{
            background: 'rgba(37, 211, 102, 0.08)',
            border: '1px solid rgba(37, 211, 102, 0.25)',
            borderRadius: 10,
            padding: '0.875rem',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)'
          }}>
            💡 <strong>Atendimento direto:</strong> Ao clicar em <em>Conversar no WhatsApp</em>, a conversa já abre com o serviço selecionado pronto para você enviar.
          </div>
        </div>
      </Modal>
    </section>
  );
}
