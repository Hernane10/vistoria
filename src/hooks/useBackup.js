import { useState } from 'react';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { urlToBlob, formatDateForFilename, validateBackupFile } from '../lib/backupUtils';

export function useBackup() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [backupHistory, setBackupHistory] = useState([]);

  // ============================================
  // EXPORTAR BACKUP RÁPIDO (SÓ JSON)
  // ============================================
  const exportBackupRapido = async (inspections) => {
    try {
      setLoading(true);
      setProgress(10);
      setError(null);

      if (!inspections || inspections.length === 0) {
        throw new Error('Não há vistorias para exportar');
      }

      setProgress(30);

      const backupData = {
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        totalItems: inspections.length,
        data: inspections,
        metadata: {
          appName: 'VistorIA',
          exportType: 'rapido',
          inspectionsCount: inspections.length,
        }
      };

      setProgress(60);

      const jsonString = JSON.stringify(backupData, null, 2);
      
      setProgress(80);

      const blob = new Blob([jsonString], { type: 'application/json' });
      const nomeArquivo = `backup_rapido_${formatDateForFilename()}.json`;
      saveAs(blob, nomeArquivo);

      setProgress(100);
      
      return { 
        success: true, 
        count: inspections.length,
        type: 'rapido'
      };

    } catch (error) {
      console.error('❌ Erro ao exportar backup rápido:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  // ============================================
  // EXPORTAR BACKUP COMPLETO (COM IMAGENS)
  // ============================================
  const exportBackupCompleto = async (inspections) => {
    try {
      setLoading(true);
      setProgress(0);
      setError(null);

      if (!inspections || inspections.length === 0) {
        throw new Error('Não há vistorias para exportar');
      }

      setProgress(10);

      const zip = new JSZip();
      const imagesFolder = zip.folder('imagens');
      let imageCount = 0;
      let totalImages = 0;

      // Contar imagens primeiro
      for (const inspection of inspections) {
        if (inspection.capaFoto?.src) totalImages++;
        if (inspection.ambientes) {
          for (const ambiente of inspection.ambientes) {
            if (ambiente.itens) {
              for (const item of ambiente.itens) {
                if (item.fotos) {
                  totalImages += item.fotos.length;
                }
              }
            }
          }
        }
      }

      setProgress(20);

      // Processar dados e imagens
      const dataComImagens = [];

      for (const inspection of inspections) {
        const inspectionClone = JSON.parse(JSON.stringify(inspection));

        // Processar capa
        if (inspectionClone.capaFoto?.src) {
          try {
            const blob = await urlToBlob(inspectionClone.capaFoto.src);
            if (blob) {
              const ext = blob.type?.includes('png') ? 'png' : 'jpg';
              const nomeArquivo = `capa_${inspection.id}.${ext}`;
              imagesFolder.file(nomeArquivo, blob);
              inspectionClone.capaFoto.src = `imagens/${nomeArquivo}`;
              imageCount++;
            }
          } catch (e) {
            console.warn('Erro ao processar capa:', e);
          }
        }

        // Processar fotos dos itens
        if (inspectionClone.ambientes) {
          for (const ambiente of inspectionClone.ambientes) {
            if (ambiente.itens) {
              for (const item of ambiente.itens) {
                if (item.fotos && item.fotos.length > 0) {
                  const novasFotos = [];
                  for (let i = 0; i < item.fotos.length; i++) {
                    const foto = item.fotos[i];
                    try {
                      const blob = await urlToBlob(foto.src);
                      if (blob) {
                        const ext = blob.type?.includes('png') ? 'png' : 'jpg';
                        const nomeArquivo = `item_${item.id}_${i}.${ext}`;
                        imagesFolder.file(nomeArquivo, blob);
                        novasFotos.push({
                          ...foto,
                          src: `imagens/${nomeArquivo}`
                        });
                        imageCount++;
                      } else {
                        novasFotos.push(foto);
                      }
                    } catch (e) {
                      console.warn('Erro ao processar foto:', e);
                      novasFotos.push(foto);
                    }
                  }
                  item.fotos = novasFotos;
                }
              }
            }
          }
        }

        dataComImagens.push(inspectionClone);
      }

      setProgress(60);

      // Salvar dados JSON
      const jsonData = JSON.stringify(dataComImagens, null, 2);
      zip.file('dados.json', jsonData);

      // Salvar metadados
      const metadata = {
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        totalInspections: inspections.length,
        totalImages: imageCount,
        hasImages: imageCount > 0,
        appName: 'VistorIA',
        exportType: 'completo_com_imagens',
      };
      zip.file('metadata.json', JSON.stringify(metadata, null, 2));

      setProgress(80);

      // Gerar ZIP
      const zipBlob = await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      });

      setProgress(90);

      // Baixar
      const nomeArquivo = `backup_completo_${formatDateForFilename()}.zip`;
      saveAs(zipBlob, nomeArquivo);

      setProgress(100);
      
      return { 
        success: true, 
        count: inspections.length,
        images: imageCount,
        type: 'completo',
        size: (zipBlob.size / 1024 / 1024).toFixed(2) + ' MB'
      };

    } catch (error) {
      console.error('❌ Erro ao exportar backup completo:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  // ============================================
  // IMPORTAR BACKUP
  // ============================================
  const importBackup = async (file, onImport) => {
    return new Promise((resolve, reject) => {
      try {
        setLoading(true);
        setProgress(10);
        setError(null);

        const reader = new FileReader();
        
        reader.onload = async (e) => {
          try {
            setProgress(30);
            
            // Verificar se é ZIP ou JSON
            let backupData;
            let isZip = file.name.endsWith('.zip');

            if (isZip) {
              // Processar ZIP
              const zip = await JSZip.loadAsync(e.target.result);
              const dadosFile = zip.file('dados.json');
              if (!dadosFile) {
                throw new Error('Arquivo dados.json não encontrado no ZIP');
              }
              const dadosText = await dadosFile.async('text');
              backupData = JSON.parse(dadosText);
              setProgress(50);
            } else {
              // Processar JSON
              backupData = JSON.parse(e.target.result);
              setProgress(50);
            }

            // Validar
            const validation = validateBackupFile(backupData);
            if (!validation.valid) {
              throw new Error(validation.error);
            }

            setProgress(60);

            // Confirmar importação
            const confirmMsg = `Deseja importar ${backupData.data.length} vistorias?\n\n` +
              `⚠️ Vistorias com IDs iguais serão substituídas.\n` +
              `As vistorias existentes serão preservadas.`;

            const confirm = window.confirm(confirmMsg);

            if (!confirm) {
              setLoading(false);
              resolve({ cancelled: true });
              return;
            }

            setProgress(70);

            // Importar dados
            await onImport(backupData.data);

            setProgress(100);

            resolve({
              success: true,
              count: backupData.data.length,
              version: backupData.version || 'desconhecida',
              exportedAt: backupData.exportedAt || 'desconhecida',
            });

          } catch (error) {
            console.error('❌ Erro ao processar backup:', error);
            setError(error.message);
            reject(error);
          } finally {
            setLoading(false);
            setProgress(0);
          }
        };

        reader.onerror = () => {
          setError('Erro ao ler o arquivo');
          setLoading(false);
          setProgress(0);
          reject(new Error('Erro ao ler o arquivo'));
        };

        reader.readAsArrayBuffer(file);

      } catch (error) {
        console.error('❌ Erro ao importar backup:', error);
        setError(error.message);
        setLoading(false);
        setProgress(0);
        reject(error);
      }
    });
  };

  return {
    exportBackupRapido,
    exportBackupCompleto,
    importBackup,
    loading,
    progress,
    error,
    backupHistory,
  };
}