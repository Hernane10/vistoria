// ============================================
// UTILITÁRIOS PARA BACKUP
// ============================================

// Converter URL para Blob (para baixar imagens)
export async function urlToBlob(url) {
  try {
    if (!url) return null;
    
    // Se for base64
    if (url.startsWith('data:')) {
      const response = await fetch(url);
      return await response.blob();
    }
    
    // Se for URL do Supabase
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) throw new Error('Erro ao baixar imagem');
    return await response.blob();
  } catch (error) {
    console.warn('Erro ao converter URL para blob:', url, error);
    return null;
  }
}

// Baixar imagem de uma URL
export async function downloadImage(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Erro ao baixar imagem');
    return await response.blob();
  } catch (error) {
    console.warn('Erro ao baixar imagem:', error);
    return null;
  }
}

// Formatar data para nome de arquivo
export function formatDateForFilename() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Validar arquivo de backup
export function validateBackupFile(data) {
  if (!data) return { valid: false, error: 'Dados vazios' };
  if (!data.data || !Array.isArray(data.data)) {
    return { valid: false, error: 'Estrutura de dados inválida' };
  }
  if (data.data.length === 0) {
    return { valid: false, error: 'Backup vazio' };
  }
  return { valid: true, count: data.data.length };
}