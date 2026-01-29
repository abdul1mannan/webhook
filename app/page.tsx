export default function Home() {
  return (
    <div style={{ 
      fontFamily: 'system-ui, sans-serif', 
      maxWidth: '600px', 
      margin: '80px auto', 
      padding: '20px',
      lineHeight: 1.6 
    }}>
      <h1 style={{ fontSize: '32px', marginBottom: '20px' }}>🔔 Syndie Webhook</h1>
      <p style={{ fontSize: '18px', color: '#666', marginBottom: '30px' }}>
        This service receives LinkedIn reply notifications from Syndie and posts them to Slack.
      </p>
      
      <div style={{ 
        background: '#f5f5f5', 
        padding: '20px', 
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <h2 style={{ fontSize: '20px', marginBottom: '10px' }}>📍 Webhook Endpoint</h2>
        <code style={{ 
          background: '#fff', 
          padding: '8px 12px', 
          borderRadius: '4px',
          display: 'block',
          fontSize: '14px',
          wordBreak: 'break-all'
        }}>
          POST /api/syndie/reply
        </code>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Authentication</h3>
        <ul style={{ paddingLeft: '20px' }}>
          <li>HMAC signature in <code>x-syndie-signature</code> header (recommended)</li>
          <li>Token in URL query parameter (fallback)</li>
        </ul>
      </div>

      <div style={{ 
        borderTop: '1px solid #ddd', 
        paddingTop: '20px',
        marginTop: '30px'
      }}>
        <p style={{ fontSize: '14px', color: '#999' }}>
          Status: <span style={{ color: '#0a0', fontWeight: 'bold' }}>✓ Active</span>
        </p>
      </div>
    </div>
  );
}
