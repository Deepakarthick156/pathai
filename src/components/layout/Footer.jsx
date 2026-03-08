import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-dark text-white pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row">
          {/* About Section */}
          <div className="col-md-4 mb-4">
            <h5 className="text-uppercase mb-4">PathAI</h5>
            <p>
              Your AI-powered career path assistant for learning coding and technology. 
              Get personalized learning paths based on your skills and goals.
            </p>
            <div className="d-flex gap-3">
              <a href="#" className="text-white text-decoration-none">
                <i className="bi bi-twitter fs-5"></i>
              </a>
              <a href="#" className="text-white text-decoration-none">
                <i className="bi bi-linkedin fs-5"></i>
              </a>
              <a href="#" className="text-white text-decoration-none">
                <i className="bi bi-github fs-5"></i>
              </a>
              <a href="#" className="text-white text-decoration-none">
                <i className="bi bi-youtube fs-5"></i>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-md-2 mb-4">
            <h5 className="text-uppercase mb-4">Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/" className="text-white-50 text-decoration-none hover-text-white">
                  Home
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/quiz" className="text-white-50 text-decoration-none hover-text-white">
                  Take Quiz
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/dashboard" className="text-white-50 text-decoration-none hover-text-white">
                  Dashboard
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/learning-path" className="text-white-50 text-decoration-none hover-text-white">
                  Learning Path
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="col-md-3 mb-4">
            <h5 className="text-uppercase mb-4">Resources</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <a href="#" className="text-white-50 text-decoration-none hover-text-white">
                  Blog
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-white-50 text-decoration-none hover-text-white">
                  Tutorials
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-white-50 text-decoration-none hover-text-white">
                  Documentation
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-white-50 text-decoration-none hover-text-white">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="col-md-3 mb-4">
            <h5 className="text-uppercase mb-4">Contact</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <i className="bi bi-envelope me-2"></i>
                <a href="mailto:support@pathai.com" className="text-white-50 text-decoration-none hover-text-white">
                  support@pathai.com
                </a>
              </li>
              <li className="mb-2">
                <i className="bi bi-telephone me-2"></i>
                <span className="text-white-50">+1 (555) 123-4567</span>
              </li>
              <li className="mb-2">
                <i className="bi bi-geo-alt me-2"></i>
                <span className="text-white-50">San Francisco, CA</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="row mt-3">
          <div className="col-md-8 mx-auto">
            <div className="input-group mb-3">
              <input 
                type="email" 
                className="form-control bg-dark text-white border-secondary" 
                placeholder="Subscribe to our newsletter"
                aria-label="Email address"
              />
              <button className="btn btn-primary" type="button">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <hr className="bg-secondary" />
        <div className="row">
          <div className="col-12 text-center">
            <p className="mb-0 text-white-50">
              © {new Date().getFullYear()} PathAI. All rights reserved. | 
              <a href="#" className="text-white-50 text-decoration-none ms-2 hover-text-white">Privacy Policy</a> | 
              <a href="#" className="text-white-50 text-decoration-none ms-2 hover-text-white">Terms of Service</a>
            </p>
          </div>
        </div>
      </div>

      {/* Add custom CSS for hover effect */}
      <style jsx>{`
        .hover-text-white:hover {
          color: white !important;
          transition: color 0.3s ease;
        }
      `}</style>
    </footer>
  );
};

export default Footer;