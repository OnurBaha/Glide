import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Zap,
  Plus,
  Inbox,
  CheckSquare,
  AlertCircle,
  Clock,
  Send,
  UserPlus,
  Repeat,
  Tag,
  Sliders,
  CheckCircle2,
  XCircle,
  Info,
  Calendar,
  Sparkles,
  Search,
  X,
  FileText,
  Download
} from 'lucide-react';
import {
  fetchAutomations,
  addAutomation,
  toggleAutomationActive,
  deleteAutomationRule
} from '../../store/slices/automationsSlice';
import { updateWorkItem, fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import { createDocAsync } from '../../store/slices/docsSlice';
import { fetchRequests } from '../../store/slices/requestsSlice';

import AutomationList from '../../components/automations/AutomationList';
import AutomationSimulator from '../../components/automations/AutomationSimulator';
import CreateAutomationForm from '../../components/automations/CreateAutomationForm';

export default function AutomationsView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchAutomations());
    dispatch(fetchProjects());
    dispatch(fetchPeople());
    dispatch(fetchWorkItems());
    dispatch(fetchRequests());
  }, [dispatch]);

  const automations = useSelector((state) => state.automations.list);
  const people = useSelector((state) => state.people.list);
  const rawProjects = useSelector((state) => state.projects.list);
  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);
  const workItems = useSelector((state) => state.workItems.list);
  const requests = useSelector((state) => state.requests.list) || [];

  const [selectedProjectId, setSelectedProjectId] = useState('');

  const [selectedTargetItemId, setSelectedTargetItemId] = useState('');

  const [isCreating, setIsCreating] = useState(false);
  const [selectedRuleForTest, setSelectedRuleForTest] = useState(null);

  const [ruleTitle, setRuleTitle] = useState('');
  const [selectedTrigger, setSelectedTrigger] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [currentStep, setCurrentStep] = useState(1);

  const [slackChannel, setSlackChannel] = useState('#yazilim-ekibi');
  const [assignedPmId, setAssignedPmId] = useState('');

  const [selectedWorkItem, setSelectedWorkItem] = useState(null);
  const [triggerResult, setTriggerResult] = useState('Bekliyor');
  const [conditionResult, setConditionResult] = useState('Bekliyor');
  const [actionResult, setActionResult] = useState('Bekliyor');
  const [executionStatus, setExecutionStatus] = useState('Hazır');
  const [simulationLogs, setSimulationLogs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
  const [showPdfModal, setShowPdfModal] = useState(false);

  const consoleEndRef = useRef(null);

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const filteredAutomations = automations.filter(a => a.projectId === selectedProjectId);

  const triggerToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3500);
  };

  useEffect(() => {
    dispatch(fetchAutomations());
    dispatch(fetchRequests());
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchPeople());
  }, [dispatch]);

  useEffect(() => {
    setSelectedTargetItemId('');
  }, [selectedRuleForTest, selectedProjectId]);

  useEffect(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    const projectRules = automations.filter(a => a.projectId === selectedProjectId);
    if (projectRules.length > 0) {
      setSelectedRuleForTest(projectRules[0]);
    } else {
      setSelectedRuleForTest(null);
    }
  }, [selectedProjectId, automations]);

  useEffect(() => {
    const projectTasks = workItems.filter(w => w.projectId === selectedProjectId);
    if (projectTasks.length > 0) {
      setSelectedWorkItem(projectTasks[0]);
    } else {
      setSelectedWorkItem(null);
    }
  }, [selectedProjectId, workItems]);

  useEffect(() => {
    setTriggerResult('Bekliyor');
    setConditionResult('Bekliyor');
    setActionResult('Bekliyor');
    setExecutionStatus('Hazır');
  }, [selectedRuleForTest, selectedWorkItem]);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [simulationLogs]);

  useEffect(() => {
    if (people && people.length > 0) {
      const pm = people.find(p => p.role === 'Project Manager') || people[0];
      setAssignedPmId(pm.id);
    }
  }, [people]);

  const getTriggerLabel = (id) => {
    switch (id) {
      case 'request_created': return 'Yeni talep oluşturulduğunda';
      case 'work_item_created': return 'Yeni iş öğesi oluşturulduğunda';
      case 'state_changed': return 'İş durumu değiştiğinde';
      case 'due_date_approaching': return 'Bitiş tarihi yaklaştığında';
      case 'scheduled_check': return 'Zamanlanmış kontrol tetiklendiğinde';
      case 'work_item_updated': return 'İş öğesi güncellendiğinde';
      case 'item_stale': return 'Görev hareketsiz kaldığında (Stale)';
      default: return id;
    }
  };

  const getConditionLabel = (id, rule) => {
    const ruleId = rule?.id || id;
    switch (ruleId) {
      case 'auto-p2-1': return 'Öncelik Yüksek, Tamamlanmadı ve Kalan Gün <= 2 ise';
      case 'auto-p2-2': return 'Durum Devam Ediyor ve Son Güncelleme > 5 Gün ise';
      case 'auto-p2-3': return 'Durum Tamamlandı ise';
      case 'auto-p3-1': return 'Öncelik Yüksek, Yapılacak ve Kalan Gün <= 2 ise';
      case 'auto-p3-2': return 'Durum Devam Ediyor ve Son Güncelleme > 5 Gün ise';
      case 'auto-p3-3': return 'Başlık Tasarım içeriyor ve Durum Tamamlandı ise';
      case 'auto-p4-1': return 'Durum Tamamlandı ve Öncelik Yüksek ise';
      case 'auto-p4-2': return 'Başlık Ödeme içeriyor ve Durum Tamamlandı ise';
      case 'auto-p4-3': return 'Başlık Müşteri Paneli içeriyor ve Durum Tamamlandı ise';
      default: {
        switch (id) {
          case 'requester_role_is_guest': return 'Talep eden MİSAFİR ise';
          case 'request_priority_is_urgent': return 'Talep önceliği ACİL ise';
          case 'item_priority_is_high': return 'İş öğesi önceliği YÜKSEK ise';
          case 'has_unresolved_dependencies': return 'Çözülmemiş bağımlılıklar varsa';
          case 'changed_to_urgent': return 'Öncelik ACİL olarak değiştiyse';
          case 'days_remaining_less_than_3': return 'Kalan gün sayısı 3\'ten az ise';
          default: return id;
        }
      }
    }
  };

  const getActionLabel = (id, rule) => {
    const actionId = rule?.id || id;
    switch (actionId) {
      case 'auto-p2-1': return 'PM Bildirimi Gönder';
      case 'auto-p2-2': return 'STALE Etiketi Ekle ve PM\'e Bildir';
      case 'auto-p2-3': return 'İnceleme Ata & Yorum Ekle';
      case 'auto-p3-1': return 'Sorumluya ve PM\'e Bildir';
      case 'auto-p3-2': return 'STALE Etiketi Ekle, Yorum Yaz ve PM\'e Bildir';
      case 'auto-p3-3': return 'Review Etiketi Ekle & Yorum Ekle';
      case 'auto-p4-1': return 'QA Review Etiketi Ekle, PM\'e Bildir ve Yorum Ekle';
      case 'auto-p4-2': return 'Release Ready Etiketi Ekle ve PM\'e Bildir';
      case 'auto-p4-3': return 'Documentation Required Etiketi Ekle & Yorum Ekle';
      default: {
        switch (id) {
          case 'send_slack_notification': return 'Slack bildirimi gönder';
          case 'assign_to_pm': return 'Proje yöneticisini ata';
          case 'move_to_next_cycle': return 'Bir sonraki sprint\'e taşı';
          case 'add_label_urgent': return '\'Acil\' etiketi ekle';
          case 'change_state_to_review': return 'Durumu \'İncelemede\' yap';
          case 'update_fields': return 'Alanları güncelle';
          case 'change_state': return 'Durumu değiştir';
          case 'add_labels': return 'Etiketleri ekle';
          case 'convert_to_work_item': return 'İş öğesine dönüştür';
          default: return id;
        }
      }
    }
  };

  const getActionIcon = (id, rule) => {
    const actionType = rule?.action?.type || id;
    switch (actionType) {
      case 'send_notification':
      case 'notify_assignee_pm':
      case 'label_notify':
        return <Send className="text-cyan-500" size={14} />;
      case 'add_label_notify':
      case 'label_comment_notify':
      case 'label_notify_comment':
        return <Tag className="text-amber-500" size={14} />;
      case 'assign_review_comment':
      case 'label_comment':
        return <UserPlus className="text-teal-500" size={14} />;
      default: {
        switch (id) {
          case 'send_slack_notification': return <Send className="text-cyan-500" size={14} />;
          case 'assign_to_pm': return <UserPlus className="text-teal-500" size={14} />;
          case 'move_to_next_cycle': return <Repeat className="text-indigo-500" size={14} />;
          case 'add_label_urgent': return <Tag className="text-amber-500" size={14} />;
          case 'change_state_to_review': return <Sliders className="text-purple-500" size={14} />;
          case 'update_fields': return <Sliders className="text-blue-500" size={14} />;
          case 'change_state': return <Sliders className="text-rose-500" size={14} />;
          case 'add_labels': return <Tag className="text-emerald-500" size={14} />;
          case 'convert_to_work_item': return <CheckSquare className="text-indigo-500" size={14} />;
          default: return <Zap className="text-brand-teal" size={14} />;
        }
      }
    }
  };

  const triggersList = [
    {
      id: 'request_created',
      title: 'Yeni Talep Geldiğinde (Intake)',
      desc: 'İstemci veya dış misafir tarafından yeni bir talep isteği (intake request) açıldığında tetiklenir.',
      icon: Inbox,
      color: 'border-slate-200 hover:border-cyan-300 bg-white'
    },
    {
      id: 'work_item_created',
      title: 'İş Öğesi Oluşturulduğunda',
      desc: 'Projede yeni bir iş öğesi veya görev açıldığında tetiklenir.',
      icon: Plus,
      color: 'border-slate-200 hover:border-blue-300 bg-white'
    },
    {
      id: 'state_changed',
      title: 'İş Durumu Değiştiğinde',
      desc: 'Kayıtlı bir görevin durum alanı (backlog, in_progress, vb.) güncellendiğinde tetiklenir.',
      icon: Sliders,
      color: 'border-slate-200 hover:border-purple-300 bg-white'
    },
    {
      id: 'due_date_approaching',
      title: 'Teslim Tarihi Yaklaştığında',
      desc: 'Planlanan bitiş süresine (due date) belirtilen eşik değer kadar kaldığında tetiklenir.',
      icon: Clock,
      color: 'border-slate-200 hover:border-rose-300 bg-white'
    },
    {
      id: 'item_stale',
      title: 'İş Güncellenmediğinde / Stale',
      desc: 'Herhangi bir görev uzun süre güncellenmeyip hareketsiz kaldığında tetiklenir.',
      icon: AlertCircle,
      color: 'border-slate-200 hover:border-amber-300 bg-white'
    },
    {
      id: 'work_item_completed',
      title: 'İş Öğesi Tamamlandığında',
      desc: 'Herhangi bir backlog görevi "done" (tamamlandı) durumuna çekildiğinde tetiklenir.',
      icon: CheckSquare,
      color: 'border-slate-200 hover:border-green-300 bg-white'
    },
    {
      id: 'priority_changed',
      title: 'Görev Önceliği Değiştiğinde',
      desc: 'Kayıtlı bir iş öğesinin aciliyet öncelik derecesi güncellendiğinde tetiklenir.',
      icon: AlertCircle,
      color: 'border-slate-200 hover:border-amber-300 bg-white'
    }
  ];

  const actionsList = [
    {
      id: 'send_slack_notification',
      title: 'Slack Bildirimi Gönder',
      desc: 'Entegre edilmiş Slack kanalına özel şablonlu mesaj veya sistem uyarısı atar.',
      icon: Send,
      color: 'border-slate-100 hover:border-cyan-300'
    },
    {
      id: 'assign_to_pm',
      title: 'Proje Yöneticisi Ata',
      desc: 'Görevi otomatik olarak PM "Ahsen Dinler" kullanıcısına zimmetler.',
      icon: UserPlus,
      color: 'border-slate-100 hover:border-teal-300'
    },
    {
      id: 'add_label_urgent',
      title: '\'Kritik\' Etiketi İliştir',
      desc: 'Görsel etiketleme için göreve otomatik "Kritik" etiketi basar.',
      icon: Tag,
      color: 'border-slate-100 hover:border-amber-300'
    },
    {
      id: 'change_state_to_review',
      title: 'QA / Review Aşamasına Al',
      desc: 'İşin durumunu "QA/Review" (review) durumuna otomatik olarak günceller.',
      icon: Sliders,
      color: 'border-slate-100 hover:border-purple-300'
    },
    {
      id: 'move_to_next_cycle',
      title: 'Sonraki Sprint\'e Taşı',
      desc: 'Görevi aktif sprintten çıkarıp gelecek dönem planlamasına aktarır.',
      icon: Repeat,
      color: 'border-slate-100 hover:border-indigo-300'
    },
    {
      id: 'convert_to_work_item',
      title: 'İş Öğesine Dönüştür (Intake)',
      desc: 'Gelen talebi kabul edip onaylanmış iş öğesi olarak backlog\'a ekler.',
      icon: CheckSquare,
      color: 'border-slate-100 hover:border-green-300'
    }
  ];

  const getConditionsForTrigger = (triggerId) => {
    switch (triggerId) {
      case 'request_created':
        return [
          { id: 'requester_role_is_guest', label: 'Talep eden MİSAFİR ise', desc: 'Dış portal üzerinden gelen misafir kullanıcı istekleri.' }
        ];
      case 'work_item_created':
      case 'state_changed':
      case 'item_stale':
      case 'work_item_completed':
      case 'priority_changed':
        return [
          { id: 'item_priority_is_high', label: 'İş öğesi önceliği YÜKSEK ise', desc: 'İş öğesi aciliyet derecesi HIGH veya URGENT olarak belirlenmişse.' },
          { id: 'assignee_empty', label: 'Atanan kişi boş ise', desc: 'Görevde henüz herhangi bir sorumlu atanmamışsa.' },
          { id: 'state_blocked', label: 'Durum ENGELLENDİ (Blocked) ise', desc: 'Görevin durumu blocked/engellendi olarak işaretlendiyse.' }
        ];
      case 'due_date_approaching':
        return [
          { id: 'days_remaining_less_than_3', label: 'Kalan gün sayısı 3\'ten az ise', desc: 'Teslim tarihine 72 saatten az süre kaldıysa tetiklenir.' }
        ];
      default:
        return [];
    }
  };

  const handleToggleActive = (id) => {
    const rule = automations.find(a => a.id === id);
    if (rule) {
      const nextActiveState = !rule.active;
      dispatch(toggleAutomationActive({ id, active: nextActiveState }));
      triggerToast(
        `"${rule.title}" kuralı ${nextActiveState ? 'aktifleştirildi' : 'devre dışı bırakıldı'}.`,
        nextActiveState ? 'success' : 'info'
      );

      if (selectedRuleForTest && selectedRuleForTest.id === id) {
        setSelectedRuleForTest(prev => ({ ...prev, active: nextActiveState }));
      }
    }
  };

  const handleDeleteRule = (id) => {
    const rule = automations.find(a => a.id === id);
    dispatch(deleteAutomationRule(id));
    if (selectedRuleForTest && selectedRuleForTest.id === id) {
      setSelectedRuleForTest(null);
    }
    if (rule) {
      triggerToast(`"${rule.title}" kuralı başarıyla silindi.`, 'success');
    }
  };

  const handleSaveRule = () => {
    
    let errors = {};
    if (!ruleTitle.trim()) errors.title = 'Kural adı boş bırakılamaz.';
    if (!selectedAction) errors.action = 'Bir aksiyon işlemi seçmelisiniz.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    let finalActionParams = {};

    if (selectedAction === 'send_slack_notification') {
      finalActionParams = { channel: slackChannel };
    } else if (selectedAction === 'assign_to_pm') {
      const pm = people.find(p => p.id === assignedPmId) || people[0];
      finalActionParams = { pmId: assignedPmId, pmName: pm?.name };
    }

    dispatch(addAutomation({
      id: `rule-${Date.now()}`,
      projectId: selectedProjectId,
      title: ruleTitle.trim(),
      trigger: selectedTrigger,
      conditions: {
        [selectedCondition]: true
      },
      action: {
        type: selectedAction,
        params: finalActionParams
      },
      active: true
    }));

    triggerToast(`"${ruleTitle.trim()}" kuralı başarıyla oluşturuldu.`, 'success');

    setRuleTitle('');
    setSelectedTrigger('');
    setSelectedCondition('');
    setSelectedAction('');
    setFormErrors({});
    setCurrentStep(1);
    setIsCreating(false);
  };

  const handleFreezeOverdue = () => {
    
    const today = new Date('2026-07-10');
    const overdueTasks = workItems.filter(item => {
      if (item.projectId !== selectedProjectId) return false;
      if (item.status === 'done') return false;
      if (!item.dueDate) return false;

      let taskDateStr = item.dueDate;
      if (taskDateStr.includes('Tem')) taskDateStr = '2026-07-05';
      else if (taskDateStr.includes('Haz')) taskDateStr = '2026-06-24';
      else if (taskDateStr.includes('Eyl')) taskDateStr = '2026-09-06';
      else if (taskDateStr.includes('Ağu')) taskDateStr = '2026-08-20';

      const taskDate = new Date(taskDateStr);
      return taskDate < today;
    });

    if (overdueTasks.length === 0) {
      triggerToast('Geciken dondurulacak aktif iş bulunamadı.', 'info');
      return;
    }

    overdueTasks.forEach(task => {
      
      const newTitle = task.title.includes('donduruldu (admin)') ? task.title : `${task.title} - donduruldu (admin)`;
      dispatch(updateWorkItem({ id: task.id, title: newTitle, status: 'todo', isRunning: false }));
    });

    triggerToast(`${overdueTasks.length} adet gecikmiş aktif iş başarıyla durduruldu (Yapılacak aşamasına çekildi).`, 'success');
  };

  const handleGenerateAIReport = () => {
    const activeProject = projects.find(p => p.id === selectedProjectId);
    const today = new Date('2026-07-10');

    const projectTasks = workItems.filter(w => w.projectId === selectedProjectId);
    const overdueTasks = projectTasks.filter(item => {
      if (item.status === 'done') return false;
      if (!item.dueDate) return false;

      let taskDateStr = item.dueDate;
      if (taskDateStr.includes('Tem')) taskDateStr = '2026-07-05';
      else if (taskDateStr.includes('Haz')) taskDateStr = '2026-06-24';
      else if (taskDateStr.includes('Eyl')) taskDateStr = '2026-09-06';
      else if (taskDateStr.includes('Ağu')) taskDateStr = '2026-08-20';

      const taskDate = new Date(taskDateStr);
      return taskDate < today;
    });

    const reportContent = `Haftalık Yapay Zeka Durum Raporu - ${activeProject?.name || 'Proje'}
Bugünün Tarihi: 10 Temmuz 2026

Bu rapor AI Otomasyonu tarafından projedeki gecikmeleri izlemek amacıyla otomatik olarak üretilmiştir.

[GECİKME ANALİZİ]
Projeye ait toplam ${projectTasks.length} iş öğesi taranmıştır. Bu görevlerden ${overdueTasks.length} adedi gecikmiştir:

${overdueTasks.map((t, i) => `${i + 1}) #${t.key || t.id}: ${t.title} (Teslim: ${t.dueDate}, Sorumlu: ${people.find(p => p.id === t.assigneeId)?.name || 'Atanmamış'})`).join('\n') || 'Gecikmiş aktif görev bulunmamaktadır.'}

