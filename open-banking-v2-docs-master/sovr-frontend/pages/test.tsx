import Link from 'next/link';

export default function Test() {
  const banks = [
    { id: 'boa', name: 'Bank of America' },
    { id: 'chase', name: 'Chase Bank' },
    { id: 'wells', name: 'Wells Fargo' },
    { id: 'citi', name: 'Citibank' },
    { id: 'usbank', name: 'U.S. Bank' },
    { id: 'pnc', name: 'PNC Bank' },
    { id: 'valleystrong', name: 'Valley Strong Credit Union' }
  ];

  return (
    <div style={{ padding: '20px', backgroundColor: '#1a1a2e', color: 'white', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '20px' }}>
        SOVR Open Banking - Test Page
      </h1>
      
      <p style={{ marginBottom: '30px' }}>
        Select a bank to test the payment flow:
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', maxWidth: '800px' }}>
        {banks.map((bank) => (
          <Link key={bank.id} href={`/consent?bank=${bank.id}`}>
            <div style={{
              padding: '20px',
              backgroundColor: '#16213e',
              border: '2px solid #0f4c75',
              borderRadius: '10px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s',
              textDecoration: 'none',
              color: 'white'
            }}>
              <h3 style={{ margin: '0', fontSize: '18px' }}>{bank.name}</h3>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ marginTop: '40px', padding: '20px', backgroundColor: '#16213e', borderRadius: '10px' }}>
        <h3>SOVR Exchange Rate</h3>
        <p>1 SOVR = $50.00 USD (Internal Rate)</p>
        <p>No external APIs - fully internal exchange logic</p>
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/live-payment">
            <div style={{
              display: 'inline-block',
              padding: '15px 30px',
              backgroundColor: '#10b981',
              color: 'white',
              borderRadius: '10px',
              fontWeight: 'bold',
              textDecoration: 'none',
              cursor: 'pointer'
            }}>
              🚀 Live Payments (Full Stripe)
            </div>
          </Link>
          
          <Link href="/simple-live">
            <div style={{
              display: 'inline-block',
              padding: '15px 30px',
              backgroundColor: '#fde047',
              color: '#0f172a',
              borderRadius: '10px',
              fontWeight: 'bold',
              textDecoration: 'none',
              cursor: 'pointer'
            }}>
              ⚡ Simple Live Version
            </div>
          </Link>
        </div>
        
        <div style={{ marginTop: '15px', fontSize: '14px', color: '#94a3b8' }}>
          Choose your preferred payment interface - both connect to YOUR Stripe account
        </div>
      </div>
    </div>
  );
}
