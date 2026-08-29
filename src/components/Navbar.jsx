import React, { useState, useEffect } from 'react';
import { Sparkles, Home, Calendar, FileText, Clock, Lock } from 'lucide-react';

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
    <>
      {/* TOP NAVBAR HEADER */}
      <header className="glass-panel main-navbar" style={{ marginBottom: '1.5rem', padding: '0.9rem 1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem' }}>
          
          {/* Brand & Realtime Live Clock */}
          <div 
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} 
            onClick={() => setActiveTab('home')}
          >
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
              flexShrink: 0
            }}>
              <Sparkles size={20} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(90deg, #ffffff, #cbd5e1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
                  Piket Hari Senin
                </h1>
                <span className="badge badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}>
                  <Clock size={11} /> {timeStr} WIB
                </span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                Sistem Manajemen Piket Bersama
              </p>
            </div>
          </div>

          {/* Top Desktop Navigation Tabs */}
          <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(0, 0, 0, 0.35)', padding: '0.35rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', flexWrap: 'nowrap', overflowX: 'auto', maxWidth: '100%' }}>
            
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="btn"
              style={{
                padding: '0.45rem 0.85rem',
                fontSize: '0.825rem',
                background: activeTab === 'home' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'home' ? '#ffffff' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                whiteSpace: 'nowrap'
              }}
            >
              <Home size={15} />
              Form Piket (Utama)
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className="btn"
              style={{
                padding: '0.45rem 0.85rem',
                fontSize: '0.825rem',
                background: activeTab === 'schedule' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'schedule' ? '#ffffff' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                whiteSpace: 'nowrap'
              }}
            >
              <Calendar size={15} />
              Penugasan Lantai
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className="btn"
              style={{
                padding: '0.45rem 0.85rem',
                fontSize: '0.825rem',
                background: activeTab === 'reports' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'reports' ? '#ffffff' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                whiteSpace: 'nowrap'
              }}
            >
              <FileText size={15} />
              Laporan & Rekap
            </button>

            <button
              type="button"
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
                gap: '0.35rem',
                whiteSpace: 'nowrap'
              }}
            >
              <Lock size={13} color={activeTab === 'admin' ? '#ffffff' : '#818cf8'} />
              Panel Admin
            </button>

          </nav>

        </div>
      </header>

      {/* STICKY BOTTOM NAVIGATION BAR FOR MOBILE (Always accessible on phones) */}
      <div className="mobile-bottom-nav">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '4px',
          paddingTop: '7px',
          paddingLeft: '8px',
          paddingRight: '8px',
          paddingBottom: 'calc(7px + env(safe-area-inset-bottom, 0px))',
          background: 'rgba(11, 15, 25, 0.94)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 -8px 24px rgba(0, 0, 0, 0.6)'
        }}>
          
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              padding: '6px 4px',
              background: activeTab === 'home' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              border: activeTab === 'home' ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent',
              borderRadius: '10px',
              color: activeTab === 'home' ? '#818cf8' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Home size={19} color={activeTab === 'home' ? '#818cf8' : 'currentColor'} />
            <span style={{ fontSize: '0.7rem', fontWeight: activeTab === 'home' ? 800 : 500 }}>
              Form Piket
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              padding: '6px 4px',
              background: activeTab === 'schedule' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              border: activeTab === 'schedule' ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent',
              borderRadius: '10px',
              color: activeTab === 'schedule' ? '#818cf8' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Calendar size={19} color={activeTab === 'schedule' ? '#818cf8' : 'currentColor'} />
            <span style={{ fontSize: '0.7rem', fontWeight: activeTab === 'schedule' ? 800 : 500 }}>
              Jadwal
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              padding: '6px 4px',
              background: activeTab === 'reports' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              border: activeTab === 'reports' ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent',
              borderRadius: '10px',
              color: activeTab === 'reports' ? '#818cf8' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <FileText size={19} color={activeTab === 'reports' ? '#818cf8' : 'currentColor'} />
            <span style={{ fontSize: '0.7rem', fontWeight: activeTab === 'reports' ? 800 : 500 }}>
              Laporan
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              padding: '6px 4px',
              background: activeTab === 'admin' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              border: activeTab === 'admin' ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent',
              borderRadius: '10px',
              color: activeTab === 'admin' ? '#818cf8' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Lock size={19} color={activeTab === 'admin' ? '#818cf8' : 'currentColor'} />
            <span style={{ fontSize: '0.7rem', fontWeight: activeTab === 'admin' ? 800 : 500 }}>
              Admin
            </span>
          </button>

        </div>
      </div>
    </>
  );
}
