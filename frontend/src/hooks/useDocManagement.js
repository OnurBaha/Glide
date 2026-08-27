import { useState, useMemo, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import {
  createDocAsync,
  updateDocAsync,
  deleteDocAsync
} from '../store/slices/docsSlice';

export function useDocManagement(docs = [], selectedProjectId) {
  const dispatch = useDispatch();

  const [activeDocId, setActiveDocId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const filteredDocs = useMemo(() => {
    return docs.filter((d) => {
      if (d.deleted || d.archived) return false;
      if (selectedProjectId && d.projectId !== selectedProjectId) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = d.title?.toLowerCase().includes(q);
        const contentMatch = d.content?.toLowerCase().includes(q);
        if (!titleMatch && !contentMatch) return false;
      }
      return true;
    });
  }, [docs, selectedProjectId, searchQuery]);

  const activeDoc = useMemo(() => {
    if (activeDocId) {
      return docs.find((d) => d.id === activeDocId) || filteredDocs[0] || null;
    }
    return filteredDocs[0] || null;
  }, [docs, activeDocId, filteredDocs]);

  const handleCreateDoc = useCallback(async (title = 'Yeni Doküman', projectId = 'proj-1') => {
    try {
      const newDoc = await dispatch(createDocAsync({
        title,
        content: '# Yeni Doküman\n\nYazmaya başlayın...',
        projectId
      })).unwrap();
      setActiveDocId(newDoc.id);
      setIsEditing(true);
      return newDoc;
    } catch (err) {
      console.error('Failed to create doc:', err);
    }
  }, [dispatch]);

  const handleUpdateDoc = useCallback(async (id, updates) => {
    try {
      await dispatch(updateDocAsync({ id, ...updates })).unwrap();
    } catch (err) {
      console.error('Failed to update doc:', err);
    }
  }, [dispatch]);

  const handleDeleteDoc = useCallback(async (id) => {
    try {
      await dispatch(deleteDocAsync(id)).unwrap();
      if (activeDocId === id) {
        setActiveDocId(null);
      }
    } catch (err) {
      console.error('Failed to delete doc:', err);
    }
  }, [dispatch, activeDocId]);

  return {
    activeDocId,
    setActiveDocId,
    searchQuery,
    setSearchQuery,
    isEditing,
    setIsEditing,
    filteredDocs,
    activeDoc,
    handleCreateDoc,
    handleUpdateDoc,
    handleDeleteDoc
  };
}
