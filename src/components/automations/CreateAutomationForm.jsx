import React from 'react';
import { Check, HelpCircle, AlertCircle, ArrowRight } from 'lucide-react';

export default function CreateAutomationForm({
  currentStep,
  setCurrentStep,
  setIsCreating,
  selectedTrigger,
  setSelectedTrigger,
  selectedCondition,
  setSelectedCondition,
  selectedAction,
  setSelectedAction,
  ruleTitle,
  setRuleTitle,
  slackChannel,
  setSlackChannel,
  assignedPmId,
  setAssignedPmId,
  people = [],
  formErrors = {},
  setFormErrors,
  triggersList = [],
  actionsList = [],
  getConditionsForTrigger,
  onSaveRule
}) {
  return (
    <div className="premium-card p-6 md:p-8 max-w-4xl mx-auto shadow-md text-left">
      
      <div className="flex justify-between items-center mb-8 max-w-lg mx-auto select-none">
        {[1, 2, 3].map((step) => (
          <React.Fragment key={step}>
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                currentStep === step 
                  ? 'bg-brand-teal text-white ring-4 ring-brand-teal/20' 
                  : currentStep > step 
                    ? 'bg-green-500 text-white' 
                    : 'bg-slate-100 text-slate-400'
              }`}>
                {currentStep > step ? <Check size={13} /> : step}
              </div>
              <span className={`text-[11px] font-bold tracking-wide uppercase ${
                currentStep === step ? 'text-brand-teal' : 'text-slate-400'
              }`}>
                {step === 1 ? 'TETİKLEYİCİ' : step === 2 ? 'KOŞUL' : 'EYLEM'}
              </span>
            </div>
            {step < 3 && (
              <div className={`flex-1 h-0.5 mx-4 transition-all duration-300 ${
                currentStep > step ? 'bg-green-500' : 'bg-slate-100'
              }`}></div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="min-h-[280px]">
        
        {currentStep === 1 && (
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-xs font-bold text-brand-blue flex items-center gap-1.5 uppercase tracking-wide">
                <span>Adım 1: Tetikleyici Belirleyin</span>
                <HelpCircle size={13} className="text-slate-400 cursor-help" title="Kuralın ne zaman devreye gireceğini seçin." />
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Otomasyon döngüsünü başlatacak ana olayı seçin.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {triggersList.map((trig) => {
                const TriggerIcon = trig.icon;
                const isSelected = selectedTrigger === trig.id;
                return (
                  <div
                    key={trig.id}
                    onClick={() => {
                      setSelectedTrigger(trig.id);
                      setSelectedCondition(''); 
                      setFormErrors(prev => ({ ...prev, trigger: '' }));
                    }}
                    className={`border rounded-xl p-4 cursor-pointer transition-all duration-200 relative ${trig.color} ${
                      isSelected ? 'border-brand-teal ring-1 ring-brand-teal/20 shadow-sm bg-slate-50/10' : 'hover:border-slate-300'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-brand-teal text-white flex items-center justify-center">
                        <Check size={11} />
                      </div>
                    )}
                    <div className="flex gap-3">
                      <div className={`p-2 rounded-xl border bg-white ${isSelected ? 'border-brand-teal text-brand-teal' : 'text-slate-500'}`}>
                        <TriggerIcon size={18} />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-brand-blue">{trig.title}</h4>
                        <p className="text-[10px] text-slate-400 font-light mt-1.5 leading-relaxed">{trig.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {formErrors.trigger && (
              <span className="text-[10px] text-red-500 font-medium flex items-center gap-1 mt-1">
                <AlertCircle size={10} /> {formErrors.trigger}
              </span>
            )}
          </div>
        )}

        {currentStep === 2 && (
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-xs font-bold text-brand-blue flex items-center gap-1.5 uppercase tracking-wide">
                <span>Adım 2: Koşul Kriteri Ekleyin</span>
                <HelpCircle size={13} className="text-slate-400 cursor-help" title="Tetikleyici oluştuktan sonra kuralın çalışması için gerekli şartı seçin." />
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Yalnızca bu koşul sağlandığında eylem adımına geçilecektir.</p>
            </div>

            <div className="flex flex-col gap-3">
              {getConditionsForTrigger(selectedTrigger).map((cond) => {
                const isSelected = selectedCondition === cond.id;
                return (
                  <div
                    key={cond.id}
                    onClick={() => {
                      setSelectedCondition(cond.id);
                      setFormErrors(prev => ({ ...prev, condition: '' }));
                    }}
                    className={`border rounded-xl p-4 cursor-pointer transition-all duration-200 flex justify-between items-center bg-white ${
                      isSelected ? 'border-brand-teal ring-1 ring-brand-teal/20 shadow-sm bg-slate-50/10' : 'hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-700">{cond.label}</span>
                      <span className="text-[10px] text-slate-400 mt-1 font-light">{cond.desc}</span>
                    </div>
                    <div className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center transition-colors ${
                      isSelected ? 'bg-brand-teal border-brand-teal text-white' : 'border-slate-300'
                    }`}>
                      {isSelected && <Check size={9} />}
                    </div>
                  </div>
                );
              })}
            </div>
            {formErrors.condition && (
              <span className="text-[10px] text-red-500 font-medium flex items-center gap-1 mt-1">
                <AlertCircle size={10} /> {formErrors.condition}
              </span>
            )}
          </div>
        )}

        {currentStep === 3 && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              <div className="flex flex-col gap-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Eylem Seçin</h3>
                  <p className="text-[10px] text-slate-400 font-light mb-4">Koşullar doğrulandığında arka planda çalıştırılacak işlem.</p>
                </div>

                <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {actionsList.map((act) => {
                    const ActionIcon = act.icon;
                    const isSelected = selectedAction === act.id;
                    return (
                      <div
                        key={act.id}
                        onClick={() => {
                          setSelectedAction(act.id);
                          setFormErrors(prev => ({ ...prev, action: '' }));
                        }}
                        className={`border rounded-xl p-3 cursor-pointer transition-all duration-200 relative ${act.color} ${
                          isSelected ? 'border-brand-teal ring-1 ring-brand-teal/20 bg-white' : 'bg-white'
                        }`}
                      >
                        <div className="flex gap-2.5 items-center">
                          <div className={`p-1.5 rounded-lg border bg-white ${isSelected ? 'border-brand-teal text-brand-teal' : 'text-slate-500'}`}>
                            <ActionIcon size={14} />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-[11px] font-bold text-brand-blue">{act.title}</h4>
                            <p className="text-[9px] text-slate-400 font-light mt-0.5">{act.desc}</p>
                          </div>
                          {isSelected && (
                            <div className="w-4 h-4 rounded-full bg-brand-teal text-white flex items-center justify-center">
                              <Check size={8} />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {formErrors.action && (
                  <span className="text-[10px] text-red-500 font-medium flex items-center gap-1 mt-1">
                    <AlertCircle size={10} /> {formErrors.action}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-4 bg-slate-50/50 p-4.5 rounded-2xl border border-slate-100">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Kural Detayları</h3>
                
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-600">Kural Adı / Tanımı</label>
                  <input 
                    type="text"
                    value={ruleTitle}
                    onChange={(e) => {
                      setRuleTitle(e.target.value);
                      setFormErrors(prev => ({ ...prev, title: '' }));
                    }}
                    placeholder="Örn: Kritik Hata Slack Bildirimi"
                    className="w-full text-xs border border-slate-200 bg-white px-3 py-2 rounded-xl focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal/20"
                  />
                  {formErrors.title && (
                    <span className="text-[9px] text-red-500 font-medium flex items-center gap-0.5 mt-0.5">
                      <AlertCircle size={9} /> {formErrors.title}
                    </span>
                  )}
                </div>

                {selectedAction === 'send_slack_notification' && (
                  <div className="flex flex-col gap-3.5 border-t border-slate-200/60 pt-3.5 mt-1.5">
                    <h4 className="text-[10px] font-bold text-brand-teal uppercase tracking-wide">Slack Ayarları</h4>
                    
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-slate-600">Gönderilecek Slack Kanalı</label>
                      <select 
                        value={slackChannel}
                        onChange={(e) => setSlackChannel(e.target.value)}
                        className="w-full text-xs border border-slate-200 bg-white px-2.5 py-1.5 rounded-xl focus:outline-none focus:border-brand-teal cursor-pointer"
                      >
                        <option value="#yazilim-ekibi">#yazilim-ekibi</option>
                        <option value="#genel">#genel</option>
                        <option value="#dev-alerts">#dev-alerts</option>
                        <option value="#talep-kuyrugu">#talep-kuyrugu</option>
                      </select>
                    </div>
                  </div>
                )}

                {selectedAction === 'assign_to_pm' && (
                  <div className="flex flex-col gap-3.5 border-t border-slate-200/60 pt-3.5 mt-1.5">
                    <h4 className="text-[10px] font-bold text-brand-teal uppercase tracking-wide">Atama Ayarları</h4>
                    
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-slate-600">Sorumlu Proje Yöneticisi</label>
                      <select 
                        value={assignedPmId}
                        onChange={(e) => setAssignedPmId(e.target.value)}
                        className="w-full text-xs border border-slate-200 bg-white px-2.5 py-1.5 rounded-xl focus:outline-none focus:border-brand-teal cursor-pointer"
                      >
                        {people.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.role})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {selectedAction && selectedAction !== 'send_slack_notification' && selectedAction !== 'assign_to_pm' && (
                  <div className="h-full flex flex-col items-center justify-center py-12 text-center text-[10.5px] text-slate-500 font-light">
                    <Check size={18} className="text-brand-teal mb-2" />
                    <span>Bu eylem ek ayar gerektirmez. Kural tetiklendiğinde otomatik çalıştırılacaktır.</span>
                  </div>
                )}

                {!selectedAction && (
                  <div className="h-full flex items-center justify-center py-8 text-center text-[10px] text-slate-400 italic">
                    Konfigürasyon seçeneklerini görmek için sol taraftan bir eylem seçin.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center mt-8 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={() => {
            if (currentStep > 1) {
              setCurrentStep(currentStep - 1);
            } else {
              setIsCreating(false);
            }
          }}
          className="px-4 py-2 border border-slate-200 text-slate-500 rounded-xl text-xs hover:bg-slate-50 transition-colors cursor-pointer bg-transparent"
        >
          {currentStep === 1 ? 'İptal' : 'Geri'}
        </button>

        {currentStep < 3 ? (
          <button
            type="button"
            onClick={() => {
              if (currentStep === 1 && !selectedTrigger) {
                setFormErrors({ trigger: 'Devam etmek için bir tetikleyici seçmelisiniz.' });
                return;
              }
              if (currentStep === 2 && !selectedCondition) {
                setFormErrors({ condition: 'Devam etmek için bir koşul kriteri belirlemelisiniz.' });
                return;
              }
              setFormErrors({});
              setCurrentStep(currentStep + 1);
            }}
            className="premium-btn bg-brand-teal text-white flex items-center gap-1.5 cursor-pointer border-none"
          >
            <span>İleri</span>
            <ArrowRight size={13} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onSaveRule}
            className="premium-btn bg-green-600 hover:bg-green-700 text-white flex items-center gap-1 cursor-pointer border-none"
          >
            <Check size={13} />
            <span>Kuralı Kaydet & Aktifleştir</span>
          </button>
        )}
      </div>
    </div>
  );
}
