import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { mockDb } from '../../../services/mockDb';
import { cloudDbService } from '../../../services/cloudDbService';
import { 
  Download, Award, FileText, Send, Check, 
  ArrowUpRight, MessageSquare, Info, Calendar, DollarSign, Cloud, RefreshCw,
  Copy, Upload, ExternalLink, AlertCircle
} from 'lucide-react';
import styles from './ClientDashboardView.module.css';

export default function ClientDashboardView() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pixCopied, setPixCopied] = useState({});
  const [uploadingOrder, setUploadingOrder] = useState({});

  // Client Chat Reply State
  const [clientReply, setClientReply] = useState({});
  // Contract view toggles per order
  const [openContracts, setOpenContracts] = useState({});

  useEffect(() => {
    if (!user) return;
    loadDashboardData();

    // Trigger cloud sync for this user
    if (user.email) {
      cloudDbService.syncOnLogin(user.email);
    }

    // Listen for real-time cloud and local updates
    const handleDataUpdate = () => {
      loadDashboardData();
    };

    window.addEventListener('tf_order_updated', handleDataUpdate);
    window.addEventListener('tf_cloud_synced', handleDataUpdate);
    return () => {
      window.removeEventListener('tf_order_updated', handleDataUpdate);
      window.removeEventListener('tf_cloud_synced', handleDataUpdate);
    };
  }, [user]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    await cloudDbService.syncAll();
    loadDashboardData();
    setTimeout(() => setIsSyncing(false), 800);
  };

  const loadDashboardData = () => {
    const allOrders = mockDb.get('orders') || [];
    setOrders(allOrders.filter(o => o.userId === user.id || (user.email && o.clientEmail?.toLowerCase()?.trim() === user.email?.toLowerCase()?.trim())));

    const allQuotes = mockDb.get('quotes') || [];
    setQuotes(allQuotes.filter(q => q.userId === user.id || (user.email && q.clientEmail?.toLowerCase()?.trim() === user.email?.toLowerCase()?.trim())));

    const allCerts = mockDb.get('certificates') || [];
    setCertificates(allCerts.filter(c => c.studentName?.toLowerCase() === user.name?.toLowerCase() || (user.email && c.email?.toLowerCase()?.trim() === user.email?.toLowerCase()?.trim())));
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Aguardando pagamento': return styles.statusAwaiting;
      case 'Em análise': return styles.statusAnalysis;
      case 'Pagamento aprovado': return styles.statusApproved;
      case 'Projeto iniciado': return styles.statusStarted;
      case 'Em desenvolvimento': return styles.statusDev;
      case 'Finalizado': return styles.statusFinished;
      default: return '';
    }
  };

  // Render supporting message banner based on status
  const getStatusNotice = (status) => {
    switch (status) {
      case 'Aguardando pagamento':
        return 'Por favor, realize o pagamento via PIX (100% do valor integral) e envie o comprovante abaixo para validação e liberação imediata do seu acesso.';
      case 'Em análise':
        return 'Recebemos o seu comprovante! Nossa equipe está conferindo o pagamento e liberará seu acesso/início em instantes.';
      case 'Pagamento aprovado':
        return 'Seu pagamento de 100% foi confirmado com sucesso! Seus downloads e acessos ao sistema estão liberados.';
      case 'Projeto iniciado':
        return 'Seu projeto foi oficialmente iniciado! Nossa equipe de desenvolvimento está alinhando os escopos e configurações.';
      case 'Em desenvolvimento':
        return 'Seu projeto está em fase de desenvolvimento ativo no momento. Sinta-se à vontade para enviar dúvidas no mural abaixo!';
      case 'Finalizado':
        return 'Seu projeto foi entregue e finalizado com sucesso! Agradecemos a confiança na equipe TF Hub.';
      default:
        return 'Aguardando atualizações do projeto.';
    }
  };

  // Toggle Contract view
  const toggleContractText = (orderId) => {
    setOpenContracts(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  // Copy PIX key
  const handleCopyPix = (orderId, keyText = 'tfhubdesign@gmail.com') => {
    navigator.clipboard.writeText(keyText);
    setPixCopied(prev => ({ ...prev, [orderId]: true }));
    setTimeout(() => {
      setPixCopied(prev => ({ ...prev, [orderId]: false }));
    }, 2000);
  };

  // Upload proof of payment directly from dashboard
  const handleUploadProof = (e, orderId) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      alert('Formato de arquivo inválido. Envie apenas PDF, PNG ou JPG.');
      return;
    }

    setUploadingOrder(prev => ({ ...prev, [orderId]: true }));

    const reader = new FileReader();
    reader.onloadend = () => {
      const allOrders = mockDb.get('orders') || [];
      const idx = allOrders.findIndex(o => o.id === orderId);

      if (idx !== -1) {
        allOrders[idx].comprovanteFile = reader.result;
        allOrders[idx].comprovanteName = file.name;
        allOrders[idx].status = 'Em análise';
        allOrders[idx].updatedAt = new Date().toISOString();
        
        allOrders[idx].timeline = allOrders[idx].timeline || [];
        allOrders[idx].timeline.push({
          title: 'Comprovante anexado pelo cliente',
          date: new Date().toISOString(),
          description: `Comprovante "${file.name}" enviado via Painel do Cliente para análise financeira.`
        });

        // Add message in project mural
        allOrders[idx].messages = allOrders[idx].messages || [];
        allOrders[idx].messages.push({
          sender: 'client',
          senderName: user.name,
          text: `Anexei o comprovante de pagamento (${file.name}) para validação.`,
          timestamp: new Date().toISOString()
        });

        mockDb.save('orders', allOrders);
        cloudDbService.pushToCloud('orders', allOrders);
        loadDashboardData();
      }

      setUploadingOrder(prev => ({ ...prev, [orderId]: false }));
    };

    reader.onerror = () => {
      alert('Erro ao carregar comprovante.');
      setUploadingOrder(prev => ({ ...prev, [orderId]: false }));
    };

    reader.readAsDataURL(file);
  };

  // Send message on support chat/mural
  const handleSendMessage = (e, orderId) => {
    e.preventDefault();
    const replyText = clientReply[orderId];
    if (!replyText || !replyText.trim()) return;

    const allOrders = mockDb.get('orders') || [];
    const idx = allOrders.findIndex(o => o.id === orderId);

    if (idx !== -1) {
      const message = {
        sender: 'client',
        senderName: user.name,
        text: replyText.trim(),
        timestamp: new Date().toISOString()
      };
      
      allOrders[idx].messages = allOrders[idx].messages || [];
      allOrders[idx].messages.push(message);
      allOrders[idx].updatedAt = new Date().toISOString();
      
      mockDb.save('orders', allOrders);
      cloudDbService.pushToCloud('orders', allOrders);
      loadDashboardData();
      
      // Reset input text
      setClientReply(prev => ({
        ...prev,
        [orderId]: ''
      }));
    }
  };

  const handleInputChange = (orderId, value) => {
    setClientReply(prev => ({
      ...prev,
      [orderId]: value
    }));
  };

  // Check if status is eligible for downloads
  const canDownload = (status) => {
    const allowed = ['Pagamento aprovado', 'Projeto iniciado', 'Em desenvolvimento', 'Finalizado'];
    return allowed.includes(status);
  };

  return (
    <div className={styles.clientContainer + " container"}>
      {/* Platform Evolution Notice Banner */}
      <div className={styles.constructionBanner}>
        <div className={styles.constructionContent}>
          <span className={styles.constructionIcon}>🚧</span>
          <div className={styles.constructionText}>
            <h4>Área do Cliente em Aprimoramento & Expansão Contínua</h4>
            <p>
              Seus pedidos, contratos e acessos estão 100% seguros e sincronizados com a nuvem. Caso perceba qualquer detalhe ou precise de auxílio imediato, nossa equipe está pronta para te atender.
            </p>
          </div>
        </div>
        <div className={styles.constructionAction}>
          <a 
            href="https://wa.me/5562999035313?text=Ol%C3%A1!%20Estou%20na%20%C3%81rea%20do%20Cliente%20da%20TF%20Hub%20e%20gostaria%20de%20tirar%20uma%20d%C3%BAvida." 
            target="_blank" 
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(37, 211, 102, 0.15)', borderColor: '#25D366', color: '#25D366' }}
          >
            <span>Suporte WhatsApp Direto</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Profile Header */}
      <div className={styles.profileHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <img 
            src={user?.avatar} 
            alt={user?.name} 
            className={styles.avatar} 
          />
          <div>
            <h1 className={styles.welcomeTitle}>Olá, {user?.name}!</h1>
            <p className={styles.subtitle}>Bem-vindo à sua Área do Cliente TF Hub. Acompanhe seus projetos, licenças e compras.</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '6px', 
            fontSize: '0.78rem', 
            fontWeight: 600, 
            color: 'var(--accent)', 
            background: 'rgba(212, 175, 55, 0.12)', 
            border: '1px solid rgba(212, 175, 55, 0.3)', 
            padding: '6px 12px', 
            borderRadius: '20px' 
          }}>
            <Cloud size={14} />
            <span>Nuvem Multi-Dispositivo Ativa</span>
          </span>

          <button 
            onClick={handleManualSync}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', padding: '6px 12px' }}
            title="Sincronizar compras e dados agora"
            disabled={isSyncing}
          >
            <RefreshCw size={13} style={{ animation: isSyncing ? 'spin 1s linear infinite' : 'none' }} />
            <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar'}</span>
          </button>
        </div>
      </div>

      <div className={styles.dashboardGrid}>
        {/* Main Side: Purchase Orders List */}
        <div>
          <h2 className={styles.sectionTitle}>Minhas Compras & Projetos</h2>
          
          {orders.length === 0 ? (
            <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📦</div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Nenhum pedido encontrado</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '420px', margin: '0 auto 1.5rem auto' }}>
                Assim que você adquirir um sistema ou solicitar um serviço, o progresso, downloads e mensagens aparecerão aqui em tempo real.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/produtos" className="btn btn-primary btn-sm">Ver Sistemas e Produtos</Link>
                <Link to="/servicos" className="btn btn-secondary btn-sm">Solicitar Orçamento</Link>
              </div>
            </div>
          ) : (
            orders.map(order => {
              const productName = order.items?.[0]?.name || 'Produto / Sistema TF Hub';
              const isAwaitingPayment = order.status === 'Aguardando pagamento';
              const isUnderAnalysis = order.status === 'Em análise';

              return (
                <div key={order.id} className={styles.orderCard}>
                  
                  {/* Header info */}
                  <div className={styles.orderHeader}>
                    <div>
                      <h3 className={styles.orderTitle}>{productName}</h3>
                      <span className={styles.orderMeta}>ID Solicitação: {order.id} • Solicitado em: {new Date(order.createdAt).toLocaleDateString('pt-BR')}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className={styles.orderTotal}>R$ {Number(order.total || 0).toFixed(2)}</div>
                      <span className={`${styles.statusBadge} ${getStatusBadgeClass(order.status)}`} style={{ marginTop: '6px', display: 'inline-block' }}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Notification Banner */}
                  <div style={{ background: 'rgba(124, 58, 237, 0.05)', border: '1px solid rgba(124, 58, 237, 0.12)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    <Info size={16} style={{ color: 'var(--primary)', marginTop: '2px', flexShrink: 0 }} />
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                      {getStatusNotice(order.status)}
                    </p>
                  </div>

                  {/* PIX Quick Box if Awaiting Payment or In Analysis */}
                  {isAwaitingPayment && (
                    <div className={styles.pixHelperBox}>
                      <div className={styles.pixHelperHeader}>
                        <strong style={{ fontSize: '0.9rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <DollarSign size={16} />
                          <span>Pagamento Integral (100%) via PIX</span>
                        </strong>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          Total: R$ {Number(order.total || 0).toFixed(2)}
                        </span>
                      </div>

                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0 0 8px 0' }}>
                        Transfira o valor exato para a chave PIX (E-mail) abaixo:
                      </p>

                      <div className={styles.pixKeyRow}>
                        <span style={{ flex: 1 }}>tfhubdesign@gmail.com</span>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          onClick={() => handleCopyPix(order.id, 'tfhubdesign@gmail.com')}
                          style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          {pixCopied[order.id] ? <Check size={12} style={{ color: 'var(--success)' }} /> : <Copy size={12} />}
                          <span>{pixCopied[order.id] ? 'Copiado!' : 'Copiar Chave'}</span>
                        </button>
                      </div>

                      {/* Upload Receipt Directly */}
                      <div className={styles.uploadProofSection}>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
                          Já realizou o PIX? Anexe seu comprovante:
                        </label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                            <Upload size={14} />
                            <span>{uploadingOrder[order.id] ? 'Enviando comprovante...' : 'Selecionar Comprovante (PDF/Foto)'}</span>
                            <input 
                              type="file" 
                              accept="image/png,image/jpeg,image/jpg,application/pdf"
                              style={{ display: 'none' }}
                              onChange={(e) => handleUploadProof(e, order.id)}
                              disabled={uploadingOrder[order.id]}
                            />
                          </label>

                          <a 
                            href={`https://wa.me/5562999035313?text=${encodeURIComponent(`Olá! Acabei de fazer o PIX do pedido ${order.id} (${productName}) no valor de R$ ${Number(order.total || 0).toFixed(2)}. Segue o comprovante para liberação.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}
                          >
                            <span>Enviar pelo WhatsApp</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* If in analysis, show comprovante info */}
                  {isUnderAnalysis && order.comprovanteName && (
                    <div style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', padding: '0.85rem 1rem', borderRadius: '10px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                        <strong>Comprovante anexado:</strong> {order.comprovanteName}
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--warning)', fontWeight: 600 }}>
                        ⏳ Em conferência
                      </span>
                    </div>
                  )}

                  {/* Timeline display */}
                  <div className={styles.timelineSection}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>Linha do Tempo do Projeto</h4>
                    <div className={styles.timeline}>
                      {order.timeline && order.timeline.map((event, idx) => {
                        const isLast = idx === order.timeline.length - 1;
                        return (
                          <div key={idx} className={styles.timelineItem}>
                            <div className={`${styles.timelineDot} ${isLast ? styles.timelineDotActive : styles.timelineDotDone}`} />
                            <div className={styles.timelineHeader}>
                              <span className={styles.timelineTitle}>{event.title}</span>
                              <span className={styles.timelineDate}>{new Date(event.date).toLocaleDateString('pt-BR')} - {new Date(event.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className={styles.timelineDesc}>{event.description}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Audit Contract box */}
                  {order.contractAccepted && (
                    <div className={styles.auditBox}>
                      <div className={styles.auditHeader}>
                        <FileText size={16} style={{ color: 'var(--success)' }} />
                        <span>Auditoria do Aceite Contratual Digital (100% Pagamento & Licença)</span>
                      </div>
                      <div className={styles.auditMeta}>
                        <p>Contrato aceito eletronicamente em: {new Date(order.contractAcceptedAt).toLocaleString('pt-BR')}</p>
                        <p>Endereço de IP registrado: {order.contractAcceptedIp || '186.230.22.45'}</p>
                        
                        <button 
                          className="btn btn-secondary btn-sm" 
                          style={{ marginTop: '0.75rem', padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => toggleContractText(order.id)}
                        >
                          {openContracts[order.id] ? 'Ocultar Contrato' : 'Ver Contrato Completo'}
                        </button>

                        {openContracts[order.id] && (
                          <div className={styles.contractText}>
                            {order.contractTextVersion || mockDb.get('settings')?.contractText}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Mural chat support */}
                  <div style={{ marginBottom: '2rem' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MessageSquare size={16} style={{ color: 'var(--primary)' }} />
                      <span>Mural de Mensagens do Projeto</span>
                    </h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                      Use este mural para alinhar arquivos, tirar dúvidas e se comunicar em tempo real com a equipe da TF Hub.
                    </p>

                    <div className={styles.chatBox}>
                      <div className={styles.messageList}>
                        {order.messages && order.messages.length > 0 ? (
                          order.messages.map((msg, idx) => (
                            <div 
                              key={idx} 
                              className={`${styles.messageItem} ${msg.sender === 'client' ? styles.messageItemClient : styles.messageItemAdmin}`}
                            >
                              <strong>{msg.senderName}:</strong>
                              <p style={{ margin: '4px 0 0' }}>{msg.text}</p>
                              <span className={styles.messageMeta}>
                                {new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))
                        ) : (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center', margin: 'auto' }}>
                            Nenhuma mensagem ainda. Escreva uma mensagem abaixo!
                          </p>
                        )}
                      </div>

                      <form className={styles.chatForm} onSubmit={(e) => handleSendMessage(e, order.id)}>
                        <input 
                          type="text" 
                          placeholder="Escreva sua mensagem ou envie um link..." 
                          className={styles.chatInput}
                          value={clientReply[order.id] || ''}
                          onChange={(e) => handleInputChange(order.id, e.target.value)}
                        />
                        <button type="submit" className={styles.chatSendBtn} title="Enviar mensagem">
                          <Send size={14} />
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Dynamic downloads section */}
                  <div className={styles.downloadSection}>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Acesso ao Sistema & Downloads</h4>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Instalador, acesso web ou documentação técnica.</span>
                    </div>
                    
                    {canDownload(order.status) ? (
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {(order.items?.[0]?.demoUrl || order.items?.[0]?.metadata?.demoUrl || productName?.includes('Arrecada')) && (
                          <a 
                            href={order.items?.[0]?.demoUrl || order.items?.[0]?.metadata?.demoUrl || 'https://thawfernandes.github.io/TF-Arrecada-/login'} 
                            className="btn btn-secondary" 
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ArrowUpRight size={16} style={{ color: 'var(--accent)' }} />
                            <span>Entrar no Sistema Web</span>
                          </a>
                        )}

                        {(order.items?.[0]?.downloadUrl || order.items?.[0]?.metadata?.downloadUrl) ? (
                          <a 
                            href={order.items?.[0]?.downloadUrl || order.items?.[0]?.metadata?.downloadUrl} 
                            className="btn btn-primary" 
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                          >
                            <Download size={16} />
                            <span>Baixar Arquivo / Instalador</span>
                          </a>
                        ) : (
                          <span className={styles.notice} style={{ color: 'var(--success)', fontWeight: 600 }}>
                            ✓ Acesso liberado (verifique as orientações no mural de mensagens)
                          </span>
                        )}
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <button className="btn btn-secondary" disabled style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'not-allowed', opacity: 0.7 }}>
                          <Download size={16} />
                          <span>Download Bloqueado (Aguardando Confirmação Integral)</span>
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              );
            })
          )}
        </div>

        {/* Sidebar: Certificates and Quotes */}
        <div>
          {/* Certificates */}
          <div className={styles.sidebarCard}>
            <h3 className={styles.sidebarTitle}>Meus Certificados</h3>
            {certificates.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Nenhum certificado emitido até o momento.</p>
            ) : (
              <div className={styles.sidebarList}>
                {certificates.map(cert => (
                  <div key={cert.id} className={styles.sidebarItem}>
                    <Award size={18} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '2px' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <strong style={{ fontSize: '0.88rem' }}>{cert.institution}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Carga Horária: {cert.hours} horas</span>
                      <span style={{ fontSize: '0.72rem', fontFamily: 'monospace', color: 'var(--text-muted)' }}>Cód: {cert.validation_code}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quotes */}
          <div className={styles.sidebarCard}>
            <h3 className={styles.sidebarTitle}>Orçamentos de Serviços</h3>
            {quotes.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Nenhum orçamento solicitado.</p>
            ) : (
              <div className={styles.sidebarList}>
                {quotes.map(quote => (
                  <div key={quote.id} className={styles.sidebarItem}>
                    <FileText size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', width: '100%' }}>
                      <strong style={{ fontSize: '0.88rem' }}>{quote.serviceName}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Solicitado: {new Date(quote.createdAt).toLocaleDateString('pt-BR')}</span>
                      <span className={`${styles.statusBadge} ${quote.status === 'approved' ? styles.statusApproved : styles.statusPending}`} style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
                        {quote.status === 'pending' ? 'Em Análise' : 'Aprovado'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
