import { supabase } from '../supabase/config';

function generateFileName(originalName) {
  const extension = originalName.split('.').pop();
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}.${extension}`;
}

export async function uploadToSupabase(file, path) {
  try {
    const fileName = generateFileName(file.name);
    const filePath = `${path}/${fileName}`;

    const { data, error } = await supabase.storage
      .from('vistoria-fotos')
      .upload(filePath, file, {
        cacheControl: '31536000',
        upsert: false,
      });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from('vistoria-fotos')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Erro no upload:', error);
    throw new Error(`Falha ao enviar arquivo: ${error.message}`);
  }
}

export async function uploadMultipleToSupabase(files, path) {
  try {
    const uploads = files.map(file => uploadToSupabase(file, path));
    return await Promise.all(uploads);
  } catch (error) {
    console.error('Erro no upload múltiplo:', error);
    throw error;
  }
}