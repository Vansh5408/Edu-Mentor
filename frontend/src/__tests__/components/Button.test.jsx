import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Button from '../../components/Button/Button';

describe('Button Component', () => {
  it('renders correctly with children', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('calls onClick handler when clicked', () => {
    let clicked = false;
    render(<Button onClick={() => clicked = true}>Submit</Button>);
    
    const btn = screen.getByRole('button', { name: /submit/i });
    fireEvent.click(btn);
    
    expect(clicked).toBe(true);
  });

  it('is disabled when isLoading is true', () => {
    render(<Button isLoading={true}>Processing</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(screen.getByRole('status')).toBeInTheDocument(); 
  });
});
