import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MessageSquare, Inbox, Calendar, User, ExternalLink, ArrowRight, ShieldCheck, Mail
} from 'lucide-react';
import CardHeader from './CardHeader';
import { Link } from 'react-router-dom';

export default function DashboardCustomerActivity({
    requests = [],
    comments = [],
    projects = [],
    activeRole
}) {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('requests'); 
    const [limit, setLimit] = useState(5);

    const priorityColors = {
        HIGH: 'bg-rose-50 border border-rose-100 text-rose-600',
        MEDIUM: 'bg-amber-50 border border-amber-100 text-amber-600',
        LOW: 'bg-slate-100 border border-slate-200 text-slate-600'
    };

    const statusColors = {
        pending: 'bg-amber-50 text-amber-700 border-amber-200',
        approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        declined: 'bg-rose-50 text-rose-700 border-rose-200',
        converted: 'bg-blue-50 text-blue-700 border-blue-200'
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'pending': return 'Değerlendirmede';
            case 'approved': return 'Onaylandı';
            case 'declined': return 'Reddedildi';
            case 'converted': return 'İş Öğesine Dönüştü';
            default: return status;
        }
    };

    const displayedRequests = requests.slice(0, limit);
    const displayedComments = comments.slice(0, limit);

    return (
        <div className="premium-card !p-5 col-span-1 md:col-span-2 lg:col-span-3">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                <CardHeader
                    icon={ShieldCheck}
                    iconColor="bg-brand-teal"
                    title={activeRole === 'Guest' ? "Taleplerim & Yorumlarım" : "Müşteriden Gelen Talep & Yorumlar"}
                    subtitle={activeRole === 'Guest' ? "Gönderdiğiniz son talepler" : "Dış misafir ve istemcilerin son geri bildirimleri"}
                />

                <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50 self-start sm:self-auto shrink-0">
                    <button
                        onClick={() => { setActiveTab('requests'); setLimit(5); }}
                        className={`flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all duration-200 border-none cursor-pointer ${activeTab === 'requests'
                                ? 'bg-white text-brand-teal shadow-xs font-extrabold'
                                : 'bg-transparent text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <Inbox size={11} />
                        Talepler ({requests.length})
                    </button>
                    <button
                        onClick={() => { setActiveTab('comments'); setLimit(5); }}
                        className={`flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all duration-200 border-none cursor-pointer ${activeTab === 'comments'
                                ? 'bg-white text-brand-teal shadow-xs font-extrabold'
                                : 'bg-transparent text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <MessageSquare size={11} />
                        Yorumlar ({comments.length})
                    </button>
                </div>
            </div>

            {activeTab === 'requests' ? (
                <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                    {displayedRequests.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 text-xs font-light">
                            Yeni bir talep kaydı bulunmamaktadır.
                        </div>
                    ) : (
                        displayedRequests.map((req) => {
                            const project = projects.find(p => p.id === req.projectId);
                            return (
                                <div
                                    key={req.id}
                                    className="bg-white/40 border border-slate-100 rounded-xl p-3.5 hover:bg-slate-50/50 hover:shadow-xs transition-all duration-150 relative group text-left"
                                >
                                    <div className="flex justify-between items-start gap-4 mb-2">
                                        <div>
                                            <h4 className="font-bold text-xs text-brand-blue line-clamp-1 pr-12">{req.title}</h4>
                                            <p className="text-[10px] text-slate-400 font-light mt-0.5 line-clamp-2 leading-relaxed">
                                                {req.desc || 'Açıklama belirtilmemiş.'}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-md border ${priorityColors[req.priority] || priorityColors.MEDIUM}`}>
                                                {req.priority === 'HIGH' ? 'Yüksek' : req.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
                                            </span>
                                            <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-md border ${statusColors[req.status] || statusColors.pending}`}>
                                                {getStatusText(req.status)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100/50 text-[9px] font-medium text-slate-400">
                                        <div className="flex items-center gap-3">
                                            <span className="flex items-center gap-1 text-slate-600 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-100/50">
                                                <User size={9} />
                                                {req.requesterName || 'İstemci Temsilcisi'}
                                            </span>
                                            {req.requesterEmail && (
                                                <span className="flex items-center gap-1">
                                                    <Mail size={9} />
                                                    {req.requesterEmail}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-3.5">
                                            {project && (
                                                <span
                                                    className="px-2 py-0.5 rounded text-white font-semibold text-[8px] shadow-2xs"
                                                    style={{ backgroundColor: project.color || '#7c3aed' }}
                                                >
                                                    {project.name}
                                                </span>
                                            )}
                                            <span className="flex items-center gap-0.5">
                                                <Calendar size={9} />
                                                {req.date}
                                            </span>
                                        </div>
                                    </div>

                                    {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
                                        <Link
                                            to="/talepler"
                                            className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all p-1 text-slate-400 hover:text-brand-teal bg-white border border-slate-100 rounded-lg hover:shadow-sm"
                                            title="Talebi Değerlendir (Triage)"
                                        >
                                            <ExternalLink size={10} />
                                        </Link>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {displayedComments.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 text-xs font-light">
                            Henüz hiçbir yorum yazılmamıştır.
                        </div>
                    ) : (
                        displayedComments.map((comment) => (
                            <div
                                key={comment.id}
                                className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 hover:bg-slate-100/40 transition-all duration-150 text-left"
                            >
                                <div className="flex items-start gap-2.5">
                                    {comment.avatar ? (
                                        <img
                                            src={comment.avatar}
                                            alt={comment.userName}
                                            className="w-7 h-7 rounded-full object-cover shrink-0 border border-white shadow-xs"
                                        />
                                    ) : (
                                        <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0 uppercase border border-white">
                                            {comment.userName.charAt(0)}
                                        </div>
                                    )}

                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-1">
                                            <span className="text-[10px] font-bold text-brand-blue">{comment.userName}</span>
                                            <span className="text-[8px] text-slate-400 font-medium">
                                                {new Date(comment.timestamp).toLocaleDateString('tr-TR')} {new Date(comment.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>

                                        <p className="text-[11px] text-slate-600 font-light leading-normal bg-white/70 px-2.5 py-1.5 border border-slate-100/60 rounded-lg">
                                            {comment.text}
                                        </p>

                                        <div className="mt-2 text-[9px] font-semibold text-slate-400 flex items-center gap-1.5">
                                            <span className="bg-brand-teal/5 text-brand-teal px-1.5 py-0.5 rounded border border-brand-teal/10">İş Öğesi:</span>
                                            <Link to="/is-ogeleri" className="text-brand-blue hover:text-brand-teal hover:underline truncate max-w-[200px]">
                                                {comment.workItemTitle}
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
                <div>
                    {activeTab === 'requests' && requests.length > 5 && (
                        <button
                            onClick={() => setLimit(limit === 5 ? 10 : 5)}
                            className="text-[10px] font-bold text-slate-500 hover:text-brand-teal cursor-pointer"
                        >
                            {limit === 5 ? '10 Adet Göster' : '5 Adet Göster'}
                        </button>
                    )}
                    {activeTab === 'comments' && comments.length > 5 && (
                        <button
                            onClick={() => setLimit(limit === 5 ? 10 : 5)}
                            className="text-[10px] font-bold text-slate-500 hover:text-brand-teal cursor-pointer"
                        >
                            {limit === 5 ? '10 Adet Göster' : '5 Adet Göster'}
                        </button>
                    )}
                </div>
                <button
                    onClick={() => navigate(activeTab === 'requests' ? '/talepler' : '/is-ogeleri')}
                    className="text-[10px] font-semibold text-brand-teal flex items-center gap-0.5 hover:underline cursor-pointer"
                >
                    {activeTab === 'requests' ? 'Tüm Taleplere Git' : 'Tüm Yorumlara Git'} <ArrowRight size={11} />
                </button>
            </div>
        </div>
    );
}
