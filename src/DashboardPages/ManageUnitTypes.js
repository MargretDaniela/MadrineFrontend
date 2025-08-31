// Your unchanged imports
import React, { useEffect, useState, useCallback } from 'react';
import { FaEdit, FaSave, FaTrash } from 'react-icons/fa';
import '../styles/manageUnitTypes.css';

// const API_BASE = 'http://127.0.0.1:5000';
const API_BASE_URL = process.env.REACT_APP_API_URL;
const ManageUnitTypes = () => {
  const [units, setUnits] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});
  const [newUnit, setNewUnit] = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  // const [ setNewGalleryImage] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  // const [ setNewGalleryPreview] = useState(null);
  


  const fetchUnits = useCallback(async () => {
    try {
      setLoading(true);
      const axiosAuth = (await import('../components/UseRefreshTokens')).default();
      const res = await axiosAuth.get(`${API_BASE_URL}/api/v1/unit-types/`);
      setUnits(res.data);
      setError('');
    } catch (error) {
      console.error('Error fetching unit types:', error);
      setError('Failed to fetch unit types');
    } finally {
      setLoading(false);
    }
  }, []);

  // const handleNewGalleryImageChange = (e) => {
  //   const file = e.target.files[0];
  //   if (file) {
  //     setNewGalleryImage(file);
  //     setNewGalleryPreview(URL.createObjectURL(file));
  //   }
  // };

