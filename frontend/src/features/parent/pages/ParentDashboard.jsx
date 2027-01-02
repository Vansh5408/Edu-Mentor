import React, { useEffect, useState } from 'react';
import { useParent } from '../contexts/ParentContext';
import ChildOverview from './ChildOverview';
import { FiPlus, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const ParentDashboard = () => {
  const { childrenList, fetchChildren, handleSelectChild, selectedChild, linkChild } = useParent();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [showLink, setShowLink] = useState(false);
  const [linkForm, setLinkForm] = useState({ email: '', relation: 'Guardian' });

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  const handleLink = async (e) => {
    e.preventDefault();
    try {
      await linkChild(linkForm.email, linkForm.relation);
      setShowLink(false);
      alert('Child linked successfully!');
    } catch(err) {
      alert(err.response?.data?.message || 'Error linking child');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col print:hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h1 className="text-xl font-black text-gray-900 tracking-tight">Parent<span className="text-blue-600">Portal</span></h1>
          <button onClick={handleLogout} className="text-gray-400 hover:text-red-500"><FiLogOut /></button>
        </div>
        
        <div className="p-4">
          <button onClick={() => setShowLink(!showLink)} className="w-full bg-blue-50 text-blue-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-100 transition-colors">
            <FiPlus /> Link Student
          </button>
        </div>

        {showLink && (
          <div className="p-4 bg-gray-50 border-y border-gray-100">
            <form onSubmit={handleLink} className="space-y-3">
              <input type="email" placeholder="Student Email" required className="w-full p-2 border border-gray-200 rounded-lg text-sm" value={linkForm.email} onChange={e => setLinkForm({...linkForm, email: e.target.value})}/>
              <select className="w-full p-2 border border-gray-200 rounded-lg text-sm" value={linkForm.relation} onChange={e => setLinkForm({...linkForm, relation: e.target.value})}>
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Guardian">Guardian</option>
              </select>
              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg text-sm">Request Link</button>
            </form>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">My Children</h2>
          {childrenList.map(child => {
            const childName = child.fullName || child.name || 'Student';
            const childClass = child.classLevel || child.class || '—';
            return (
            <button 
              key={child._id}
              onClick={() => handleSelectChild(child)}
              className={`w-full text-left p-4 rounded-2xl flex items-center gap-4 transition-all ${selectedChild?._id === child._id ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-100 hover:bg-gray-50'}`}
            >
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-bold">
                {(child.fullName || child.name || '?').charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="font-bold truncate">{childName}</p>
                <p className={`text-xs truncate ${selectedChild?._id === child._id ? 'text-blue-200' : 'text-gray-400'}`}>Class {childClass}</p>
              </div>
            </button>
            );
          })}
          {childrenList.length === 0 && !showLink && (
            <div className="text-center text-gray-400 text-sm mt-8">No children linked yet.</div>
          )}
        </div>
      </div>

      {}
      <div className="flex-1 overflow-y-auto p-8">
        <ChildOverview />
      </div>
      
      {}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-container, .print-container * { visibility: visible; }
          .print-container { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default ParentDashboard;
