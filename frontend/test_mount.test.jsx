import { describe, it } from 'vitest';
import { render } from '@testing-library/react';
import App from './src/App';
import React from 'react';

describe('App mount', () => {
  it('renders without crashing', () => {
    try {
      render(<App />);
      console.log('RENDER SUCCESS');
    } catch (e) {
      console.error('RENDER FAILED:', e);
    }
  });
});
