import { CheckSquare, FolderKanban, Repeat, Layers, FileText, Sparkles } from 'lucide-react';

export const CREATE_OPTIONS = [
  { label: 'İş Öğesi', icon: CheckSquare, path: '/is-ogeleri?create=true', desc: 'Yeni görev veya bug' },
  { label: 'Proje', icon: FolderKanban, path: '/projeler?create=true', desc: 'Yeni proje oluştur' },
  { label: 'Döngü', icon: Repeat, path: '/donguler?create=true', desc: 'Sprint / Döngü başlat' },
  { label: 'Modül', icon: Layers, path: '/moduller?create=true', desc: 'Epic veya modül' },
  { label: 'Wiki Sayfa', icon: FileText, path: '/dokumanlar', desc: 'Doküman veya sayfa' },
  { label: 'AI ile Üret', icon: Sparkles, path: '/yapay-zeka', desc: 'Yapay zeka ile oluştur' },
];
