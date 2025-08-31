// NavbarLayout.js
import React from 'react';
import { Navbar, Nav } from 'react-bootstrap';
import { FaPhone, FaCalendarAlt } from 'react-icons/fa';
import { NavLink } from 'react-router-dom';  // ✅ use NavLink instead of Link
import '../App.css';
import '../styles/navbar.css'

const NavbarLayout = () => {
  return (
    <>
      <Navbar style={{ backgroundColor: '#800000' }} variant="light" className="justify-content-between px-5 fixed-navbar">
  <Nav.Link
    as={NavLink}
    to="/booking"
    className="d-flex align-items-center text-decoration-none"
    style={({ isActive }) => ({
      fontSize: 'larger',
      color: isActive ? '#F7E7A9' : 'white',
      backgroundColor: isActive ? '#800000' : 'transparent',
      borderRadius: '5px',
      padding: '5px 10px',
    })}
  >
    <FaCalendarAlt className="me-2" />
    Booking
  </Nav.Link>

  <Navbar.Brand className="mx-auto">
    <img
      src={require('../images/DinaApartmentsLogo.jpg')}
      alt="Dina Apartments Logo"
      height="60"
    />
  </Navbar.Brand>

  <Nav.Link
    as={NavLink}
    to="/contact"
    className="d-flex align-items-center text-decoration-none"
    style={({ isActive }) => ({
      fontSize: 'larger',
      color: isActive ? '#F7E7A9' : 'white',
      backgroundColor: isActive ? '#800000' : 'transparent',
      borderRadius: '5px',
      padding: '5px 10px',
    })}
  >
    <FaPhone className="me-2 icon-flip" />
    Contact
  </Nav.Link>
</Navbar>


      <Navbar style={{ backgroundColor: '#F7E7A9' }} variant="light" expand="md" className="fixed-navbar">
        <Nav className="mx-auto">
          <Nav.Link
             as={NavLink}
  to="/"
  className="mx-5"
  style={({ isActive }) => ({
    fontSize: 'larger',                // fixed style
    backgroundColor: isActive ? '#800000' : 'transparent',
    color: isActive ? '#F7E7A9' : 'black',
    borderRadius: '5px',
    padding: '5px 10px',
  })}
>
            Home
          </Nav.Link>

          <Nav.Link
            as={NavLink}
            to="/amenities"
            className="mx-5"
            style={({ isActive }) => ({
              fontSize: 'larger',
              backgroundColor: isActive ? '#800000' : 'transparent',
              color: isActive ? '#F7E7A9' : 'black',
              borderRadius: '5px',
              padding: '5px 10px',
            })}
          >
            Amenities
          </Nav.Link>

          <Nav.Link
            as={NavLink}
            to="/info"
            className="mx-4"
            style={({ isActive }) => ({
              fontSize: 'larger',
              backgroundColor: isActive ? '#800000' : 'transparent',
              color: isActive ? '#F7E7A9' : 'black',
              borderRadius: '5px',
              padding: '5px 10px',
            })}
          >
            Guest-Info
          </Nav.Link>

          <Nav.Link
            as={NavLink}
            to="/apartment-units"
            className="mx-5"
            style={({ isActive }) => ({
              fontSize: 'larger',
              backgroundColor: isActive ? '#800000' : 'transparent',
              color: isActive ? '#F7E7A9' : 'black',
              borderRadius: '5px',
              padding: '5px 10px',
            })}
          >
            Apartment Units
          </Nav.Link>

          {/* Uncomment if needed */}
          {/* <Nav.Link
            as={NavLink}
            to="/unit-visibility"
            className="mx-4"
            style={({ isActive }) => ({
              fontSize: 'larger',
              backgroundColor: isActive ? '#800000' : 'transparent',
              color: isActive ? '#F7E7A9' : 'black',
              borderRadius: '5px',
              padding: '5px 10px',
            })}
          >
            Unit Visibility
          </Nav.Link> */}

          <Nav.Link
            as={NavLink}
            to="/personal-bookings"
            className="mx-5"
            style={({ isActive }) => ({
              fontSize: 'larger',
              backgroundColor: isActive ? '#800000' : 'transparent',
              color: isActive ? '#F7E7A9' : 'black',
              borderRadius: '5px',
              padding: '5px 10px',
            })}
          >
            Personal bookings
          </Nav.Link>
        </Nav>
      </Navbar>
    </>
  );
};

export default NavbarLayout;
