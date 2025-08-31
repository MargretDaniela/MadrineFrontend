// import React from 'react';
// import { Carousel } from 'react-bootstrap';
// import '../styles/LandingPage.css';
// import { useNavigate } from 'react-router-dom';

// import img1 from '../images/outsideApartment.jpg';
// import img2 from '../images/Corridor.jpeg';
// import img3 from '../images/A9.jpeg';
// import img4 from '../images/fountain.jpg';


// const LandingPage = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="landing-page">
//       <div className="carousel-wrapper">
//         <Carousel fade controls indicators pause={false} interval={5000}>
//           <Carousel.Item>
//             <img src={img1} alt="Outside Apartment" className="carousel-img" />
//             <Carousel.Caption>
//               <h2>Welcome to Dina Apartments</h2>
//               <br/><br/>
//               <p>More than a place to live, a place to belong.</p>
//               <br/><br/>
//               <button className="btn btn-danger" onClick={() => navigate('/booking')}>Book Now</button>
//             </Carousel.Caption>
//           </Carousel.Item>

//           <Carousel.Item>
//             <img src={img2} alt="Corridor" className="carousel-img" />
//             <Carousel.Caption>
//               <h2>Wrapped in warmth, filled with love.</h2>
//               <br/><br/>
//               <p>More than a place to live, a place to belong.</p>
//               <button className="btn btn-danger" onClick={() => navigate('/booking')}>Book Now</button>
//             </Carousel.Caption>
//           </Carousel.Item>

//           <Carousel.Item>
//             <img src={img3} alt="Living Room" className="carousel-img" />
//             <Carousel.Caption>
//               <h2>A space to bond, a room to breathe.</h2>
//               <br/><br/>
//               <p>More than a place to live, a place to belong.</p>
//               <button className="btn btn-danger" onClick={() => navigate('/booking')}>Book Now</button>
//             </Carousel.Caption>
//           </Carousel.Item>

//           <Carousel.Item>
//             <img src={img4} alt="Fountain" className="carousel-img" />
//             <Carousel.Caption>
//               <h2>Luxury that feels like second nature</h2>
//               <br/><br/>
//               <p>More than a place to live, a place to belong.</p>
//               <button className="btn btn-danger" onClick={() => navigate('/booking')}>Book Now</button>
//             </Carousel.Caption>
//           </Carousel.Item>
//         </Carousel>
//       </div>
//     </div>
//   );
// };

// export default LandingPage;


// // import React, { useEffect, useState } from 'react';
// // import { Carousel } from 'react-bootstrap';
// // import '../styles/LandingPage.css';
// // import { useNavigate } from 'react-router-dom';
// // import axios from 'axios';

// // const LandingPage = () => {
// //   const navigate = useNavigate();
// //   const [slides, setSlides] = useState([]);

// //   useEffect(() => {
// //     axios.get('${API_BASE_URL}/api/v1/landing-slides')
// //       .then(res => setSlides(res.data))
// //       .catch(err => console.error(err));
// //   }, []);

// //   return (
// //     <div className="landing-page">
// //       <div className="carousel-wrapper">
// //         <Carousel fade controls indicators pause={false} interval={5000}>
// //           {slides.map(slide => (
// //             <Carousel.Item key={slide.id}>
// //               <img src={slide.image_url} alt={slide.heading} className="carousel-img" />
// //               <Carousel.Caption>
// //                 <h2>{slide.heading}</h2>
// //                 <br/><br/>
// //                 <p>{slide.caption}</p>
// //                 <br/><br/>
// //                 {slide.button_text && (
// //                   <button
// //                     className="btn btn-danger"
// //                     onClick={() => navigate(slide.button_link || '/')}
// //                   >
// //                     {slide.button_text}
// //                   </button>
// //                 )}
// //               </Carousel.Caption>
// //             </Carousel.Item>
// //           ))}
// //         </Carousel>
// //       </div>
// //     </div>
// //   );
// // };

// // export default LandingPage;



import React, { useEffect, useState } from 'react';
import { Carousel } from 'react-bootstrap';
import '../styles/LandingPage.css';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL;
const LandingPage = () => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/v1/landing-slides/`)
      .then(res => {
        console.log("Slides fetched:", res.data); // Debug: check if all slides are returned
        setSlides(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching slides:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="landing-page-client">
        <p style={{ textAlign: "center", marginTop: "50px" }}>Loading slides...</p>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="landing-page-client">
        <p style={{ textAlign: "center", marginTop: "50px" }}>No slides available</p>
      </div>
    );
  }

  return (
    <div className="landing-page-client">
      <div className="carousel-wrapper">
        <Carousel controls indicators pause={false} interval={5000} fade>
          {slides.map(slide => (
            <Carousel.Item key={slide.id}>
              <img
                className="d-block w-100 carousel-image"
                src={slide.image_url}
                alt={slide.heading}
              />
              <Carousel.Caption className="carousel-caption-custom">
                {slide.heading && <h2>{slide.heading}</h2>}
                {slide.caption && <p>{slide.caption}</p>}
                {slide.button_text && (
                  <button
                    className="btn btn-danger"
                    onClick={() => navigate(slide.button_link || '/')}
                  >
                    {slide.button_text}
                  </button>
                )}
              </Carousel.Caption>
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    </div>
  );
};

export default LandingPage;

