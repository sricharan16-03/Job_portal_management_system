import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <div className="footer-brand">Job<span>Portal</span></div>
            <p className="footer-tagline">
              Connecting ambitious students with<br />world-class employers. Your career starts here.
            </p>
          </div>
          <div className="footer-col">
            <h4>For Students</h4>
            <Link to="/jobs">Browse Jobs</Link>
            <Link to="/register">Create Profile</Link>
            <Link to="/dashboard">My Applications</Link>
          </div>
          <div className="footer-col">
            <h4>For Employers</h4>
            <Link to="/register">Post a Job</Link>
            <Link to="/dashboard">Manage Listings</Link>
            <Link to="/dashboard">View Applicants</Link>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <Link to="/">About Us</Link>
            <Link to="/">Contact</Link>
            <Link to="/">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
