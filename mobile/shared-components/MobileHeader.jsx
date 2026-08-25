import React from 'react';



export const MobileHeader = ({ title, showBack = false, onBack }) => (
    <div style={styles.header}>
        {showBack && (
            <button onClick={onBack} style={styles.backButton}>
                ←
            </button>
        )}
        <div style={styles.title}>{title}</div>
        <div style={styles.rightAction}>
            {}
            <span>🔔</span>
        </div>
    </div>
);

const styles = {
    header: {
        height: 60,
        backgroundColor: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        borderBottom: '1px solid #e0e0e0',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    },
    title: {
        fontSize: '18px',
        fontWeight: 'bold',
        color: '#333',
    },
    backButton: {
        background: 'none',
        border: 'none',
        fontSize: '20px',
        cursor: 'pointer',
        padding: '8px'
    }
};
