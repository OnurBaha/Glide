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
