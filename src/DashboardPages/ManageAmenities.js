import React, { useEffect, useState, useCallback } from 'react';
import '../styles/manageAmenities.css';
import axiosWithAuth from '../components/UseRefreshTokens'; // ✅ Use your global token-aware instance

// const API_URL = 'http://127.0.0.1:5000/api/v1/amenities';
const API_BASE_URL = process.env.REACT_APP_API_URL;
const ICON_OPTIONS = [
  { value: '', label: 'Select icon' },
  { value: 'wifi', label: 'Wi-Fi' },
  { value: 'car', label: 'Car' },
  { value: 'generator', label: 'Generator' },
  { value: 'security', label: 'Security' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'bills', label: 'Utility Bills' },
  { value: 'swimming', label: 'Swimming Pool' },
  { value: 'restaurant', label: 'Restaurant / Meals' },
  { value: 'gym', label: 'Gym / Fitness' },
  { value: 'tv', label: 'Cable TV' },
  { value: 'roomservice', label: 'Room Service' },
  { value: 'ac', label: 'Air Conditioning' },
  { value: 'fan', label: 'Fan' },
  { value: 'safe', label: 'In-Room Safe' },
];

const ManageAmenities = () => {
  const [success, setSuccess] = useState('');
  const [amenities, setAmenities] = useState([]);
  const [formData, setFormData] = useState({ name: '', description: '', icon_url: '' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', icon_url: '' });
  const [error, setError] = useState('');

  const axiosAuth = axiosWithAuth(); // ✅ Uses sessionStorage & localStorage

  const fetchAmenities = useCallback(async () => {
    try {
      const res = await axiosAuth.get(`${API_BASE_URL}/`);
      setAmenities(res.data.amenities);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch amenities');
    }
  }, [axiosAuth]);

  useEffect(() => {
    fetchAmenities();
  }, [fetchAmenities]);

  const handleCreate = async () => {
    if (!formData.name || !formData.description) {
      setError('Name and description are required');
      return;
    }

    try {
      const response = await axiosAuth.post(`${API_BASE_URL}/create`, formData);

      if (response.status === 201) {
        setFormData({ name: '', description: '', icon_url: '' });
        setError('');
        setSuccess('Amenity created successfully!');
        fetchAmenities();
      } else {
        setSuccess('');
        setError('Failed to create amenity');
      }
    } catch (err) {
      console.error(err);
      setSuccess('');
      setError('Failed to create amenity');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this amenity?')) return;
    try {
      await axiosAuth.delete(`${API_BASE_URL}/delete/${id}`);
      fetchAmenities();
    } catch (err) {
      console.error(err);
      setError('Failed to delete amenity');
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      name: item.name,
      description: item.description,
      icon_url: item.icon_url || '',
    });
    setError('');
    setSuccess('');
  };

  const handleUpdate = async (id) => {
    if (!editForm.name || !editForm.description) {
      setError('Name and description are required');
      return;
    }

    try {
      const response = await axiosAuth.put(`${API_BASE_URL}/edit/${id}`, editForm);
      if (response.status === 200) {
        setEditForm({ name: '', description: '', icon_url: '' }); 
        setEditingId(null);
        setError('');
        setSuccess('Amenity updated successfully!');
        fetchAmenities();
      } 
    } catch (err) {
      console.error(err);
      setError('Failed to update amenity');
      setSuccess('');
    }
  };

  return (
    <div className="manage-amenities-container">
      <h2 style={{ textAlign: 'center' }}>Manage Amenities</h2>

      <div className="create-form">
        <h5>Add New Amenity</h5>
        <input
          type="text"
          placeholder="Amenity name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />

        <select
          value={formData.icon_url}
          onChange={(e) => setFormData({ ...formData, icon_url: e.target.value })}
        >
          {ICON_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <textarea
          placeholder="Amenity description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
        <button onClick={handleCreate} style={{backgroundColor:'green'}}>Create</button>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
      </div>

      <div className="amenities-list">
        <h2 style={{ textAlign: 'center' }}>All Amenities</h2>
        {amenities.map((item) => (
          <div key={item.id} className="amenity-item">
            {editingId === item.id ? (
              <>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />

                <select
                  value={editForm.icon_url}
                  onChange={(e) => setEditForm({ ...editForm, icon_url: e.target.value })}
                >
                  {ICON_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>

                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
                <button onClick={() => handleUpdate(item.id)} style={{backgroundColor: 'green'}}>Save</button>
                <button onClick={() => setEditingId(null)} style={{backgroundColor:'#800000'}}>Cancel</button>
              </>
            ) : (
              <>
                <h5>{item.name}</h5>
                <p>
                  <strong>Icon:</strong> {item.icon_url || 'None selected'}
                </p>
                <p>{item.description}</p>
                <button onClick={() => startEdit(item)} style={{backgroundColor:'#ffc107'}}> Edit</button>
                <button onClick={() => handleDelete(item.id)} style={{backgroundColor:'#800000'}}>Delete</button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageAmenities;
