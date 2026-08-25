import React from 'react';

export const CourseCard = ({ title, instructor, progress, imageUrl, onPress }) => (
    <div onClick={onPress} style={styles.card}>
        <div style={{...styles.imageContainer, backgroundImage: `url(${imageUrl || 'https://via.placeholder.com/300x150'})`}} />
        
        <div style={styles.content}>
            <h3 style={styles.title}>{title}</h3>
            <p style={styles.instructor}>{instructor}</p>
            
            <div style={styles.progressContainer}>
                <div style={styles.progressBackground}>
                    <div style={{...styles.progressFill, width: `${progress}%`}} />
                </div>
                <span style={styles.progressText}>{progress}% Complete</span>
            </div>
        </div>
    </div>
);

const styles = {
    card: {
        backgroundColor: '#fff',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
        marginBottom: '16px',
        cursor: 'pointer',
    },
    imageContainer: {
        height: '140px',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
    },
    content: {
        padding: '16px',
    },
    title: {
        margin: '0 0 4px 0',
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#1f2937'
    },
    instructor: {
        margin: '0 0 12px 0',
        fontSize: '14px',
        color: '#6b7280'
    },
    progressContainer: {
        marginTop: '8px',
    },
    progressBackground: {
        height: '6px',
        backgroundColor: '#e5e7eb',
        borderRadius: '3px',
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#3b82f6',
    },
    progressText: {
        display: 'block',
        marginTop: '6px',
        fontSize: '12px',
        color: '#6b7280',
        textAlign: 'right'
    }
};
