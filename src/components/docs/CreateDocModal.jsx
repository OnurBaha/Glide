import React, { useState, useEffect } from 'react';
import { X, Check, FileText, Upload, Sparkles } from 'lucide-react';

export default function CreateDocModal({
  isOpen,
  onClose,
  onSubmit,
  projects = [],
  projectFilter = 'all'
}) {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [content, setContent] = useState('');
  const [sharedWithGuest, setSharedWithGuest] = useState(false);
  const [fileError, setFileError] = useState('');
  
  const [fileInfo, setFileInfo] = useState({
    fileName: null,
    fileType: null,
    fileSize: null,
    fileData: null
  });

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      const initialProjId = projectFilter !== 'all' ? projectFilter : (projects[0]?.id || 'p-1');
      setProjectId(initialProjId);
      setContent('');
      setSharedWithGuest(false);
      setFileError('');
      setFileInfo({
        fileName: null,
        fileType: null,
        fileSize: null,
        fileData: null
      });
    }
  }, [isOpen, projectFilter, projects]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setFileError('Tarayıcı limiti nedeniyle maksimum dosya boyutu 2 MB olmalıdır.');
      return;
    }
    setFileError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      setFileInfo({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        fileData: event.target.result
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setFileInfo({
      fileName: null,
      fileType: null,
      fileSize: null,
      fileData: null
    });
    setFileError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const payload = {
      title: title.trim(),
      projectId,
      sharedWithGuest,
      content,
      isFile: !!fileInfo.fileData,
    };

    if (fileInfo.fileData) {
      payload.fileData = fileInfo.fileData;
      payload.fileName = fileInfo.fileName;
      payload.fileType = fileInfo.fileType;
      payload.fileSize = fileInfo.fileSize;
    } else {
      payload.fileData = null;
      payload.fileName = null;
      payload.fileType = null;
      payload.fileSize = null;
    }

    onSubmit(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100 flex flex-col animate-scale-up text-left">
        
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles size={14} className="text-brand-teal" />
            <span>Yeni Belge Oluştur</span>
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors border-none bg-transparent cursor-pointer text-sm font-bold"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
          
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">
              💼 Proje / Çalışma Alanı
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              required
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan/20 transition-all font-medium text-slate-700 cursor-pointer"
            >
              <option value="global">Genel / Projesiz Belge</option>
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">
              📌 Belge Başlığı
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Belgenin başlığı..."
              required
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan/20 transition-all font-medium text-slate-700"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">
              ✍️ Belge Açıklaması / İçeriği (Markdown)
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Belgenizin içeriğini veya açıklamasını buraya yazın..."
              className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan/20 transition-all font-light text-slate-700 leading-relaxed resize-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">
              📁 Dosya Ekle (İsteğe Bağlı)
            </label>
            <div className="mt-1 flex flex-col gap-2 p-3 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
              <input
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png,.gif,.zip,.rar"
                className="w-full text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-teal/10 file:text-brand-teal hover:file:bg-brand-teal/20 cursor-pointer"
              />
              {fileInfo.fileName && (
                <div className="flex items-center justify-between bg-white border border-slate-100 rounded-xl p-2 mt-1">
                  <div className="flex items-center gap-2 truncate">
                    <FileText size={14} className="text-brand-teal shrink-0" />
                    <span className="text-xs font-semibold text-slate-700 truncate">{fileInfo.fileName}</span>
                    <span className="text-[9px] text-slate-400 shrink-0">({(fileInfo.fileSize / 1024).toFixed(1)} KB)</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="text-slate-400 hover:text-rose-500 transition-colors border-none bg-transparent cursor-pointer font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>
              )}
              {fileError && (
                <p className="text-[10px] text-rose-500 font-bold mt-1">
                  ⚠️ {fileError}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 mt-1">
            <input
              type="checkbox"
              id="sharedWithGuest"
              checked={sharedWithGuest}
              onChange={(e) => setSharedWithGuest(e.target.checked)}
              className="w-4 h-4 rounded text-brand-teal focus:ring-brand-teal border-slate-350 cursor-pointer"
            />
            <label htmlFor="sharedWithGuest" className="text-xs text-slate-600 font-medium cursor-pointer">
              Misafir kullanıcılarla (Guest) paylaşılsın
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-2 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="bg-brand-teal hover:bg-brand-teal/90 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <Check size={14} />
              Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
