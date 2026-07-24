import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { UserPlus, CheckCircle2 } from 'lucide-react';
import { inviteMember, changeMemberRole, removeMember, fetchPeople } from '../../store/slices/peopleSlice';
import { updateProject, fetchProjects, addProjectMember, removeProjectMember } from '../../store/slices/projectsSlice';

import PeopleList from '../../components/people/PeopleList';
import PeopleDetails from '../../components/people/PeopleDetails';
import RbacMatrix from '../../components/people/RbacMatrix';
import InviteMemberModal from '../../components/people/InviteMemberModal';

const rolesList = [
  { 
    name: 'Admin', 
    label: 'Yönetici', 
    description: 'Tüm yetkilere sahiptir. Projeleri, kullanıcıları ve çalışma alanı ayarlarını yönetebilir.',
    colorClass: 'bg-rose-50 text-rose-700 border border-rose-100/50'
  },
  { 
    name: 'Project Manager', 
    label: 'Proje Yöneticisi', 
    description: 'Projeleri, iş öğelerini ve takvimleri yönetebilir. Kullanıcı ekleyebilir fakat yetki rollerini değiştiremez.',
    colorClass: 'bg-purple-50 text-purple-700 border border-purple-100/50'
  },
  { 
    name: 'Member', 
    label: 'Üye', 
    description: 'İş öğelerini görebilir, kendi görevlerini oluşturup güncelleyebilir ve yorum yapabilir.',
    colorClass: 'bg-teal-50 text-brand-teal border border-brand-teal/20'
  },
  { 
    name: 'Guest', 
    label: 'Misafir', 
    description: 'Yalnızca kendisine atanan veya paylaşılan iş öğelerini ve raporları görüntüleyebilir.',
    colorClass: 'bg-slate-50 text-slate-600 border border-slate-200'
  }
];

const permissionsMatrix = [
  {
    name: 'Proje Yönetimi',
    desc: 'Proje oluşturma, düzenleme ve projeleri silme.',
    roles: { Admin: true, 'Project Manager': true, Member: false, Guest: false }
  },
  {
    name: 'İş Öğesi Yönetimi',
    desc: 'İş öğesi ekleme, güncelleme, silme ve durum değiştirme.',
    roles: { Admin: true, 'Project Manager': true, Member: true, Guest: false }
  },
  {
    name: 'Kullanıcı Davet Etme',
    desc: 'Çalışma alanına yeni kullanıcı davet etme ve davetleri yönetme.',
    roles: { Admin: true, 'Project Manager': true, Member: false, Guest: false }
  },
  {
    name: 'Rol Yönetimi & RBAC',
    desc: 'Kullanıcıların erişim rollerini değiştirme ve yetki tanımlama.',
    roles: { Admin: true, 'Project Manager': false, Member: false, Guest: false }
  },
  {
    name: 'Raporlama & Analiz',
    desc: 'Proje ilerleme grafiklerini, CSV dışa aktarımlarını ve raporları görüntüleme.',
    roles: { Admin: true, 'Project Manager': true, Member: true, Guest: true }
  },
  {
    name: 'Entegrasyonlar & API',
    desc: 'Webhookları, canlı API anahtarlarını ve otomasyon kurallarını yönetme.',
    roles: { Admin: true, 'Project Manager': false, Member: false, Guest: false }
  },
  {
    name: 'Çalışma Alanı Ayarları',
    desc: 'Durumlar, etiketler ve genel çalışma alanı yapılandırmalarını düzenleme.',
    roles: { Admin: true, 'Project Manager': false, Member: false, Guest: false }
  }
];

export default function PeopleView() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchPeople());
    dispatch(fetchProjects());
  }, [dispatch]);
  
  const activeRole = useSelector((state) => state.auth.activeRole);
  const people = useSelector((state) => state.people.list);
  const rawProjects = useSelector((state) => state.projects.list);
  const currentUser = useSelector((state) => state.auth.currentUser) || people[0];
  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id);
    });
  }, [rawProjects, activeRole, currentUser]);
  
  const [selectedUserId, setSelectedUserId] = useState(people[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [inviteForm, setInviteForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Member',
    selectedProjects: []
  });

  const selectedUser = people.find(p => p.id === selectedUserId);

  const triggerToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  const getUserProjectsCount = (userId) => {
    const user = people.find(p => p.id === userId);
    if (user?.role === 'Admin') return rawProjects.length;
    return rawProjects.filter(p => p.members?.includes(userId)).length;
  };

  const ROLE_WEIGHTS = {
    'Admin': 1,
    'Project Manager': 2,
    'Member': 3,
    'Guest': 4
  };

  const filteredPeople = people
    .filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.email.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      
      const weightA = ROLE_WEIGHTS[a.role] || 99;
      const weightB = ROLE_WEIGHTS[b.role] || 99;
      if (weightA !== weightB) return weightA - weightB;

      const projA = getUserProjectsCount(a.id);
      const projB = getUserProjectsCount(b.id);
      return projB - projA;
    });

  const handleRoleChange = (userId, role) => {
    if (activeRole !== 'Admin') {
      triggerToast("Kullanıcı rollerini değiştirme yetkiniz bulunmamaktadır.", "warning");
      return;
    }
    dispatch(changeMemberRole({ id: userId, role }));
    triggerToast(`Kullanıcı rolü "${getRoleLabel(role)}" olarak güncellendi.`, 'success');
  };

  const handleToggleProjectAccess = (userId, projectId, hasAccess) => {
    const proj = projects.find(p => p.id === projectId);
    if (!proj) return;

    const userToChange = people.find(p => p.id === userId);
    if (activeRole === 'Project Manager' && (userToChange?.role === 'Admin' || userToChange?.role === 'Project Manager')) {
      triggerToast("Proje Yöneticisi, kendisinin veya diğer Proje Yöneticilerinin proje erişimlerini değiştiremez!", "warning");
      return;
    }

    if (hasAccess) {
      dispatch(removeProjectMember({ projectId, userId }));
    } else {
      dispatch(addProjectMember({ projectId, userId, role: userToChange?.role === 'Guest' ? 'guest' : 'developer' }));
    }

    triggerToast(
      hasAccess 
        ? `${proj.name} projesine erişim kaldırıldı.` 
        : `${proj.name} projesine erişim eklendi.`, 
      'info'
    );
  };

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    
    if (people.some(p => p.email.toLowerCase() === inviteForm.email.toLowerCase())) {
      triggerToast("Bu e-posta adresi zaten kullanımda!", "warning");
      return;
    }

    const newUserId = `usr-${Date.now()}`;
    const randomAvatars = [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=60'
    ];
    const avatar = randomAvatars[Math.floor(Math.random() * randomAvatars.length)];

    const newMemberPayload = {
      id: newUserId,
      name: inviteForm.name,
      email: inviteForm.email,
      password: inviteForm.password || 'password123',
      role: inviteForm.role,
      avatar
    };

    dispatch(inviteMember(newMemberPayload));

    inviteForm.selectedProjects.forEach(projId => {
      const proj = projects.find(p => p.id === projId);
      if (proj) {
        const updatedMembers = [...(proj.members || []), newUserId];
        dispatch(updateProject({ id: projId, members: updatedMembers }));
      }
    });

    setInviteForm({
      name: '',
      email: '',
      password: '',
      role: 'Member',
      selectedProjects: []
    });
    setIsInviteModalOpen(false);
    setSelectedUserId(newUserId);
    triggerToast(`${inviteForm.name} başarıyla davet edildi!`);
  };

  const handleRemoveMember = (userId) => {
    if (activeRole !== 'Admin') {
      triggerToast("Kullanıcı silme yetkiniz bulunmamaktadır.", "warning");
      return;
    }
    const user = people.find(p => p.id === userId);
    if (!user) return;

    if (userId === currentUser?.id) {
      triggerToast("Kendi hesabınızı silemezsiniz!", "warning");
      return;
    }

    projects.forEach(proj => {
      if (proj.members?.includes(userId)) {
        const updatedMembers = proj.members.filter(id => id !== userId);
        dispatch(updateProject({ id: proj.id, members: updatedMembers }));
      }
    });

    dispatch(removeMember(userId));

    if (selectedUserId === userId) {
      setSelectedUserId(people.find(p => p.id !== userId)?.id || null);
    }
    triggerToast(`${user.name} çalışma alanından çıkarıldı.`, 'info');
  };

  const getRoleLabel = (roleName) => {
    return rolesList.find(r => r.name === roleName)?.label || roleName;
  };

  const getRoleColor = (roleName) => {
    return rolesList.find(r => r.name === roleName)?.colorClass || 'bg-slate-50 text-slate-600 border border-slate-200';
  };

  return (
    <div className="view-container">
      
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce glass-panel px-4 py-3 rounded-xl border border-brand-teal/30 bg-white/95 shadow-xl flex items-center gap-2">
          <CheckCircle2 size={16} className="text-brand-teal" />
          <span className="text-xs font-semibold text-brand-blue">{toast.message}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div className="text-left">
          <h2 className="text-xl font-bold text-brand-blue">Çalışma Alanı Kişileri & Yetkileri</h2>
          <p className="text-xs text-slate-400">Rol tabanlı erişim kontrolünü (RBAC) yapılandırın, kullanıcı davet edin ve proje erişimlerini yönetin.</p>
        </div>

        <button 
          onClick={() => setIsInviteModalOpen(true)}
          className="premium-btn shrink-0"
        >
          <UserPlus size={14} />
          <span>Kullanıcı Davet Et</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        <div className="lg:col-span-2 flex flex-col gap-6">
          <PeopleList
            filteredPeople={filteredPeople}
            selectedUserId={selectedUserId}
            onSelectUser={setSelectedUserId}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            currentUser={currentUser}
            activeRole={activeRole}
            onRemoveMember={handleRemoveMember}
            getUserProjectsCount={getUserProjectsCount}
            getRoleLabel={getRoleLabel}
            getRoleColor={getRoleColor}
          />
        </div>

        <div className="lg:col-span-1">
          <PeopleDetails 
            selectedUser={selectedUser}
            projects={projects}
            rolesList={rolesList}
            activeRole={activeRole}
            currentUser={currentUser}
            onRoleChange={handleRoleChange}
            onToggleProjectAccess={handleToggleProjectAccess}
          />
        </div>
      </div>

      <RbacMatrix
        selectedUser={selectedUser}
        rolesList={rolesList}
        permissionsMatrix={permissionsMatrix}
        getRoleLabel={getRoleLabel}
      />

      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        onSubmit={handleInviteSubmit}
        inviteForm={inviteForm}
        setInviteForm={setInviteForm}
        rolesList={rolesList}
        projects={projects}
        activeRole={activeRole}
      />
    </div>
  );
}
