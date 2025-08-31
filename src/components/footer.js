import React from 'react';
import {
  FaFacebookF,
  FaInstagram,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
} from 'react-icons/fa';

function Footer() {
  const footerStyle = {
    backgroundColor: '#800000',
    color: '#ffffff',
    marginTop: '0',
    padding: '2.5rem 1rem',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    textAlign: 'center',
  };

  const contentStyle = {
    display: 'flex',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    maxWidth: '900px',
    margin: 'auto',
    gap: '3rem',
  };

  const sectionStyle = {
    flex: '1 1 220px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    minWidth: '220px',
  };

  const headingStyle = {
    marginBottom: '1rem',
    fontWeight: '700',
    fontSize: '1.3rem',
    alignSelf: 'center',
    width: '100%',
    borderBottom: '1px solid #ffffff', // thinner and lighter color
    paddingBottom: '0.5rem',
    marginTop: 0,
  };

  const itemStyle = {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '0.75rem',
    fontSize: '1rem',
    width: '100%',
    color: '#ffffff',
  };

  const iconStyle = {
    marginRight: '0.6rem',
    minWidth: '20px',
  };

  const linkStyle = {
    color: '#ffffff',
    textDecoration: 'none',
    fontWeight: '600',
  };

  const bottomBarStyle = {
    marginTop: '2.5rem',
    fontSize: '0.85rem',
    color: '#ffffff',
  };

  return (
    <footer style={footerStyle}>
      <div style={contentStyle}>
        {/* Location & Contact */}
        <div style={sectionStyle}>
          <h4 style={headingStyle}>Contact Us</h4>

          <a
            href="https://www.google.com/maps/place/Ntinda,+Kampala,+Uganda"
            target="_blank"
            rel="noreferrer"
            style={{ ...itemStyle, ...linkStyle }}
            aria-label="Location - Ntinda, Kampala, Uganda"
          >
            <FaMapMarkerAlt style={{ ...iconStyle, color: '#ffffff' }} />
            Ntinda, Kampala, Uganda
          </a>

          <div style={itemStyle}>
            <FaPhoneAlt style={{ ...iconStyle, color: '#ffffff' }} />
            +256 200 905291
          </div>

          <div style={itemStyle}>
            <FaEnvelope style={{ ...iconStyle, color: '#0072C6' }} />
            <a href="mailto:dina.apts2@gmail.com" style={linkStyle}>
              dina.apts2@gmail.com
            </a>
          </div>
        </div>

        {/* Social Media */}
        <div style={sectionStyle}>
          <h4 style={headingStyle}>Follow Us</h4>

          <a
            href="https://www.facebook.com/DinaApartmentsKampala"
            target="_blank"
            rel="noreferrer"
            style={{ ...itemStyle, ...linkStyle }}
            aria-label="Facebook - Dina Apartments Kampala"
          >
            <FaFacebookF style={{ ...iconStyle, color: '#1877F2' }} />
            Dina Apartments Kampala
          </a>

          <a
            href="https://www.instagram.com/dina_apartments2"
            target="_blank"
            rel="noreferrer"
            style={{ ...itemStyle, ...linkStyle }}
            aria-label="Instagram - dina_apartments2"
          >
            <FaInstagram style={{ ...iconStyle, color: '#E4405F' }} />
            @dina_apartments2
          </a>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={bottomBarStyle}>
        &copy; {new Date().getFullYear()} Dina Apartments. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
