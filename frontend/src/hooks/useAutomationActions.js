import { updateWorkItem } from '../store/slices/workItemsSlice';
import { createDocAsync } from '../store/slices/docsSlice';

export const useAutomationActions = ({
  workItems,
  selectedProjectId,
  projects,
  people,
  dispatch,
  triggerToast,
  setPdfBlobUrl,
  setShowPdfModal
}) => {

  const handleFreezeOverdue = () => {
    const today = new Date('2026-07-10');
    const overdueTasks = workItems.filter((item) => {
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
      if(triggerToast) triggerToast('Geciken dondurulacak aktif iş bulunamadı.', 'info');
      return;
    }

    overdueTasks.forEach((task) => {
      const newTitle = task.title.includes('donduruldu (admin)') ? task.title : `${task.title} - donduruldu (admin)`;
      dispatch(updateWorkItem({ id: task.id, title: newTitle, status: 'todo', isRunning: false }));
    });

    if(triggerToast) triggerToast(`${overdueTasks.length} adet gecikmiş aktif iş başarıyla durduruldu (Yapılacak aşamasına çekildi).`, 'success');
  };

  const handleGenerateAIReport = () => {
    const activeProject = projects.find((p) => p.id === selectedProjectId);
    const today = new Date('2026-07-10');

    const projectTasks = workItems.filter((w) => w.projectId === selectedProjectId);
    const overdueTasks = projectTasks.filter((item) => {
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

${overdueTasks.map((t, i) => `${i + 1}) #${t.key || t.id}: ${t.title} (Teslim: ${t.dueDate}, Sorumlu: ${people.find((p) => p.id === t.assigneeId)?.name || 'Atanmamış'})`).join('\n') || 'Gecikmiş aktif görev bulunmamaktadır.'}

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
      return text.replace(/[ışğçöüİŞĞÇÖÜ]/g, (match) => mapping[match] || match);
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
          const assignee = people.find((p) => p.id === t.assigneeId)?.name || 'Atanmamis';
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
      if(setPdfBlobUrl) setPdfBlobUrl(url);
      if(setShowPdfModal) setShowPdfModal(true);

      dispatch(createDocAsync({
        projectId: selectedProjectId,
        title: `${activeProject?.name || 'Proje'} - AI Raporu (PDF)`,
        content: reportContent
      }));

      if(triggerToast) triggerToast('AI Durum Raporu (PDF) başarıyla oluşturuldu.', 'success');
    });
  };

  return { handleFreezeOverdue, handleGenerateAIReport };
};
