import React, { useEffect, useState } from 'react';
// import { Carousel } from 'react-bootstrap';
import '../styles/adminLandingSlides.css';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
const API_BASE_URL = process.env.REACT_APP_API_URL;
const AdminManageLandingPage = () => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('adminToken');

  // form state
  const [formData, setFormData] = useState({
    heading: '',
    caption: '',
    button_text: '',
    button_link: '',
    image: null
  });

  // editing state
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = () => {
    axios.get(`${API_BASE_URL}/api/v1/landing-slides/`)
      .then(res => {
        setSlides(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching slides:", err);
        setLoading(false);
      });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setFormData({
      ...formData,
      image: e.target.files[0]
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("heading", formData.heading);
    data.append("caption", formData.caption);
    data.append("button_text", formData.button_text);
    data.append("button_link", formData.button_link);
    if (formData.image) {
      data.append("image", formData.image);
    }

    if (editingId) {
      axios.put(`${API_BASE_URL}/api/v1/landing-slides/${editingId}`, data, {
        headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "multipart/form-data"
  }
      })
        .then(res => {
          setSlides(slides.map(s => s.id === editingId ? res.data : s));
          resetForm();
        })
        .catch(err => console.error("Error updating slide:", err));
    } else {
      axios.post(`${API_BASE_URL}/api/v1/landing-slides/`, data, {
       headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "multipart/form-data"
  }
      })
        .then(res => {
          setSlides([...slides, res.data]);
          resetForm();
        })
        .catch(err => console.error("Error adding slide:", err));
    }
  };

  const handleEdit = (slide) => {
    setFormData({
      heading: slide.heading,
      caption: slide.caption,
      button_text: slide.button_text,
      button_link: slide.button_link,
      image: null // don't prefill image
    });
    setEditingId(slide.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this slide?")) return;

   axios.delete(`${API_BASE_URL}/api/v1/landing-slides/${id}`, {
  headers: {
    Authorization: `Bearer ${token}`
  }
})
      .then(() => {
        setSlides(slides.filter(s => s.id !== id));
      })
      .catch(err => console.error("Error deleting slide:", err));
  };

  const resetForm = () => {
    setFormData({ heading: '', caption: '', button_text: '', button_link: '', image: null });
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="landing-page-admin">
        <p style={{ textAlign: "center", marginTop: "50px" }}>Loading slides...</p>
      </div>
    );
  }

  return (
    <div className="landing-page-admin">
      {/* Add / Edit Slide Form */}
      <div className="form-wrapper" style={{ maxWidth: "600px", margin: "20px auto" }}>
        <h3 style={{ textAlign: "center" }}>
          {editingId ? "Edit Slide" : "Add New Slide"}
        </h3>
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <div className="form-group mb-3">
            <label>Heading</label>
            <input
              type="text"
              name="heading"
              value={formData.heading}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>
          <div className="form-group mb-3">
            <label>Caption</label>
            <textarea
              name="caption"
              value={formData.caption}
              onChange={handleChange}
              className="form-control"
              rows="3"
            />
          </div>
          <div className="form-group mb-3">
            <label>Upload Image {editingId && "(leave empty to keep current)"}</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
              className="form-control"
              required={!editingId}
            />
          </div>
          <div className="form-group mb-3">
            <label>Button Text</label>
            <input
              type="text"
              name="button_text"
              value={formData.button_text}
              onChange={handleChange}
              className="form-control"
            />
          </div>
          <div className="form-group mb-3">
            <label>Button Link</label>
            <input
              type="text"
              name="button_link"
              value={formData.button_link}
              onChange={handleChange}
              className="form-control"
            />
          </div>
          <button type="submit" className="btn btn-success w-100">
            {editingId ? "Update Slide" : "Add Slide"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-secondary w-100 mt-2"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Show slides as static cards instead of carousel */}
      {slides.length === 0 ? (
        <p style={{ textAlign: "center", marginTop: "20px" }}>No slides available</p>
      ) : (
        <div className="slides-container">
          {slides.map(slide => (
            <div key={slide.id} className="slide-card">
              <div className="image-overlay-container">
                <img src={slide.image_url} alt={slide.heading} className="landing-image" />
                <div className="overlay">
                  <h2>{slide.heading}</h2>
                  <p>{slide.caption}</p>
                  {slide.button_text && (
                    <button
                      className="btn btn-danger me-2"
                      onClick={() => navigate(slide.button_link || '/')}
                    >
                      {slide.button_text}
                    </button>
                  )}
                </div>
              </div>
              <div className="card-buttons">
                <button
                  className="btn btn-warning me-2"
                  onClick={() => handleEdit(slide)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-joy"
                  onClick={() => handleDelete(slide.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminManageLandingPage;
