import React, { useEffect } from 'react';
import { FilePlus2, Send, AlertCircle, Paperclip } from 'lucide-react';
import { useSelector } from 'react-redux';

export default function CreateRequestForm({
  requestType,
  setRequestType,
  submitSuccess,
  targetProjectId,
  setTargetProjectId,
  title,
  setTitle,
  desc,
  setDesc,
  priority,
  setPriority,
  requesterName,
  setRequesterName,
  email,
  setRequesterEmail,
  internalRequesterId,
  setInternalRequesterId,
  errors = {},
  touched = {},
  onInputChange,
  onBlur,
  onSubmit,
  getPriorityLabel,
  attachments = [],
  setAttachments
}) {
  const projects = useSelector((state) => state.projects.list);
  const people = useSelector((state) => state.people.list);
  const { currentUser, activeRole } = useSelector((state) => state.auth);

  useEffect(() => {
    if (activeRole === 'Guest' && currentUser) {
      onInputChange('requesterName', currentUser.name, setRequesterName);
      onInputChange('email', currentUser.email, setRequesterEmail);
    }
  }, [activeRole, currentUser]);
  return (
    <div className="premium-card">
      <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <FilePlus2 size={16} className="text-brand-teal" />
          <h3 className="text-xs font-bold text-brand-teal tracking-wider uppercase">Talep İsteği Gönder</h3>
        </div>
      </div>

      {activeRole !== 'Guest' && targetProjectId && (() => {
        const selectedProj = projects.find((p) => p.id === targetProjectId);
        const projectMembers = selectedProj && selectedProj.members ?
        people.filter((p) => selectedProj.members.includes(p.id)) :
        [];
        const currentMember = projectMembers.find((p) => p.name === requesterName && p.email === email);

        return (
          <div className="mb-4 flex flex-col gap-1 text-left">
            <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider block mb-1">
              📬 Talep Alıcısı
            </label>
            <select
              value={currentMember?.id || ''}
              onChange={(e) => {
                const selectedId = e.target.value;
                const selectedPerson = people.find((p) => p.id === selectedId);
                if (selectedPerson) {
                  onInputChange('requesterName', selectedPerson.name, setRequesterName);
                  onInputChange('email', selectedPerson.email, setRequesterEmail);
                }
              }}
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan/20 transition-all font-medium text-slate-700 cursor-pointer">
              
              <option value="">-- Alıcı Seçiniz --</option>
              {projectMembers.map((member) =>
              <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              )}
            </select>
          </div>);

      })()}

      {submitSuccess &&
      <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2 text-emerald-800 text-xs animate-fade-in">
          <AlertCircle size={16} className="text-emerald-500 shrink-0" />
          <div>
            <span className="font-semibold">Başarılı!</span> Talep değerlendirme kutusuna gönderildi.
          </div>
        </div>
      }

      <form onSubmit={onSubmit} className="flex flex-col gap-4">

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">Talep Başlığı</label>
          <input
            type="text"
            placeholder="örn. Giriş panelinde Safari tarayıcı çökmesi"
            value={title}
            onChange={(e) => onInputChange('title', e.target.value, setTitle)}
            onBlur={(e) => onBlur('title', e.target.value)}
            className={`px-3.5 py-2 text-xs bg-white border rounded-xl outline-none focus:ring-1 transition-all ${errors.title && touched.title ?
            'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' :
            'border-slate-200 focus:border-brand-cyan focus:ring-brand-cyan/20'}`
            } />
          
          {errors.title && touched.title &&
          <span className="text-[9px] font-semibold text-rose-500 mt-0.5 flex items-center gap-1">
              <AlertCircle size={10} /> {errors.title}
            </span>
          }
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">Kapsam / Açıklama</label>
          <textarea
            placeholder="Yaşanan problemi, kullanıcı beklentisini veya ek gereksinimleri detaylandırın..."
            rows={4}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none resize-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan/20 transition-all text-slate-700" />
          
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">Aciliyet / Öncelik</label>
          <div className="grid grid-cols-3 gap-2">
            {['LOW', 'MEDIUM', 'HIGH'].map((prio) =>
            <button
              key={prio}
              type="button"
              onClick={() => setPriority(prio)}
              className={`py-2 text-[10px] font-bold border rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${priority === prio ?
              prio === 'HIGH' ? 'bg-rose-500 border-rose-600 text-white' :
              prio === 'MEDIUM' ? 'bg-amber-500 border-amber-600 text-white' :
              'bg-slate-600 border-slate-700 text-white' :
              'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`
              }>
              
                <span className={`w-1.5 h-1.5 rounded-full ${priority === prio ?
              'bg-white' :
              prio === 'HIGH' ? 'bg-rose-500' : prio === 'MEDIUM' ? 'bg-amber-50' : 'bg-slate-400'}`
              } />
                {getPriorityLabel(prio)}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-left">
          <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">Belgeler / Ek Dosyalar</label>

          <div className="flex flex-col gap-2">
            <label className="flex items-center justify-center gap-2 border border-dashed border-slate-200 hover:border-brand-teal/50 hover:bg-slate-50/50 py-3.5 px-4 rounded-xl cursor-pointer transition-all">
              <Paperclip size={14} className="text-slate-400" />
              <span className="text-[11px] font-medium text-slate-500">Dosya Ekle veya Sürükle</span>
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) {
                    const newFiles = Array.from(e.target.files).map((file) => ({
                      id: `attach-${Date.now()}-${Math.random()}`,
                      name: file.name,
                      size: (file.size / 1024).toFixed(1) + ' KB',
                      url: URL.createObjectURL(file)
                    }));
                    setAttachments([...attachments, ...newFiles]);
                  }
                }} />
              
            </label>

            {attachments.length > 0 &&
            <div className="flex flex-wrap gap-2 mt-1">
                {attachments.map((file) =>
              <div key={file.id} className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 text-[10px] text-slate-600 px-3 py-1.5 rounded-lg font-medium">
                    <span className="truncate max-w-[150px]">{file.name}</span>
                    <span className="text-[8px] text-slate-400">({file.size})</span>
                    <button
                  type="button"
                  onClick={() => setAttachments(attachments.filter((f) => f.id !== file.id))}
                  className="text-slate-400 hover:text-rose-500 transition-colors border-none bg-transparent cursor-pointer font-bold ml-1 text-xs">
                  
                      ✕
                    </button>
                  </div>
              )}
              </div>
            }
          </div>
        </div>

        <button
          type="submit"
          className="premium-btn w-full mt-2 font-bold py-2.5 shadow-sm hover:shadow-md hover:bg-brand-teal/90 transition-all active:scale-[0.99] border-t border-white/10">
          
          <Send size={13} />
          <span>Talep İsteği Gönder</span>
        </button>
      </form>
    </div>);

}