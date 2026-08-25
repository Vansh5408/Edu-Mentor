import React, { useEffect } from 'react';
import { MobileHeader } from '../shared-components/MobileHeader';
import { CourseCard } from '../shared-components/CourseCard';
import SyncEngine from '../shared-services/syncEngine';
import { registerForPushNotificationsAsync } from '../shared-services/pushNotifications';

export default function StudentApp() {
    
    useEffect(() => {
        
        registerForPushNotificationsAsync();
        SyncEngine.flushQueue();
    }, []);

    return (
        <div style={styles.container}>
            <MobileHeader title="EduMentor Student" />
            
            <div style={styles.content}>
                <h2 style={styles.sectionTitle}>Continue Learning</h2>
                <CourseCard 
                    title="Advanced Calculus" 
                    instructor="Dr. Smith" 
                    progress={65} 
                    imageUrl="https://via.placeholder.com/400x200?text=Calculus"
                    onPress={() => console.log('Navigate to Course')}
                />
                
                <CourseCard 
                    title="Introduction to React Native" 
                    instructor="Sarah Developer" 
                    progress={22} 
                    imageUrl="https://via.placeholder.com/400x200?text=React+Native"
                    onPress={() => console.log('Navigate to Course')}
                />

                <div style={styles.actionCard}>
                    <h3>Ask AI Copilot</h3>
                    <p>Stuck on a math problem? Get instant help.</p>
                    <button style={styles.primaryButton}>Open Chat</button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        backgroundColor: '#f3f4f6',
        minHeight: '100vh',
        fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    content: {
        padding: '16px',
        paddingBottom: '80px'
    },
    sectionTitle: {
        fontSize: '20px',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: '#1f2937'
    },
    actionCard: {
        backgroundColor: '#e0e7ff',
        padding: '20px',
        borderRadius: '12px',
        marginTop: '24px',
        border: '1px solid #c7d2fe'
    },
    primaryButton: {
        marginTop: '12px',
        backgroundColor: '#4f46e5',
        color: 'white',
        border: 'none',
        padding: '10px 16px',
        borderRadius: '6px',
        fontWeight: 'bold',
        cursor: 'pointer'
    }
};
