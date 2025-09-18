import React from 'react'

const Footer = () => {
  return (
    <footer style={{
      background: '#1f2937',
      color: 'white',
      padding: '3rem 0 1rem 0',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>
              AI-LCA Platform
            </h3>
            <p style={{ color: '#9ca3af', lineHeight: '1.6' }}>
              Intelligent Life Cycle Assessment for sustainable manufacturing and circular economy solutions.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>
              Quick Links
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <a href="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>Home</a>
              <a href="/dashboard" style={{ color: '#9ca3af', textDecoration: 'none' }}>Dashboard</a>
              <a href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>Documentation</a>
              <a href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>Support</a>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>
              Contact
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ color: '#9ca3af' }}>Email: info@ai-lca.com</span>
              <span style={{ color: '#9ca3af' }}>Phone: +1 (555) 123-4567</span>
              <span style={{ color: '#9ca3af' }}>Location: San Francisco, CA</span>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid #374151',
          paddingTop: '1rem',
          textAlign: 'center',
          color: '#9ca3af'
        }}>
          <p>&copy; 2024 AI-LCA Platform. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer