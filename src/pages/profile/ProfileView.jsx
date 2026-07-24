import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile, logout } from '../../store/slices/authSlice';
import { updateMember, fetchPeople } from '../../store/slices/peopleSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';

import ProfileHeader from '../../components/profile/ProfileHeader';
import ProfileEditForm from '../../components/profile/ProfileEditForm';
import ProfileStats from '../../components/profile/ProfileStats';
import ProfilePermissions from '../../components/profile/ProfilePermissions';
import ProfileProjects from '../../components/profile/ProfileProjects';

export default function ProfileView() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchWorkItems());
    dispatch(fetchProjects());
    dispatch(fetchPeople());
  }, [dispatch]);

  const currentUser = useSelector((state) => state.auth.currentUser);
  const activeRole = useSelector((state) => state.auth.activeRole);
  const allWorkItems = useSelector((state) => state.workItems.list) || [];
  const allProjects = useSelector((state) => state.projects.list) || [];
  
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setAvatar(currentUser.avatar || '');
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const assignedItems = allWorkItems.filter(item => item.assigneeId === currentUser.id);
  const todoItems = assignedItems.filter(item => item.status === 'todo');
  const inProgressItems = assignedItems.filter(item => item.status === 'in_progress');
  const doneItems = assignedItems.filter(item => item.status === 'done');

  const completionRate = assignedItems.length > 0
    ? Math.round((doneItems.length / assignedItems.length) * 100)
    : 0;

  const userProjects = allProjects.filter(proj => proj.members && proj.members.includes(currentUser.id));

  const handleUpdate = (e) => {
    e.preventDefault();
    setError('');

    if (password !== '' || confirmPassword !== '') {
      if (password !== confirmPassword) {
        setError('Şifreler birbiriyle eşleşmiyor.');
        return;
      }
      if (password.length < 4) {
        setError('Şifre en az 4 karakterden oluşmalıdır.');
        return;
      }
    }

    const updatePayload = { name, email, avatar };
    if (password) {
      updatePayload.password = password;
    }

    dispatch(updateProfile(updatePayload));
    
    dispatch(updateMember({ id: currentUser.id, ...updatePayload }));

    setPassword('');
    setConfirmPassword('');
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
    }, 3000);
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="view-container">
      
      <ProfileHeader
        currentUser={currentUser}
        activeRole={activeRole}
        onLogout={handleLogout}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">

        <div className="lg:col-span-1 flex flex-col gap-6">
          <ProfileEditForm
            name={name}
            setName={setName}
            email={email}
            setEmail={setEmail}
            avatar={avatar}
            setAvatar={setAvatar}
            password={password}
            setPassword={setPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            error={error}
            isSuccess={isSuccess}
            onUpdate={handleUpdate}
          />

          <ProfileStats
            assignedItems={assignedItems}
            todoItems={todoItems}
            inProgressItems={inProgressItems}
            doneItems={doneItems}
            completionRate={completionRate}
          />
        </div>

        <div className="lg:col-span-2 flex flex-col gap-6">
          <ProfilePermissions activeRole={activeRole} />

          <ProfileProjects userProjects={userProjects} />
        </div>

      </div>
    </div>
  );
}
