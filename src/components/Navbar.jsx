import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Ticket, X } from 'lucide-react';
import { useAuth } from '../context/authContextValue';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  const renderLinks = () => {
    if (!user) {
      return (
        <>
          <NavLink to="/" end className={navClass} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/centres" className={navClass} onClick={closeMenu}>
            Browse Centres
          </NavLink>
          <NavLink to="/book" className={navClass} onClick={closeMenu}>
            Book Appointment
          </NavLink>
        </>
      );
    }

    if (user.role === 'ADMIN') {
      return (
        <>
          <NavLink to="/admin/dashboard" className={navClass} onClick={closeMenu}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/centres" className={navClass} onClick={closeMenu}>
            Manage Centres
          </NavLink>
          <NavLink to="/admin/services" className={navClass} onClick={closeMenu}>
            Manage Services
          </NavLink>
          <NavLink to="/admin/staff" className={navClass} onClick={closeMenu}>
            Manage Staff
          </NavLink>
          <NavLink to="/staff/queues" className={navClass} onClick={closeMenu}>
            Queues
          </NavLink>
        </>
      );
    }

    if (user.role === 'STAFF') {
      return (
        <>
          <NavLink to="/staff/dashboard" className={navClass} onClick={closeMenu}>
            Staff Dashboard
          </NavLink>
          <NavLink to="/staff/queues" className={navClass} onClick={closeMenu}>
            Queue Management
          </NavLink>
        </>
      );
    }

    return (
      <>
        <NavLink to="/customer/dashboard" className={navClass} onClick={closeMenu}>
          Dashboard
        </NavLink>
        <NavLink to="/centres" className={navClass} onClick={closeMenu}>
          Browse Centres
        </NavLink>
        <NavLink to="/book" className={navClass} onClick={closeMenu}>
          Book Appointment
        </NavLink>
        <NavLink to="/customer/appointments" className={navClass} onClick={closeMenu}>
          My Appointments
        </NavLink>
        <NavLink to="/queue-tracking" className={navClass} onClick={closeMenu}>
          Live Queue
        </NavLink>
      </>
    );
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark">
            <Ticket size={20} />
          </span>
          <span>QueueEase</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div
          className={`nav-collapse ${menuOpen ? 'open' : ''}`}
          style={{
            display: undefined,
            flex: 1,
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <nav className="nav-links" aria-label="Primary Navigation">
            {renderLinks()}
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <div className="user-pill">
                  <span style={{ fontWeight: 600 }}>{user.fullName}</span>
                  <span className="role-tag">{user.role}</span>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  <LogOut size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
