import React, { useEffect, useState } from 'react';
import { useIAM } from '../../../context/IAMContext';

const RoleManager = () => {
    const { roles, permissions, fetchRoles, fetchPermissions, createRole, error } = useIAM();
    
    const [isCreating, setIsCreating] = useState(false);
    const [roleName, setRoleName] = useState('');
    const [selectedPerms, setSelectedPerms] = useState([]);
    const [saving, setSaving] = useState(false);
    const [actionError, setActionError] = useState('');

    const safeRoles = Array.isArray(roles) ? roles : [];
    const safePermissions = Array.isArray(permissions) ? permissions : [];
    const permById = new Map(safePermissions.filter(p => p?._id).map(p => [p._id, p]));

    useEffect(() => {
        fetchRoles();
        fetchPermissions();
    }, [fetchRoles, fetchPermissions]);

    const handleTogglePerm = (permId) => {
        if (selectedPerms.includes(permId)) {
            setSelectedPerms(selectedPerms.filter(id => id !== permId));
        } else {
            setSelectedPerms([...selectedPerms, permId]);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setActionError('');
        setSaving(true);
        try {
            await createRole({ name: roleName.trim(), permissions: selectedPerms });
            setIsCreating(false);
            setRoleName('');
            setSelectedPerms([]);
        } catch (err) {
            setActionError(err?.response?.data?.message || err?.message || 'Failed to create role.');
        } finally {
            setSaving(false);
        }
    };

    // Group permissions by resource for the matrix UI
    const permMatrix = safePermissions.reduce((acc, perm) => {
        const resource = perm?.resource || 'general';
        if (!acc[resource]) acc[resource] = [];
        acc[resource].push(perm);
        return acc;
    }, {});

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Custom Roles & Permissions</h1>
                    <p className="text-gray-500 mt-1 text-sm">Define granular RBAC roles for your organization</p>
                </div>
                <button 
                    onClick={() => setIsCreating(!isCreating)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-semibold shadow-md transition text-sm"
                >
                    {isCreating ? 'Cancel' : '+ Create Role'}
                </button>
            </div>

            {(actionError || error) && (
                <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {actionError || error}
                </div>
            )}

            {isCreating && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 animate-fade-in">
                    <h2 className="font-bold text-gray-800 mb-4">New Custom Role</h2>
                    <form onSubmit={handleCreate} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Role Name</label>
                            <input 
                                type="text" 
                                required
                                value={roleName}
                                onChange={e => setRoleName(e.target.value)}
                                placeholder="E.g., Curriculum Designer"
                                className="w-full max-w-md border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">Permission Matrix</label>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {Object.entries(permMatrix).map(([resource, perms]) => (
                                    <div key={resource} className="border border-gray-100 rounded-lg overflow-hidden shadow-sm">
                                        <div className="bg-gray-50 px-3 py-2 border-b border-gray-100">
                                            <span className="font-bold text-gray-700 text-xs uppercase">{resource}</span>
                                        </div>
                                        <div className="p-3 space-y-2">
                                            {perms.map(p => (
                                                <label key={p._id} className="flex items-center space-x-2 text-sm text-gray-600 cursor-pointer hover:text-indigo-600">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedPerms.includes(p._id)}
                                                        onChange={() => handleTogglePerm(p._id)}
                                                        className="rounded text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                    <span>{p.action}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {safePermissions.length === 0 && <p className="text-sm text-gray-400 italic">No permissions defined in the system yet.</p>}
                        </div>

                        <button type="submit" disabled={saving || !roleName.trim()} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold text-sm disabled:opacity-60">
                            {saving ? 'Saving...' : 'Save Role'}
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left text-sm text-gray-500">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                        <tr>
                            <th className="px-6 py-4 border-b border-gray-100">Role Name</th>
                            <th className="px-6 py-4 border-b border-gray-100">System Role</th>
                            <th className="px-6 py-4 border-b border-gray-100">Permissions</th>
                            <th className="px-6 py-4 border-b border-gray-100 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {safeRoles.map((role, rIdx) => {
                            const rolePerms = Array.isArray(role.permissions) ? role.permissions : [];
                            return (
                                <tr key={role._id || rIdx} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 font-bold text-gray-900">{role.name}</td>
                                    <td className="px-6 py-4">
                                        {role.isSystem ? 
                                            <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-bold">Yes</span> : 
                                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs font-bold">Custom</span>
                                        }
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-wrap gap-1 max-w-xs">
                                            {rolePerms.slice(0, 3).map((p, pIdx) => {
                                                const resolved = typeof p === 'string' ? permById.get(p) : p;
                                                const label = resolved?.resource || resolved?.action
                                                    ? `${resolved.resource || 'resource'}:${resolved.action || 'action'}`
                                                    : String(p);
                                                const key = typeof p === 'string' ? p : (p?._id || pIdx);
                                                return (
                                                    <span key={key} className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] px-1.5 py-0.5 rounded font-medium">
                                                        {label}
                                                    </span>
                                                );
                                            })}
                                            {rolePerms.length > 3 && (
                                                <span className="text-xs text-gray-400 font-semibold self-center ml-1">+{rolePerms.length - 3} more</span>
                                            )}
                                            {rolePerms.length === 0 && <span className="text-gray-400 text-xs italic">No permissions</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button type="button" disabled title="Editing roles is not yet available" className="text-gray-400 font-semibold text-xs cursor-not-allowed">Edit</button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {safeRoles.length === 0 && <div className="p-8 text-center text-gray-500">No roles found.</div>}
            </div>
        </div>
    );
};

export default RoleManager;
