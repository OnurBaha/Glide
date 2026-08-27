import {
  Inbox,
  Plus,
  Sliders,
  Clock,
  AlertCircle,
  CheckSquare,
  Send,
  UserPlus,
  Tag,
  Repeat } from
'lucide-react';

export const triggersList = [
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
}];

export const actionsList = [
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
  desc: 'Görevi otomatik olarak PM "PM" kullanıcısına zimmetler.',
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
}];

export const getConditionsForTrigger = (triggerId) => {
  switch (triggerId) {
    case 'request_created':
      return [
      { id: 'requester_role_is_guest', label: 'Talep eden MİSAFİR ise', desc: 'Dış portal üzerinden gelen misafir kullanıcı istekleri.' }];

    case 'work_item_created':
    case 'state_changed':
    case 'item_stale':
    case 'work_item_completed':
    case 'priority_changed':
      return [
      { id: 'item_priority_is_high', label: 'İş öğesi önceliği YÜKSEK ise', desc: 'İş öğesi aciliyet derecesi HIGH veya URGENT olarak belirlenmişse.' },
      { id: 'assignee_empty', label: 'Atanan kişi boş ise', desc: 'Görevde henüz herhangi bir sorumlu atanmamışsa.' },
      { id: 'state_blocked', label: 'Durum ENGELLENDİ (Blocked) ise', desc: 'Görevin durumu blocked/engellendi olarak işaretlendiyse.' }];

    case 'due_date_approaching':
      return [
      { id: 'days_remaining_less_than_3', label: 'Kalan gün sayısı 3\'ten az ise', desc: 'Teslim tarihine 72 saatten az süre kaldıysa tetiklenir.' }];

    default:
      return [];
  }
};

export const parseActionRule = (rule) => {
  let parsedAction = rule.action;
  let actionDetail = '';

  if (rule.action && typeof rule.action === 'object') {
    parsedAction = rule.action.type;
    if (parsedAction === 'send_slack_notification') {
      actionDetail = rule.action.params?.channel || '#yazilim-ekibi';
    } else if (parsedAction === 'assign_to_pm') {
      actionDetail = rule.action.params?.pmName || 'PM (Belirtilmedi)';
    } else if (parsedAction === 'update_fields' && rule.action.params?.assigneeId === 'u-1') {
      actionDetail = 'Atanan Kullanıcı';
      parsedAction = 'assign_to_pm';
    } else if (parsedAction === 'change_state') {
      actionDetail = rule.action.params?.status === 'review' ? 'Durumu İncelemede' : rule.action.params?.status;
    } else if (parsedAction === 'add_labels') {
      actionDetail = rule.action.params?.labels?.join(', ') || '';
    } else if (parsedAction === 'convert_to_work_item') {
      actionDetail = 'Backlog';
    }
  } else {
    if (rule.action && rule.action.includes('slack')) {
      parsedAction = 'send_slack_notification';
      actionDetail = rule.actionParams?.channel || '#yazilim-ekibi';
    } else if (rule.action && rule.action.includes('pm')) {
      parsedAction = 'assign_to_pm';
      actionDetail = rule.actionParams?.pmName || 'PM';
    }
  }

  return { parsedAction, actionDetail };
};