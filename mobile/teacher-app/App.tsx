import React, { useEffect } from 'react';
import { MobileHeader } from '../shared-components/MobileHeader';
import SyncEngine from '../shared-services/syncEngine';
import { registerForPushNotificationsAsync } from '../shared-services/pushNotifications';

export default function TeacherApp() {
    
    useEffect(() => {
        registerForPushNotificationsAsync();
        SyncEngine.flushQueue();
    }, []);

    return (
        <div style={styles.container}>
            <MobileHeader title="EduMentor Teacher" />
            <div style={styles.content}>
                <h2>Teacher Dashboard</h2>
                <div style={styles.card}>
                    <h3>Assignments to Grade</h3>
                    <p style={{fontSize: '24px', fontWeight: 'bold', color: '#dc2626'}}>14</p>
                </div>
                <div style={styles.card}>
                    <h3>Upcoming Live Class</h3>
                    <p>Physics 101 - 2:00 PM</p>
                    <button style={styles.primaryButton}>Start Meeting</button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { backgroundColor: '#f3f4f6', minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' },
    content: { padding: '16px' },
    card: { backgroundColor: '#fff', padding: '16px', borderRadius: '12px', marginBottom: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
    primaryButton: { marginTop: '12px', backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }
};
