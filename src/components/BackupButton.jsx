import { Database } from 'lucide-react';

export function BackupButton({ onClick, loading }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="btn-secondary rounded-full px-3 py-2 text-xs flex items-center gap-1.5"
      title="Backup"
    >
      <Database size={14} />
      Backup
      {loading && (
        <span className="ml-1 inline-block w-3 h-3 rounded-full border-2 border-t-transparent animate-spin" />
      )}
    </button>
  );
}