import { render, screen } from '@testing-library/react';
import HomePage from '../app/page';

describe('HomePage', () => {
  it('renders the lab name', () => {
    render(<HomePage />);
    expect(screen.getByText('InquisLab')).toBeInTheDocument();
  });

  it('renders the core question', () => {
    render(<HomePage />);
    expect(screen.getByText('What does curiosity do to humanity?')).toBeInTheDocument();
  });

  it('renders the response line', () => {
    render(<HomePage />);
    expect(screen.getByText('It builds, questions, and redefines what’s possible.')).toBeInTheDocument();
  });

  it('renders the philosophy', () => {
    render(<HomePage />);
    expect(screen.getByText(/A relentless search for what/i)).toBeInTheDocument();
    expect(screen.getByText('matters')).toBeInTheDocument();
  });

  it('says what the company does and how to reach it', () => {
    render(<HomePage />);
    expect(screen.getByRole('heading', { name: 'What we do' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'admin@inquislab.com' })).toHaveAttribute('href', 'mailto:admin@inquislab.com');
  });
});
