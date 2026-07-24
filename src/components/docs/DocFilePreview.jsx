import React from 'react';
import { FileText, Image, FileArchive, File, Download, ExternalLink } from 'lucide-react';

export default function DocFilePreview({ activeDoc }) {
  if (!activeDoc) return null;

  const { fileName, fileType, fileSize, fileData } = activeDoc;

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = () => {
    if (fileType?.startsWith('image/')) {
      return <Image size={40} className="text-brand-teal" />;
    }
    if (fileType === 'application/pdf') {
      return <FileText size={40} className="text-rose-500" />;
    }
    if (fileType?.includes('zip') || fileType?.includes('rar') || fileType?.includes('archive')) {
      return <FileArchive size={40} className="text-amber-500" />;
    }
    return <File size={40} className="text-slate-400" />;
  };

  const isImage = fileType?.startsWith('image/');
  const isPdf = fileType === 'application/pdf';

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50/30 p-6 rounded-2xl border border-slate-100/50">
      
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
        <div className="flex items-center gap-3 text-left">
          <div className="p-2.5 bg-white rounded-xl shadow-xs border border-slate-100">
            {getFileIcon()}
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800 break-all max-w-sm md:max-w-md">
              {fileName}
            </h4>
            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
              {formatFileSize(fileSize)} • {fileType || 'Bilinmeyen Dosya'}
            </p>
          </div>
        </div>

        <a
          href={fileData}
          download={fileName}
          className="premium-btn text-[10px] py-2 px-3.5 flex items-center gap-1.5 shadow-sm border border-transparent"
        >
          <Download size={12} />
          <span>İndir</span>
        </a>
      </div>

      <div className="flex-1 flex items-center justify-center min-h-0 bg-slate-100/30 rounded-2xl border border-slate-200/50 p-4 overflow-auto">
        {isImage ? (
          <img
            src={fileData}
            alt={fileName}
            className="max-w-full max-h-full object-contain rounded-xl shadow-sm border border-white"
          />
        ) : isPdf ? (
          <iframe
            src={fileData}
            title={fileName}
            className="w-full h-full min-h-[400px] border-none rounded-xl bg-white shadow-xs"
          />
        ) : (
          <div className="text-center py-12 flex flex-col items-center gap-3">
            <div className="w-16 h-16 bg-white border border-slate-200/80 rounded-2xl flex items-center justify-center shadow-xs">
              {getFileIcon()}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-700">Bu dosya türü için önizleme desteklenmiyor</p>
              <p className="text-[10px] text-slate-400 mt-1">Dosyayı görüntülemek veya kullanmak için bilgisayarınıza indirebilirsiniz.</p>
            </div>
            <a
              href={fileData}
              download={fileName}
              className="premium-btn text-xs px-4 py-2 mt-2"
            >
              <Download size={14} className="mr-1.5" />
              <span>Dosyayı İndir</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}