import { useState, useRef } from 'react';
import { 
  Download, Upload, X, FileJson, CheckCircle2, AlertCircle, 
  Loader2, Cloud, CloudOff, FileArchive, Zap 
} from 'lucide-react';

export function BackupModal({ 
  isOpen, 
  onClose, 
  onExportRapido,
  onExportCompleto,
  onImport,
  loading 
}) {
  const [file, setFile] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [mode, setMode] = useState('export'); // 'export' | 'import'
  const [exportType, setExportType] = useState('rapido'); // 'rapido' | 'completo'
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // ============================================
  // EXPORTAR
  // ============================================
  const handleExport = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setProgress(10);
      
      let result;
      if (exportType === 'rapido') {
        result = await onExportRapido();
      } else {
        result = await onExportCompleto();
      }
      
      setProgress(100);
      const message = exportType === 'rapido' 
        ? `${result.count} vistorias exportadas!`
        : `${result.count} vistorias e ${result.images} imagens exportadas!`;
      setSuccess(message);
      setTimeout(() => onClose(), 2500);
    } catch (err) {
      setError(err.message || 'Erro ao exportar backup');
    } finally {
      setIsLoading(false);
      setProgress(0);
    }
  };

  // ============================================
  // SELECIONAR ARQUIVO
  // ============================================
  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    
    const isValidExt = selectedFile.name.endsWith('.json') || selectedFile.name.endsWith('.zip');
    if (!isValidExt) {
      setError('O arquivo deve ser .json ou .zip');
      setFile(null);
      setFileInfo(null);
      return;
    }

    const isZip = selectedFile.name.endsWith('.zip');
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        if (isZip) {
          setFileInfo({
            name: selectedFile.name,
            size: (selectedFile.size / 1024).toFixed(2) + ' KB',
            type: 'zip',
            hasImages: true,
          });
        } else {
          const data = JSON.parse(e.target.result);
          setFileInfo({
            name: selectedFile.name,
            size: (selectedFile.size / 1024).toFixed(2) + ' KB',
            count: data.data?.length || 0,
            version: data.version || 'Desconhecida',
            date: data.exportedAt ? new Date(data.exportedAt).toLocaleDateString() : 'Desconhecida',
            type: 'json',
          });
        }
        setError(null);
      } catch (err) {
        setError('Arquivo inválido');
        setFile(null);
        setFileInfo(null);
      }
    };
    
    if (!isZip) {
      reader.readAsText(selectedFile);
    } else {
      setError(null);
    }
  };

  // ============================================
  // IMPORTAR
  // ============================================
  const handleImport = async () => {
    if (!file) {
      setError('Selecione um arquivo primeiro');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setProgress(10);

      const result = await onImport(file);
      
      setProgress(100);
      
      if (result.cancelled) {
        setIsLoading(false);
        return;
      }
      
      setSuccess(`${result.count} vistorias importadas com sucesso!`);
      setTimeout(() => onClose(), 3000);
    } catch (err) {
      setError(err.message || 'Erro ao importar backup');
    } finally {
      setIsLoading(false);
      setProgress(0);
    }
  };

  // ============================================
  // RESET
  // ============================================
  const resetStates = () => {
    setFile(null);
    setFileInfo(null);
    setError(null);
    setSuccess(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetStates();
    onClose();
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div
      className="no-print"
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10,11,16,0.85)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="card p-6 modal-pop"
        style={{ maxWidth: 480, width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Cloud size={20} style={{ color: 'var(--accent)' }} />
            <h2 className="display text-lg font-bold">Backup</h2>
          </div>
          <button onClick={handleClose} className="btn-ghost rounded-full p-1.5">
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => { setMode('export'); setError(null); setSuccess(null); }}
            className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${
              mode === 'export' ? 'active' : ''
            }`}
          >
            <Download size={14} /> Exportar
          </button>
          <button
            onClick={() => { setMode('import'); setError(null); setSuccess(null); }}
            className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${
              mode === 'import' ? 'active' : ''
            }`}
          >
            <Upload size={14} /> Importar
          </button>
        </div>

        {/* EXPORTAR */}
        {mode === 'export' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl" style={{ 
              background: 'var(--card-alt)', 
              border: '1px solid var(--line)' 
            }}>
              <p className="font-medium text-sm mb-3" style={{ color: 'var(--ink-strong)' }}>
                Tipo de Exportação
              </p>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setExportType('rapido')}
                  className={`flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 ${
                    exportType === 'rapido' ? 'btn-primary' : 'btn-ghost'
                  }`}
                >
                  <Zap size={14} /> Rápido (Só dados)
                </button>
                <button
                  onClick={() => setExportType('completo')}
                  className={`flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 ${
                    exportType === 'completo' ? 'btn-primary' : 'btn-ghost'
                  }`}
                >
                  <FileArchive size={14} /> Completo (Com imagens)
                </button>
              </div>

              {exportType === 'rapido' && (
                <div className="text-xs space-y-1 mt-2 p-2 rounded" style={{ 
                  background: 'var(--card)', 
                  border: '1px solid var(--line)' 
                }}>
                  <p style={{ color: 'var(--warn)' }}>⚠️ Apenas dados (sem imagens)</p>
                  <p style={{ color: 'var(--ink-soft)' }}>📄 Arquivo JSON leve</p>
                </div>
              )}

              {exportType === 'completo' && (
                <div className="text-xs space-y-1 mt-2 p-2 rounded" style={{ 
                  background: 'var(--card)', 
                  border: '1px solid var(--line)' 
                }}>
                  <p style={{ color: 'var(--good)' }}>✅ Inclui todas as fotos e vídeos</p>
                  <p style={{ color: 'var(--ink-soft)' }}>📦 Arquivo ZIP</p>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl flex items-start gap-2" style={{ 
                background: 'var(--bad-bg)', 
                border: '1px solid var(--bad)' 
              }}>
                <AlertCircle size={16} style={{ color: 'var(--bad)' }} />
                <span className="text-sm" style={{ color: 'var(--bad)' }}>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-xl flex items-start gap-2" style={{ 
                background: 'var(--good-bg)', 
                border: '1px solid var(--good)' 
              }}>
                <CheckCircle2 size={16} style={{ color: 'var(--good)' }} />
                <span className="text-sm" style={{ color: 'var(--good)' }}>{success}</span>
              </div>
            )}

            <button
              onClick={handleExport}
              disabled={isLoading || loading}
              className="btn-primary w-full rounded-full py-3 text-sm flex items-center justify-center gap-2"
            >
              {isLoading || loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Exportando...
                </>
              ) : (
                <>
                  <Download size={16} />
                  Exportar Backup
                </>
              )}
            </button>
          </div>
        )}

        {/* IMPORTAR */}
        {mode === 'import' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl" style={{ 
              background: 'var(--card-alt)', 
              border: '1px solid var(--line)' 
            }}>
              <div className="flex items-center gap-3 mb-2">
                <Cloud size={24} style={{ color: 'var(--accent)' }} />
                <div>
                  <p className="font-medium text-sm" style={{ color: 'var(--ink-strong)' }}>
                    Importar backup
                  </p>
                  <p className="text-xs" style={{ color: 'var(--ink-soft)' }}>
                    Restaure de um arquivo .zip ou .json
                  </p>
                </div>
              </div>
            </div>

            {/* Upload */}
            <div
              className="p-4 rounded-xl text-center cursor-pointer hover:border-accent transition-colors"
              style={{
                border: `2px dashed ${file ? 'var(--good)' : 'var(--line)'}`,
                background: file ? 'var(--good-bg)' : 'var(--card-alt)',
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.zip"
                className="hidden"
                onChange={handleFileSelect}
              />
              {file ? (
                <div className="flex flex-col items-center gap-2">
                  {fileInfo?.type === 'zip' ? (
                    <FileArchive size={32} style={{ color: 'var(--good)' }} />
                  ) : (
                    <FileJson size={32} style={{ color: 'var(--good)' }} />
                  )}
                  <p className="text-sm font-medium" style={{ color: 'var(--ink-strong)' }}>
                    {file.name}
                  </p>
                  {fileInfo && (
                    <div className="text-xs space-y-1" style={{ color: 'var(--ink-soft)' }}>
                      <p>📊 {fileInfo.count || '?'} vistorias</p>
                      <p>📦 {fileInfo.size}</p>
                      {fileInfo.date && <p>📅 {fileInfo.date}</p>}
                      {fileInfo.version && <p>🔖 Versão: {fileInfo.version}</p>}
                    </div>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                      setFileInfo(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="btn-ghost rounded-full px-3 py-1 text-xs mt-2"
                  >
                    <X size={12} /> Remover
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload size={32} style={{ color: 'var(--ink-soft)' }} />
                  <p className="text-sm" style={{ color: 'var(--ink-soft)' }}>
                    Clique para selecionar um arquivo
                  </p>
                  <p className="text-xs" style={{ color: 'var(--ink-faint)' }}>
                    .json ou .zip
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl flex items-start gap-2" style={{ 
                background: 'var(--bad-bg)', 
                border: '1px solid var(--bad)' 
              }}>
                <AlertCircle size={16} style={{ color: 'var(--bad)' }} />
                <span className="text-sm" style={{ color: 'var(--bad)' }}>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-xl flex items-start gap-2" style={{ 
                background: 'var(--good-bg)', 
                border: '1px solid var(--good)' 
              }}>
                <CheckCircle2 size={16} style={{ color: 'var(--good)' }} />
                <span className="text-sm" style={{ color: 'var(--good)' }}>{success}</span>
              </div>
            )}

            <button
              onClick={handleImport}
              disabled={!file || isLoading || loading}
              className="btn-primary w-full rounded-full py-3 text-sm flex items-center justify-center gap-2"
            >
              {isLoading || loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Importando...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Importar Backup
                </>
              )}
            </button>
          </div>
        )}

        {/* Progresso */}
        {(isLoading || loading) && progress > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs mb-1">
              <span style={{ color: 'var(--ink-soft)' }}>Progresso</span>
              <span style={{ color: 'var(--ink-strong)' }}>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--line)' }}>
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${progress}%`,
                  background: 'var(--accent)',
                  borderRadius: '999px',
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}