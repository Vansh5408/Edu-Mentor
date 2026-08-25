import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiGrid, FiUsers, FiBook, FiCheckCircle, FiActivity, FiSettings, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';

const navItems = [
  { name: 'Overview', path: '/admin/dashboard', icon: <FiGrid /> },
  { name: 'Users', path: '/admin/users', icon: <FiUsers /> },
  { name: 'Course Approvals', path: '/admin/courses', icon: <FiCheckCircle /> },
  { name: 'Master Catalog', path: '/admin/catalog', icon: <FiBook /> },
  { name: 'Audit Logs', path: '/admin/audit-logs', icon: <FiActivity /> },
  { name: 'System Settings', path: '/admin/settings', icon: <FiSettings /> }
];

const AdminSidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 bg-[#0B0F19] text-gray-400 h-screen flex flex-col flex-shrink-0 border-r border-gray-800">
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-xl font-bold text-white tracking-wide">Edu<span className="text-red-500">Mentor</span></h2>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-bold">Admin Console</p>
      </div>

      <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === '/admin/dashboard'}
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                isActive 
                  ? 'bg-red-600/10 text-red-500 shadow-[inset_2px_0_0_0_#ef4444]' 
                  : 'hover:bg-gray-800/50 hover:text-white'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-gray-800 hover:text-white transition-all text-sm font-medium"
        >
          <FiLogOut />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
