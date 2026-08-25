import React, { useEffect } from 'react';
import { MobileHeader } from '../shared-components/MobileHeader';
import SyncEngine from '../shared-services/syncEngine';

export default function ParentApp() {
    
    useEffect(() => {
        SyncEngine.flushQueue();
    }, []);

    return (
        <div style={styles.container}>
            <MobileHeader title="EduMentor Parent" />
            <div style={styles.content}>
                <h2>Child Progress</h2>
                <div style={styles.card}>
                    <h3>Alex's Attendance</h3>
                    <p style={{color: '#16a34a', fontWeight: 'bold'}}>98% Present</p>
                </div>
                <div style={styles.card}>
                    <h3>Recent Grades</h3>
                    <p>Math Exam: A-</p>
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
