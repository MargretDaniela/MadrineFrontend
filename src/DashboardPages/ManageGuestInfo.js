import React, { useEffect, useState, useCallback, memo } from 'react';
import '../styles/manageGuestInfo.css';
import { FaEdit, FaTrash, FaSave } from 'react-icons/fa';
import axiosWithAuth from '../components/UseRefreshTokens';

// const API_BASE = 'http://127.0.0.1:5000/api/v1/guest-info';
const API_BASE_URL = process.env.REACT_APP_API_URL;
// GuestInfoItem now tracks its own loading state for update
const GuestInfoItem = memo(({ item, deletingId, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: item.title, content: item.content });
  const [loadingUpdate, setLoadingUpdate] = useState(false);

  useEffect(() => {
    setEditForm({ title: item.title, content: item.content });
  }, [item.title, item.content]);

  const startEditing = () => setIsEditing(true);
  const cancelEditing = () => {
    setIsEditing(false);
    setEditForm({ title: item.title, content: item.content });
  };

  const handleSave = async () => {
    if (!editForm.title.trim() || !editForm.content.trim()) {
      alert('Both title and content are required');
      return;
    }
    setLoadingUpdate(true);
    try {
      await onUpdate(item.id, editForm);
      setIsEditing(false);
    } finally {
      setLoadingUpdate(false);
    }
  };

  return (
    <div className="guest-info-item">
      {isEditing ? (
        <>
          <input
            type="text"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            disabled={loadingUpdate}
          />
          <textarea
            value={editForm.content}
            onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
            disabled={loadingUpdate}
          />
          <button onClick={handleSave} disabled={loadingUpdate}>
            <FaSave /> Save
          </button>
          <button onClick={cancelEditing} disabled={loadingUpdate}>
            Cancel
          </button>
        </>
      ) : (
        <>
          <h5>{item.title}</h5>
          <p>{item.content}</p>
          <button onClick={startEditing} disabled={deletingId === item.id}>
            <FaEdit /> Edit
          </button>
          <button
            onClick={() => onDelete(item.id)}
            disabled={deletingId === item.id}
          >
            <FaTrash /> {deletingId === item.id ? 'Deleting...' : 'Delete'}
          </button>
        </>
      )}
    </div>
  );
});

const ManageGuestInfo = () => {
  const [guestInfo, setGuestInfo] = useState([]);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [error, setError] = useState('');
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const axiosAuth = axiosWithAuth();

  const fetchGuestInfo = useCallback(async () => {
    try {
      const response = await axiosAuth.get(`${API_BASE_URL}/`);
      setGuestInfo(response.data.guest_info);
      setError('');
    } catch (err) {
      setError('Failed to fetch guest info');
      console.error(err);
    }
  }, [axiosAuth]);

  useEffect(() => {
    fetchGuestInfo();
  }, [fetchGuestInfo]);

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('Both title and content are required');
      return;
    }

    setLoadingCreate(true);
    try {
      await axiosAuth.post(`${API_BASE_URL}/create`, formData);
      setFormData({ title: '', content: '' });
      setError('');
      await fetchGuestInfo();
    } catch (err) {
      setError('Failed to create guest info');
      console.error(err);
    } finally {
      setLoadingCreate(false);
    }
  };

  const handleUpdate = useCallback(
    async (id, updatedData) => {
      try {
        await axiosAuth.put(`${API_BASE_URL}/edit/${id}`, updatedData);
        setError('');
        await fetchGuestInfo();
      } catch (err) {
        setError('Failed to update guest info');
        console.error(err);
      }
    },
    [axiosAuth, fetchGuestInfo]
  );

  const handleDelete = useCallback(
    async (id) => {
      if (!window.confirm('Are you sure you want to delete this item?')) return;

      setDeletingId(id);
      try {
        await axiosAuth.delete(`${API_BASE_URL}/delete/${id}`);
        setError('');
        await fetchGuestInfo();
      } catch (err) {
        setError('Failed to delete guest info');
        console.error(err);
      } finally {
        setDeletingId(null);
      }
    },
    [axiosAuth, fetchGuestInfo]
  );

  return (
  
    <div className="guest-info-admin">
      <div style={{ backgroundColor: 'linear-gradient(to right, #D6A083, #F3D4A0)', padding: '2rem' }}>
      <h2>Manage Guest Info</h2>

      <div className="create-guest-info-form">
        <h4>Add New Guest Info</h4>
        <input
          type="text"
          placeholder="Enter title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          disabled={loadingCreate}
        />
        <textarea
          placeholder="Enter content"
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          disabled={loadingCreate}
        />
        <button onClick={handleCreate} disabled={loadingCreate}>
          {loadingCreate ? 'Creating...' : 'Create'}
        </button>
        {error && <p className="error">{error}</p>}
      </div>

      <div className="guest-info-list">
        <h4>All Guest Info</h4>
        {guestInfo.length === 0 ? (
          <p>No guest information found.</p>
        ) : (
          guestInfo.map((item) => (
            <GuestInfoItem
              key={item.id}
              item={item}
              deletingId={deletingId}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  </div> // ✅ closed outermost div
);

  
};

export default ManageGuestInfo;
