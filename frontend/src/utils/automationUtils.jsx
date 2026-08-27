import React from 'react';
import { Send, Tag, UserPlus, Sliders, CheckSquare, Zap, Repeat } from 'lucide-react';

export const getTriggerLabel = (id) => {
  switch (id) {
    case 'request_created': return 'Yeni talep oluşturulduğunda';
    case 'work_item_created': return 'Yeni iş öğesi oluşturulduğunda';
    case 'state_changed': return 'İş durumu değiştiğinde';
    case 'due_date_approaching': return 'Bitiş tarihi yaklaştığında';
    case 'scheduled_check': return 'Zamanlanmış kontrol tetiklendiğinde';
    case 'work_item_updated': return 'İş öğesi güncellendiğinde';
    case 'item_stale': return 'Görev hareketsiz kaldığında (Stale)';
    case 'work_item_completed': return 'İş Öğesi Tamamlandığında';
    case 'priority_changed': return 'Görev Önceliği Değiştiğinde';
    default: return id;
  }
};

export const getConditionLabel = (id, rule) => {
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
    default:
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
};

export const getActionLabel = (id, rule) => {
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
    default:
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
};

export const getActionIcon = (id, rule) => {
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
    default:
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
};

export function getAutomationConditionKey(rule) {
  if (!rule) return '';
  if (rule.condition) return rule.condition;

  if (rule.conditions && typeof rule.conditions === 'object') {
    const keys = Object.keys(rule.conditions);
    if (keys.includes('title_or_desc_contains') || keys.includes('title_contains')) {
      return 'item_priority_is_high';
    }
    if (keys.includes('due_date_overdue')) {
      return 'days_remaining_less_than_3';
    }
    if (keys.includes('requester_role')) {
      return 'requester_role_is_guest';
    }
    if (keys.length > 0) {
      return keys[0];
    }
  }

  return '';
}

export function getAutomationActionType(action) {
  if (!action) return '';
  if (typeof action === 'object' && action.type) {
    return action.type;
  }
  return String(action);
}