[ÖNERİLEN EYLEMLER]
1. PM Kuralı kapsamında teslim tarihi geçen aktif işler otomatik incelemeye sevk edilmelidir.
2. Geliştirici kapasiteleri göz önünde bulundurularak iş dağılımları gözden geçirilmelidir.`;

    const toAscii = (text) => {
      if (!text) return '';
      const mapping = {
        'ı': 'i', 'İ': 'I',
        'ş': 's', 'Ş': 'S',
        'ğ': 'g', 'Ğ': 'G',
        'ç': 'c', 'Ç': 'C',
        'ö': 'o', 'Ö': 'O',
        'ü': 'u', 'Ü': 'U'
      };
      return text.replace(/[ışğçöüİŞĞÇÖÜ]/g, match => mapping[match] || match);
    };

    const loadJsPDF = () => {
      return new Promise((resolve) => {
        if (window.jspdf) {
          resolve(window.jspdf);
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        script.onload = () => resolve(window.jspdf);
        document.head.appendChild(script);
      });
    };

    loadJsPDF().then((jspdf) => {
      const doc = new jspdf.jsPDF();

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text(toAscii("Haftalik Yapay Zeka Durum Raporu"), 20, 25);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(toAscii(`Rapor Tarihi: 10 Temmuz 2026`), 20, 32);
      doc.text(toAscii(`Proje: ${activeProject?.name || 'Proje'}`), 20, 38);

      doc.line(20, 42, 190, 42);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(toAscii("1. GECIKME VE DURUM ANALIZI"), 20, 50);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(toAscii(`Projeye ait toplam ${projectTasks.length} adet gorev taranmistir.`), 20, 58);
      doc.text(toAscii(`Bu gorevlerden ${overdueTasks.length} adedi gecikmis durumdadir.`), 20, 64);

      let y = 72;
      if (overdueTasks.length > 0) {
        doc.setFont("helvetica", "bold");
        doc.text(toAscii("Geciken Gorevler Listesi:"), 20, y);
        y += 8;
        doc.setFont("helvetica", "normal");
        overdueTasks.forEach((t, index) => {
          const assignee = people.find(p => p.id === t.assigneeId)?.name || 'Atanmamis';
          const line = `${index + 1}) #${t.key || t.id}: ${t.title} (Teslim: ${t.dueDate}, Sorumlu: ${assignee})`;
          doc.text(toAscii(line), 25, y);
          y += 6;
        });
      } else {
        doc.text(toAscii("Gecikmis aktif gorev bulunmamaktadir."), 20, y);
        y += 8;
      }

      y += 6;
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(toAscii("2. ONERILEN EYLEMLER"), 20, y);
      y += 8;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(toAscii("1. Teslim tarihi gecen aktif isler otomatik olarak dondurulmalidir (Yapilacak statusune cekilmelidir)."), 20, y);
      y += 6;
      doc.text(toAscii("2. Geciken islerin sahiplerine otomatik uyarilar iletilmelidir."), 20, y);
      y += 6;
      doc.text(toAscii("3. Proje kaynak planlamasi ve gelistirici kapasiteleri gozden gecirilmelidir."), 20, y);

      doc.line(20, 270, 190, 270);
      doc.setFontSize(8);
      doc.text(toAscii("Bu rapor AI surec otomasyonu tarafindan otomatik olarak uretilmistir."), 20, 275);

      const pdfBlob = doc.output('blob');
      const url = URL.createObjectURL(pdfBlob);
      setPdfBlobUrl(url);
      setShowPdfModal(true);

      dispatch(createDocAsync({
        projectId: selectedProjectId,
        title: `${activeProject?.name || 'Proje'} - AI Raporu (PDF)`,
        content: reportContent
      }));

      triggerToast('AI Durum Raporu (PDF) başarıyla oluşturuldu.', 'success');
    });
  };

  const handleMyTasksToday = () => {
    if (currentUser) {
      navigate(`/is-ogeleri?assignee=${currentUser.id}`);
    } else {
      navigate('/is-ogeleri');
    }
  };

  const addLog = (message, type = 'info') => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSimulationLogs(prev => [...prev, { time, message, type }]);
  };

  const runTestSimulation = () => {
    if (!selectedRuleForTest || !selectedWorkItem) {
      triggerToast('Lütfen test edilecek bir kural ve görev seçin.', 'warning');
      return;
    }

    setIsSimulating(true);
    setSimulationLogs([]);
    setTriggerResult('Değerlendiriliyor...');
    setConditionResult('Değerlendiriliyor...');
    setActionResult('Değerlendiriliyor...');
    setExecutionStatus('Çalışıyor...');

    addLog(`>>> SIMÜLASYON BAŞLATILDI: "${selectedRuleForTest.title}"`, 'info');

    setTimeout(() => {
      addLog(`[TETİKLEYİCİ] Olay algılandı: "${getTriggerLabel(selectedRuleForTest.trigger)}"`, 'process');

      let triggerOk = false;
      let triggerMsg = "";

      if (selectedRuleForTest.trigger === 'due_date_approaching') {
        triggerOk = !!selectedWorkItem.dueDate;
        triggerMsg = triggerOk ? "Görev bitiş tarihi mevcut." : "Görevde bitiş tarihi tanımlanmamış!";
      } else if (selectedRuleForTest.trigger === 'item_stale') {
        triggerOk = !!selectedWorkItem.lastUpdated;
        triggerMsg = triggerOk ? "Görev son güncelleme bilgisi mevcut." : "Görev son güncelleme bilgisi bulunamadı!";
      } else if (selectedRuleForTest.trigger === 'state_changed') {
        triggerOk = !!selectedWorkItem.status;
        triggerMsg = triggerOk ? "Görev durum bilgisi mevcut." : "Görev durum bilgisi bulunamadı!";
      } else {
        triggerOk = true;
        triggerMsg = "Tetikleyici olay algılandı.";
      }

      if (triggerOk) {
        setTriggerResult('✔ Tetikleyici Sağlandı');
        addLog(`[TETİKLEYİCİ BAŞARILI] ${triggerMsg}`, 'success');
      } else {
        setTriggerResult('✖ Tetikleyici Sağlanamadı');
        setConditionResult('✖ Atlandı');
        setActionResult('✖ Atlandı');
        setExecutionStatus('✖ Koşul Sağlanamadı');
        addLog(`[TETİKLEYİCİ BAŞARISIZ] ${triggerMsg}`, 'warning');
        setIsSimulating(false);
        triggerToast('Tetikleyici koşulu sağlanamadı.', 'warning');
        return;
      }

      setTimeout(() => {
        addLog(`[VERİ OKUMA] Görev bilgileri okunuyor...`, 'process');
        addLog(`  > Başlık: "${selectedWorkItem.title}"`, 'info');
        addLog(`  > Durum: "${selectedWorkItem.status}"`, 'info');
        addLog(`  > Öncelik: "${selectedWorkItem.priority}"`, 'info');
        addLog(`  > Bitiş Tarihi: "${selectedWorkItem.dueDate || 'Belirtilmemiş'}"`, 'info');
        addLog(`  > Son Güncelleme: "${selectedWorkItem.lastUpdated || 'Belirtilmemiş'}"`, 'info');

        let conditionOk = false;
        let reasons = [];
        const referenceDate = new Date('2026-07-10');

        const priorityUpper = selectedWorkItem.priority ? selectedWorkItem.priority.toUpperCase() : 'MEDIUM';
        const statusVal = selectedWorkItem.status;
        const taskTitle = selectedWorkItem.title || '';

        if (selectedRuleForTest.id === 'auto-p2-1') {
          const isHighPriority = priorityUpper === 'HIGH';
          const isNotDone = statusVal !== 'done';

          let isDueSoon = false;
          let daysDiff = 999;
          if (selectedWorkItem.dueDate) {
            const dueDate = new Date(selectedWorkItem.dueDate);
            const timeDiff = dueDate.getTime() - referenceDate.getTime();
            daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
            isDueSoon = daysDiff >= 0 && daysDiff <= 2;
          }

          conditionOk = isHighPriority && isNotDone && isDueSoon;
          reasons.push(`Öncelik Yüksek mi: ${isHighPriority ? 'Evet' : 'Hayır'}`);
          reasons.push(`Tamamlanmadı mı: ${isNotDone ? 'Evet' : 'Hayır'}`);
          reasons.push(`Kalan gün (${daysDiff}) <= 2 mi: ${isDueSoon ? 'Evet' : 'Hayır'}`);

        } else if (selectedRuleForTest.id === 'auto-p2-2') {
          const isInProgress = statusVal === 'in_progress';

          let isStale = false;
          let daysDiff = 0;
          if (selectedWorkItem.lastUpdated) {
            const lastUpdated = new Date(selectedWorkItem.lastUpdated);
            const timeDiff = referenceDate.getTime() - lastUpdated.getTime();
            daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));
            isStale = daysDiff > 5;
          }

          conditionOk = isInProgress && isStale;
          reasons.push(`Durum Devam Ediyor mu: ${isInProgress ? 'Evet' : 'Hayır'}`);
          reasons.push(`Son güncellemeden geçen gün (${daysDiff}) > 5 mi: ${isStale ? 'Evet' : 'Hayır'}`);

        } else if (selectedRuleForTest.id === 'auto-p2-3') {
          const isDone = statusVal === 'done';
          conditionOk = isDone;
          reasons.push(`Durum Tamamlandı mı: ${isDone ? 'Evet' : 'Hayır'}`);

        } else if (selectedRuleForTest.id === 'auto-p3-1') {
          const isHighPriority = priorityUpper === 'HIGH';
          const isTodo = statusVal === 'todo';

          let isDueSoon = false;
          let daysDiff = 999;
          if (selectedWorkItem.dueDate) {
            const dueDate = new Date(selectedWorkItem.dueDate);
            const timeDiff = dueDate.getTime() - referenceDate.getTime();
            daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
            isDueSoon = daysDiff >= 0 && daysDiff <= 2;
          }

          conditionOk = isHighPriority && isTodo && isDueSoon;
          reasons.push(`Öncelik Yüksek mi: ${isHighPriority ? 'Evet' : 'Hayır'}`);
          reasons.push(`Durum Yapılacak mı: ${isTodo ? 'Evet' : 'Hayır'}`);
          reasons.push(`Kalan gün (${daysDiff}) <= 2 mi: ${isDueSoon ? 'Evet' : 'Hayır'}`);

        } else if (selectedRuleForTest.id === 'auto-p3-2') {
          const isInProgress = statusVal === 'in_progress';

          let isStale = false;
          let daysDiff = 0;
          if (selectedWorkItem.lastUpdated) {
            const lastUpdated = new Date(selectedWorkItem.lastUpdated);
            const timeDiff = referenceDate.getTime() - lastUpdated.getTime();
            daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));
            isStale = daysDiff > 5;
          }

          conditionOk = isInProgress && isStale;
          reasons.push(`Durum Devam Ediyor mu: ${isInProgress ? 'Evet' : 'Hayır'}`);
          reasons.push(`Son güncellemeden geçen gün (${daysDiff}) > 5 mi: ${isStale ? 'Evet' : 'Hayır'}`);

        } else if (selectedRuleForTest.id === 'auto-p3-3') {
          const containsTasarim = taskTitle.toLowerCase().includes('tasarım');
          const isDone = statusVal === 'done';

          conditionOk = containsTasarim && isDone;
          reasons.push(`Başlık "Tasarım" içeriyor mu: ${containsTasarim ? 'Evet' : 'Hayır'}`);
          reasons.push(`Durum Tamamlandı mı: ${isDone ? 'Evet' : 'Hayır'}`);

        } else if (selectedRuleForTest.id === 'auto-p4-1') {
          const isDone = statusVal === 'done';
          const isHighPriority = priorityUpper === 'HIGH';

          conditionOk = isDone && isHighPriority;
          reasons.push(`Durum Tamamlandı mı: ${isDone ? 'Evet' : 'Hayır'}`);
          reasons.push(`Öncelik Yüksek mi: ${isHighPriority ? 'Evet' : 'Hayır'}`);

        } else if (selectedRuleForTest.id === 'auto-p4-2') {
          const containsOdeme = taskTitle.toLowerCase().includes('ödeme');
          const isDone = statusVal === 'done';

          conditionOk = containsOdeme && isDone;
          reasons.push(`Başlık "Ödeme" içeriyor mu: ${containsOdeme ? 'Evet' : 'Hayır'}`);
          reasons.push(`Durum Tamamlandı mı: ${isDone ? 'Evet' : 'Hayır'}`);

        } else if (selectedRuleForTest.id === 'auto-p4-3') {
          const containsMusteri = taskTitle.toLowerCase().includes('müşteri paneli');
          const isDone = statusVal === 'done';

          conditionOk = containsMusteri && isDone;
          reasons.push(`Başlık "Müşteri Paneli" içeriyor mu: ${containsMusteri ? 'Evet' : 'Hayır'}`);
          reasons.push(`Durum Tamamlandı mı: ${isDone ? 'Evet' : 'Hayır'}`);
        } else {
          conditionOk = true;
          reasons.push("Genel kural koşulları sağlandı.");
        }

        reasons.forEach(r => addLog(`[KOŞUL DEĞERLENDİRME] ${r}`, 'info'));

        if (conditionOk) {
          setConditionResult('✔ Koşul Sağlandı');
          addLog(`[KOŞUL BAŞARILI] Tüm kural koşulları sağlandı.`, 'success');
        } else {
          setConditionResult('✖ Koşul Sağlanamadı');
          setActionResult('✖ Atlandı');
          setExecutionStatus('✖ Koşul Sağlanamadı');
          addLog(`[KOŞUL BAŞARISIZ] Kural koşulları karşılanmadı!`, 'warning');
          setIsSimulating(false);
          triggerToast('Otomasyon koşulları sağlanamadı.', 'warning');
          return;
        }

        setTimeout(() => {
          addLog(`[EYLEM YÜRÜTÜLÜYOR] Eylem tipi çözümlendi: "${getActionLabel(selectedRuleForTest.action?.type || selectedRuleForTest.action, selectedRuleForTest)}"`, 'process');

          let actionMsg = "";
          if (selectedRuleForTest.id === 'auto-p2-1') {
            actionMsg = `Project Manager (PM) için e-posta ve push bildirimi kuyruğa eklendi.`;
          } else if (selectedRuleForTest.id === 'auto-p2-2') {
            actionMsg = `Göreve "STALE" etiketi iliştirildi ve PM'e Slack kanalı üzerinden bildirim tetiklendi.`;
          } else if (selectedRuleForTest.id === 'auto-p2-3') {
            actionMsg = `Yönetici inceleme ataması yapıldı, görev altına yorum yazıldı: "Review bekleniyor."`;
          } else if (selectedRuleForTest.id === 'auto-p3-1') {
            actionMsg = `Görevin atanan kişisine ve PM'e acil teslim uyarısı iletildi.`;
          } else if (selectedRuleForTest.id === 'auto-p3-2') {
            actionMsg = `Göreve "STALE" etiketi basıldı, PM'e bildirim atıldı, yorum eklendi: "Görev gecikmiştir."`;
          } else if (selectedRuleForTest.id === 'auto-p3-3') {
            actionMsg = `Göreve "Review" etiketi iliştirildi, yorum yazıldı: "Tasarım tamamlandı. Geliştirmeye geçilebilir."`;
          } else if (selectedRuleForTest.id === 'auto-p4-1') {
            actionMsg = `Göreve "QA Review" etiketi iliştirildi, PM'e raporlandı ve yorum girildi: "Görev tamamlandı. QA doğrulaması bekleniyor."`;
          } else if (selectedRuleForTest.id === 'auto-p4-2') {
            actionMsg = `Göreve "Release Ready" etiketi eklendi ve sürüm yöneticisine bildirim gönderildi.`;
          } else if (selectedRuleForTest.id === 'auto-p4-3') {
            actionMsg = `Göreve "Documentation Required" etiketi atandı, yorum yazıldı: "Lütfen kullanıcı dokümantasyonunu güncelleyin."`;
          } else {
            actionMsg = `Belirlenen otomasyon eylemleri simüle edildi.`;
          }

          setActionResult('✔ Eylemler Simüle Edildi');
          addLog(`[EYLEM BAŞARILI] ${actionMsg}`, 'success');

          setTimeout(() => {
            addLog(`>>> SIMÜLASYON BAŞARIYLA TAMAMLANDI.`, 'success');
            setExecutionStatus('✔ Otomasyon başarıyla yürütüldü');
            setIsSimulating(false);
            triggerToast(`"${selectedRuleForTest.title}" simülasyonu başarıyla tamamlandı.`, 'success');
          }, 800);
        }, 1200);

      }, 1200);

    }, 800);
  };

  return (
    <div className="view-container relative pb-10">
      
      <div className="flex justify-between items-center mb-6">
        <div className="text-left">
          <h2 className="text-xl font-bold text-brand-blue flex items-center gap-2">
            <Zap size={20} className="text-brand-teal fill-brand-teal/10" />
            <span>Süreç Otomasyon Motoru</span>
          </h2>
          <p className="text-xs text-slate-400">
            Seçili Proje: <span className="font-bold text-brand-teal">{projects.find(p => p.id === selectedProjectId)?.name || 'Proje Seçilmedi'}</span>
          </p>
        </div>

        {!isCreating && (
          <button
            onClick={() => {
              setIsCreating(true);
              setCurrentStep(1);
            }}
            className="premium-btn text-xs py-2 shadow-sm"
          >
            <Plus size={14} />
            <span>Yeni Kural Oluştur</span>
          </button>
        )}
      </div>

      {!isCreating ? (
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          <div className="lg:col-span-3 flex flex-col gap-4">
            
            <div className="flex flex-col gap-3">
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-left">
                <h3 className="text-xs font-bold text-brand-blue uppercase tracking-wider mb-1">PROJELER</h3>
                <p className="text-[10px] text-slate-400 font-light font-mono">Bugün: 10 Temmuz 2026</p>
              </div>

              <div className="flex flex-col gap-2">
                {projects.map((proj) => {
                  const isSelected = selectedProjectId === proj.id;
                  const projectRulesCount = automations.filter(a => a.projectId === proj.id).length;

                  return (
                    <div
                      key={proj.id}
                      onClick={() => setSelectedProjectId(proj.id)}
                      className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer text-left relative flex flex-col gap-1.5 ${isSelected
                        ? 'bg-slate-50 border-brand-teal shadow-xs'
                        : 'bg-white border-slate-100 hover:border-slate-200'
                        }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white"
                            style={{ backgroundColor: proj.color || '#3b82f6' }}
                          >
                            {proj.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{proj.name}</span>
                        </div>
                        <span className="bg-slate-100 text-slate-500 text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                          {projectRulesCount} Kural
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm text-left flex flex-col gap-3">
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-amber-500 fill-amber-500/10" />
                  <span>Hızlı Kısayollar</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-light">Rol bazlı panel hızlı kısayol butonları.</p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={handleFreezeOverdue}
                  className="w-full text-left py-2 px-3 rounded-xl border border-rose-100 hover:border-rose-300 text-rose-600 bg-rose-50/20 text-[10.5px] font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Calendar size={13} />
                  <span>[Admin] Geciken İşleri Dondur</span>
                </button>

                <button
                  onClick={handleGenerateAIReport}
                  className="w-full text-left py-2 px-3 rounded-xl border border-amber-100 hover:border-amber-300 text-amber-600 bg-amber-50/20 text-[10.5px] font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles size={13} />
                  <span>[PM] AI Durum Raporu Üret</span>
                </button>

                <button
                  onClick={handleMyTasksToday}
                  className="w-full text-left py-2 px-3 rounded-xl border border-blue-100 hover:border-blue-300 text-blue-600 bg-blue-50/20 text-[10.5px] font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Search size={13} />
                  <span>[Member] Bugün Ne İşim Var?</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <AutomationList
              automations={filteredAutomations}
              selectedRuleForTest={selectedRuleForTest}
              onSelectRuleForTest={setSelectedRuleForTest}
              onToggleActive={handleToggleActive}
              onDeleteRule={handleDeleteRule}
              getTriggerLabel={getTriggerLabel}
              getConditionLabel={getConditionLabel}
              getActionLabel={getActionLabel}
              getActionIcon={getActionIcon}
            />
          </div>

          <div className="lg:col-span-4">
            <AutomationSimulator
              selectedRuleForTest={selectedRuleForTest}
              selectedWorkItem={selectedWorkItem}
              setSelectedWorkItem={setSelectedWorkItem}
              projectTasks={workItems.filter(w => w.projectId === selectedProjectId)}
              triggerResult={triggerResult}
              conditionResult={conditionResult}
              actionResult={actionResult}
              executionStatus={executionStatus}
              isSimulating={isSimulating}
              simulationLogs={simulationLogs}
              consoleEndRef={consoleEndRef}
              onClearConsole={() => setSimulationLogs([])}
              onRunSimulation={runTestSimulation}
              getTriggerLabel={getTriggerLabel}
              workItems={workItems.filter(w => w.projectId === selectedProjectId)}
              requests={requests.filter(r => r.projectId === selectedProjectId)}
              selectedTargetItemId={selectedTargetItemId}
              setSelectedTargetItemId={setSelectedTargetItemId}
            />
          </div>
        </div>
      ) : (
        
        <CreateAutomationForm
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          setIsCreating={setIsCreating}
          selectedTrigger={selectedTrigger}
          setSelectedTrigger={setSelectedTrigger}
          selectedCondition={selectedCondition}
          setSelectedCondition={setSelectedCondition}
          selectedAction={selectedAction}
          setSelectedAction={setSelectedAction}
          ruleTitle={ruleTitle}
          setRuleTitle={setRuleTitle}
          slackChannel={slackChannel}
          setSlackChannel={setSlackChannel}
          assignedPmId={assignedPmId}
          setAssignedPmId={setAssignedPmId}
          people={people}
          formErrors={formErrors}
          setFormErrors={setFormErrors}
          triggersList={triggersList}
          actionsList={actionsList}
          getConditionsForTrigger={getConditionsForTrigger}
          onSaveRule={handleSaveRule}
        />
      )}

      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce flex items-center gap-3 px-4 py-3 rounded-2xl border bg-white/95 backdrop-blur-md shadow-2xl transition-all duration-300 max-w-sm pointer-events-auto">
          {toast.type === 'success' && (
            <div className="p-1 rounded-lg bg-emerald-50 text-emerald-500">
              <CheckCircle2 size={18} />
            </div>
          )}
          {toast.type === 'warning' && (
            <div className="p-1 rounded-lg bg-rose-50 text-rose-500">
              <XCircle size={18} />
            </div>
          )}
          {toast.type === 'info' && (
            <div className="p-1 rounded-lg bg-blue-50 text-blue-500">
              <Info size={18} />
            </div>
          )}
          <div className="flex flex-col text-left">
            <span className="text-[11px] font-bold text-slate-700">
              {toast.type === 'success' ? 'Başarılı' : toast.type === 'warning' ? 'Uyarı / Başarısız' : 'Bilgi'}
            </span>
            <span className="text-[10px] text-slate-500 font-medium leading-relaxed">{toast.message}</span>
          </div>
        </div>
      )}
      
      {showPdfModal && pdfBlobUrl && (
        <>
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] transition-opacity duration-300" onClick={() => setShowPdfModal(false)} />
          <div className="fixed inset-x-4 top-[10%] bottom-[10%] md:inset-x-20 md:top-[8%] md:bottom-[8%] lg:inset-x-40 bg-white rounded-3xl shadow-2xl z-[101] flex flex-col justify-between overflow-hidden animate-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="text-left">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="text-brand-teal" size={18} />
                  <span>AI Durum Raporu (PDF Önizleme)</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-light">Proje durum analizi ve geciken işler listesi.</p>
              </div>
              <button
                onClick={() => setShowPdfModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer border-none"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 bg-slate-100 p-4">
              <iframe
                src={pdfBlobUrl}
                className="w-full h-full border-none rounded-2xl shadow-sm"
                title="AI Rapor PDF"
              />
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
              <button
                onClick={() => setShowPdfModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition-all cursor-pointer bg-white"
              >
                Kapat
              </button>
              <a
                href={pdfBlobUrl}
                download="ai-durum-raporu.pdf"
                className="px-4 py-2 rounded-xl bg-brand-teal hover:bg-brand-teal/95 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Download size={13} />
                <span>PDF İndir</span>
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
