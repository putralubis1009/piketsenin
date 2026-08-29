import React, { useState, useEffect } from 'react';
import { Sparkles, Home, Calendar, FileText, Sliders, Clock, Lock } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  const [navTime, setNavTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNavTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = navTime.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  return (
    <header className="glass-panel" style={{ marginBottom: '1.75rem', padding: '1rem 1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Brand & Realtime Live Clock */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', cursor: 'pointer' }} onClick={() => setActiveTab('home')}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
          }}>
            <Sparkles size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(90deg, #ffffff, #cbd5e1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Piket Hari Senin
              </h1>
              <span className="badge badge-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Clock size={11} /> {timeStr} WIB
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Sistem Manajemen Piket Bersama Setiap Senin
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(0, 0, 0, 0.35)', padding: '0.35rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', flexWrap: 'wrap' }}>
          
          <button
            onClick={() => setActiveTab('home')}
            className="btn"
            style={{
              padding: '0.45rem 0.85rem',
              fontSize: '0.825rem',
              background: activeTab === 'home' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'home' ? '#ffffff' : 'var(--text-secondary)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600
            }}
          >
            <Home size={15} />
            Form Piket Senin (Utama)
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className="btn"
            style={{
              padding: '0.45rem 0.85rem',
              fontSize: '0.825rem',
              background: activeTab === 'schedule' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'schedule' ? '#ffffff' : 'var(--text-secondary)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600
            }}
          >
            <Calendar size={15} />
            Daftar Penugasan Lantai
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className="btn"
            style={{
              padding: '0.45rem 0.85rem',
              fontSize: '0.825rem',
              background: activeTab === 'reports' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'reports' ? '#ffffff' : 'var(--text-secondary)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600
            }}
          >
            <FileText size={15} />
            Laporan & Rekap
          </button>

          <button
            onClick={() => setActiveTab('admin')}
            className="btn"
            style={{
              padding: '0.45rem 0.85rem',
              fontSize: '0.825rem',
              background: activeTab === 'admin' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'admin' ? '#ffffff' : 'var(--text-secondary)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Lock size={13} color={activeTab === 'admin' ? '#ffffff' : '#818cf8'} />
            Panel Pengelola (Admin)
          </button>

        </nav>

      </div>
    </header>
  );
}