const handleGalleryImageUpload = async () => {
  if (!selectedImage) return alert('Please select an image to upload.');

  const formData = new FormData();
  formData.append('image', selectedImage);

  try {
    const axiosAuth = (await import('../components/UseRefreshTokens')).default();
    await axiosAuth.post(`${API_BASE_URL}/api/v1/unit-types/gallery/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    alert('Image uploaded successfully!');
    setSelectedImage(null); // Clear input
    fetchGalleryImages();   // Refresh gallery
  } catch (err) {
    console.error('Upload failed:', err);
    alert('Failed to upload image.');
  }
};



  const fetchGalleryImages = useCallback(async () => {
  try {
    const axiosAuth = (await import('../components/UseRefreshTokens')).default();
    const res = await axiosAuth.get(`${API_BASE_URL}/api/v1/unit-types/gallery/`);
    console.log('Fetched gallery images:', res.data);

    // Use the array returned by your backend
    setGalleryImages(res.data.gallery_images || []);
  } catch (err) {
    console.error('Failed to fetch gallery images:', err);
  }
}, []);

  useEffect(() => {
    fetchUnits();
    fetchGalleryImages();
  }, [fetchUnits, fetchGalleryImages]);

  const handleEdit = (unit) => {
    setEditingId(unit.id);
    setFormData({ ...unit });
    setImagePreview(`${API_BASE_URL}/${unit.image}`);
  };

  const handleInputChange = (e, isNew = false) => {
    const { name, value, files } = e.target;

    if (isNew) {
      if (files && name === 'gallery_images') {
        setNewUnit((prev) => ({ ...prev, [name]: files }));
      } else if (name === 'image' && files.length > 0) {
        setNewUnit((prev) => ({ ...prev, image: files[0] }));
        setNewImagePreview(URL.createObjectURL(files[0]));
      } else {
        setNewUnit((prev) => ({ ...prev, [name]: value }));
      }
    } else {
      if (files && name === 'gallery_images') {
        setFormData((prev) => ({ ...prev, [name]: files }));
      } else if (name === 'image' && files.length > 0) {
        setFormData((prev) => ({ ...prev, image: files[0] }));
        setImagePreview(URL.createObjectURL(files[0]));
      } else {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
    }
  };

  const handleSave = async (id) => {
    try {
      setLoading(true);
      const axiosAuth = (await import('../components/UseRefreshTokens')).default();
      const form = new FormData();

      for (const key in formData) {
        if (key === 'gallery_images' && formData[key]?.length) {
          for (let file of formData[key]) {
            form.append('gallery_images', file);
          }
        } else if (formData[key]) {
          form.append(key, formData[key]);
        }
      }

      await axiosAuth.patch(`${API_BASE_URL}/api/v1/unit-types/${id}`, form, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setEditingId(null);
      setImagePreview(null);
      setError('');
      fetchUnits();
    } catch (error) {
      console.error('Error updating unit:', error);
      setError('Failed to update unit.');
      alert('Failed to update unit.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      setLoading(true);
      const axiosAuth = (await import('../components/UseRefreshTokens')).default();
      const form = new FormData();

      for (const key in newUnit) {
        if (key === 'gallery_images' && newUnit[key]?.length) {
          for (let file of newUnit[key]) {
            form.append('gallery_images', file);
          }
        } else if (newUnit[key]) {
          form.append(key, newUnit[key]);
        }
      }

      await axiosAuth.post(`${API_BASE_URL}/api/v1/unit-types/`, form, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setNewUnit({});
      setNewImagePreview(null);
      setError('');
      fetchUnits();
    } catch (error) {
      console.error('Error creating unit:', error);
      setError('Failed to create unit.');
      alert('Failed to create unit.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to archive (soft delete) this unit?')) return;

    try {
      setLoading(true);
      const axiosAuth = (await import('../components/UseRefreshTokens')).default();
      await axiosAuth.delete(`${API_BASE_URL}/api/v1/unit-types/${id}`);
      setError('');
      fetchUnits();
    } catch (error) {
      console.error('Delete failed:', error);
      setError('Failed to delete unit.');
    } finally {
      setLoading(false);
    }
  };

  const handleGalleryImageChange = async (newFile, oldFilename) => {
  if (!newFile || !oldFilename) return;

  try {
    const formData = new FormData();
    formData.append('image', newFile);
    formData.append('old_filename', oldFilename); // if your backend expects it

    const axiosAuth = (await import('../components/UseRefreshTokens')).default();
    await axiosAuth.put(`${API_BASE_URL}/api/v1/unit-types/gallery/${oldFilename}`, formData);
    fetchGalleryImages();
  } catch (err) {
    console.error('Failed to replace image:', err);
  }
};


  const handleGalleryImageDelete = async (filename) => {
  if (!window.confirm('Delete this image permanently?')) return;

  try {
    const axiosAuth = (await import('../components/UseRefreshTokens')).default();
    await axiosAuth.delete(`${API_BASE_URL}/api/v1/unit-types/gallery/${filename}`);
    fetchGalleryImages();
  } catch (err) {
    console.error('Failed to delete image:', err);
  }
};

  
  return (
    
  <div className="manage-units-container" style={{ textAlign: 'center' }}>
    <h1>Manage Unit Types</h1>

    {error && <p className="error">{error}</p>}

    {/* CREATE NEW UNIT */}
    <div className="unit-card create-card" style={{ textAlign: 'left' }}>
      <h4>Create New Unit Type</h4>
      <input type="text" name="name" placeholder="Name" value={newUnit.name || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <textarea name="description" placeholder="Description" value={newUnit.description || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="text" name="max_price_per_month" placeholder="Max price per month" value={newUnit.max_price_per_month || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="text" name="min_price_per_month" placeholder="Min price per month" value={newUnit.min_price_per_month || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="number" name="min_price_per_night" placeholder="Min price per night" value={newUnit.min_price_per_night || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="number" name="max_price_per_night" placeholder="Max price per night" value={newUnit.max_price_per_night || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="text" name="total_units" placeholder="Total units" value={newUnit.total_units || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="text" name="available_units" placeholder="Available units" value={newUnit.available_units || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="number" name="guests" placeholder="Guests" value={newUnit.guests || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="number" name="beds" placeholder="Beds" value={newUnit.beds || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input type="number" name="bathrooms" placeholder="Bathrooms" value={newUnit.bathrooms || ''} onChange={(e) => handleInputChange(e, true)} disabled={loading} />
      <input
          type="file"
          name="image"
          onChange={(e) => handleInputChange(e, true)}
          disabled={loading}
        />
        {newImagePreview && <img src={newImagePreview} className="preview-img" alt="preview" />}
        <button onClick={handleCreate} className="save-btn" disabled={loading}>
          <FaSave /> Create
        </button>
      </div>
    

    {/* EXISTING UNITS */}
    <div className="unit-list">
      {units.map((unit) => (
        <div key={unit.id} className="unit-card">
          {editingId === unit.id ? (
            <>
              <input type="text" name="name" value={formData.name || ''} onChange={handleInputChange} disabled={loading} />
              <textarea name="description" value={formData.description || ''} onChange={handleInputChange} disabled={loading} />
              <input type="text" name="max_price_per_month" value={formData.max_price_per_month || ''} onChange={handleInputChange} disabled={loading} />
              <input type="text" name="min_price_per_month" value={formData.min_price_per_month || ''} onChange={handleInputChange} disabled={loading} />
              <input type="number" name="min_price_per_night" value={formData.min_price_per_night || ''} onChange={handleInputChange} disabled={loading} />
              <input type="number" name="max_price_per_night" value={formData.max_price_per_night || ''} onChange={handleInputChange} disabled={loading} />
              <input type="text" name="total_units" value={formData.total_units || ''} onChange={handleInputChange} disabled={loading} />
              <input type="text" name="available_units" value={formData.available_units || ''} onChange={handleInputChange} disabled={loading} />
              <input type="number" name="guests" value={formData.guests || ''} onChange={handleInputChange} disabled={loading} />
              <input type="number" name="beds" value={formData.beds || ''} onChange={handleInputChange} disabled={loading} />
              <input type="number" name="bathrooms" value={formData.bathrooms || ''} onChange={handleInputChange} disabled={loading} />
              <input
                  type="file"
                  name="image"
                  onChange={handleInputChange}
                  disabled={loading}
                />
                {imagePreview && <img src={imagePreview} className="preview-img" alt="unit" />}
                <button onClick={() => handleSave(unit.id)} className="save-btn" disabled={loading}>
                  <FaSave /> Save
                </button>
            </>
          ) : (
            <>
              <h3>{unit.name}</h3>
              <p>{unit.description}</p>
              <p><strong>Monthly:</strong> {unit.min_price_per_month && unit.max_price_per_month ? `$${Number(unit.min_price_per_month).toLocaleString()} - $${Number(unit.max_price_per_month).toLocaleString()}` : 'Not set'}</p>
              <p><strong>Daily Rate:</strong> {unit.min_price_per_night != null && unit.max_price_per_night != null ? `$${Number(unit.min_price_per_night).toLocaleString()} - $${Number(unit.max_price_per_night).toLocaleString()}` : 'Not set'}</p>
              <p>{unit.available_units} / {unit.total_units} available</p>
              <p>{unit.guests} guests | {unit.beds} beds | {unit.bathrooms} bathrooms</p>
              {unit.image && <img src={`${API_BASE_URL}/${unit.image}`} alt={unit.name} />}
              {unit.gallery_images?.length > 0 && (
                <div className="gallery-preview">
                  {unit.gallery_images.map((img, idx) => (
                    <img key={idx} src={`${API_BASE_URL}/${img}`} alt={`gallery-${idx}`} style={{ width: '100px', margin: '5px' }} />
                  ))}
                </div>
              )}
              <div className="button-row">
                <button onClick={() => handleEdit(unit)} className="edit-btn" disabled={loading}><FaEdit /> Edit</button>
                <button onClick={() => handleDelete(unit.id)} className="delete-btn" disabled={loading}><FaTrash /> Delete</button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>


{/* Image gallery */}
 <h3 style={{ marginTop: '2rem' }}>Image Gallery</h3>

{/* Upload Section - Just one, above gallery */}
<div>
  <h3>Upload New Image</h3>
  <input
    type="file"
    accept="image/*"
    onChange={(e) => setSelectedImage(e.target.files[0])}
  />
  <button
    onClick={handleGalleryImageUpload}
    disabled={!selectedImage}
    style={{ marginLeft: '10px' }}
  >
    Upload Image
  </button>
</div>

{/* Image Gallery Grid */}
<div className="gallery-grid">
  {galleryImages.map((img) => (
    <div key={img} className="gallery-item">
      <img
        src={`${API_BASE_URL}/${img}`} alt="Gallery" className="gallery-thumb"
        
      />
      <div className="gallery-controls">
        <button
          className="edit-btn"
          onClick={() => document.getElementById(`edit-input-${img}`).click()}
        >
          Edit
        </button>
        <input
          type="file"
          id={`edit-input-${img}`}
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => handleGalleryImageChange(e.target.files[0], img)}
        />
        <button
          className="delete-btn"
          onClick={() => handleGalleryImageDelete(img)}
        >
          Delete
        </button>
      </div>
    </div>
  ))}
</div>

  </div>
);
}

export default ManageUnitTypes;
