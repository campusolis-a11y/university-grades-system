import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    🎓 Universidad
                </Link>

                <ul className="navbar-menu">
                    <li><Link to="/" className="navbar-link">Dashboard</Link></li>
                    <li><Link to="/students" className="navbar-link">Estudiantes</Link></li>
                    <li><Link to="/teachers" className="navbar-link">Profesores</Link></li>
                    <li><Link to="/subjects" className="navbar-link">Asignaturas</Link></li>
                    <li><Link to="/grades" className="navbar-link">Calificaciones</Link></li>
                    <li><Link to="/reports" className="navbar-link">Reportes</Link></li>
                </ul>

                <div className="flex gap-1" style={{ alignItems: 'center' }}>
                    <span className="text-secondary" style={{ fontSize: '0.875rem' }}>
                        {user?.email}
                    </span>
                    <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                        Cerrar Sesión
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
