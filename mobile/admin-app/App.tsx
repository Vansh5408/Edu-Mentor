import React, { useEffect } from 'react';
import { MobileHeader } from '../shared-components/MobileHeader';
import SyncEngine from '../shared-services/syncEngine';

export default function AdminApp() {
    
    useEffect(() => {
        SyncEngine.flushQueue();
    }, []);

    return (
        <div style={styles.container}>
            <MobileHeader title="EduMentor Admin" />
            <div style={styles.content}>
                <h2>Institute Overview</h2>
                <div style={styles.card}>
                    <h3>System Health</h3>
                    <p style={{color: '#16a34a', fontWeight: 'bold'}}>All Systems Operational</p>
                </div>
                <div style={styles.card}>
                    <h3>Pending Admissions</h3>
                    <p style={{fontSize: '24px', fontWeight: 'bold'}}>42</p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { backgroundColor: '#f3f4f6', minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' },
    content: { padding: '16px' },
    card: { backgroundColor: '#fff', padding: '16px', borderRadius: '12px', marginBottom: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }
};
