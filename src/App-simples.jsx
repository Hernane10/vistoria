import { useState, useEffect } from 'react';

function AppSimples() {
  const [mensagem, setMensagem] = useState('Carregando...');

  useEffect(() => {
    setMensagem('App funcionando! ✅');
  }, []);

  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '32px', color: 'green' }}>{mensagem}</h1>
      <p style={{ fontSize: '18px', color: '#666' }}>
        Se você está vendo isso, o React está funcionando!
      </p>
    </div>
  );
}

export default AppSimples;