import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const TOPIC_ICONS = {
  '401(k)': '🏦',
  '403(b)': '🏫',
  'Traditional IRA': '📋',
  'Roth IRA': '🌱',
  'SEP IRA': '💼',
  'SIMPLE IRA': '🏢',
  'Pension': '🎯',
  'Social Security': '🛡️',
  'Medicare': '🏥',
  'RMD': '📅',
  'Target-Date Funds': '🎯',
  'Catch-Up Contributions': '⚡',
  'Expense Ratios': '📊',
};

const styles = {
  page: {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    maxWidth: 900,
    margin: '0 auto',
    padding: '32px 24px',
    background: '#f8fafc',
    minHeight: '100vh',
  },
  header: {
    marginBottom: 36,
    borderBottom: '2px solid #e2e8f0',
    paddingBottom: 20,
  },
  title: {
    fontSize: '2rem',
    fontWeight: 800,
    color: '#1e3a5f',
    margin: '0 0 8px 0',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '1rem',
    margin: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: 16,
  },
  card: {
    display: 'block',
    textDecoration: 'none',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: '20px 22px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    transition: 'box-shadow 0.15s, transform 0.15s',
    cursor: 'pointer',
  },
  cardHover: {
    boxShadow: '0 4px 16px rgba(59,130,246,0.15)',
    transform: 'translateY(-2px)',
  },
  cardIcon: {
    fontSize: '1.8rem',
    marginBottom: 10,
    display: 'block',
  },
  cardTopic: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#1e3a5f',
    marginBottom: 4,
  },
  cardArrow: {
    fontSize: '0.82rem',
    color: '#3b82f6',
    fontWeight: 600,
  },
  loading: {
    textAlign: 'center',
    padding: 60,
    color: '#64748b',
    fontSize: '1.1rem',
  },
  error: {
    textAlign: 'center',
    padding: 60,
    color: '#dc2626',
    fontSize: '1rem',
  },
};

export default function HomePage() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    fetch('/api/topics')
      .then(r => { if (!r.ok) throw new Error('Failed to load topics'); return r.json(); })
      .then(data => { setTopics(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return <div style={styles.loading}>Loading topics…</div>;
  if (error)   return <div style={styles.error}>Failed to load topics. Please check the API.</div>;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>Retirement Notes</h1>
        <p style={styles.subtitle}>{topics.length} topics · Click a topic to explore notes and examples</p>
      </div>
      <div style={styles.grid}>
        {topics.map(topic => (
          <Link
            key={topic}
            to={`/topics/${encodeURIComponent(topic)}`}
            style={{ ...styles.card, ...(hovered === topic ? styles.cardHover : {}) }}
            onMouseEnter={() => setHovered(topic)}
            onMouseLeave={() => setHovered(null)}
          >
            <span style={styles.cardIcon}>{TOPIC_ICONS[topic] || '📝'}</span>
            <div style={styles.cardTopic}>{topic}</div>
            <div style={styles.cardArrow}>View notes →</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
