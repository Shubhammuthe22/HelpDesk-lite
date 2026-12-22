import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Login from './Login.jsx';
import Tickets from './Tickets.jsx';
import './style.css';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const login = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };
  const logout = () => { localStorage.clear(); setUser(null); };
  return user ? <Tickets user={user} onLogout={logout} /> : <Login onLogin={login} />;
}

createRoot(document.getElementById('root')).render(<App />);
