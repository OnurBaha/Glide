export const getStatusesWithColors = (workflowStates) => {
  if (!workflowStates) return [];
  
  return workflowStates.filter((s) => s.id !== 'backlog').map((s) => {
    const bgClass = s.color?.split(' ')[0] || 'bg-slate-500';
    let dotColor = bgClass;
    
    if (s.id === 'todo') dotColor = 'bg-cyan-500';
    else if (s.id === 'in_progress') dotColor = 'bg-amber-500';
    else if (s.id === 'done') dotColor = 'bg-emerald-500';
    else dotColor = bgClass.replace('-100', '-500');

    return {
      id: s.id,
      name: s.name,
      color: dotColor,
      bgLight: bgClass + '/30'
    };
  });
};
