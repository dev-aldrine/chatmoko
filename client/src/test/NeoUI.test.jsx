import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NeoButton, NeoCard, NeoBadge } from '../components/NeoUI';
import { Header } from '../components/Header';

describe('NeoUI Design System Components', () => {
  it('renders NeoButton with thick border and mechanical styling', () => {
    render(<NeoButton variant="accent">Click Me</NeoButton>);
    const btn = screen.getByRole('button', { name: /click me/i });
    expect(btn).toBeInTheDocument();
    expect(btn.className).toContain('neo-border');
    expect(btn.className).toContain('bg-neo-accent');
  });

  it('renders NeoCard with solid black shadow', () => {
    render(<NeoCard shadow="lg">Card Content</NeoCard>);
    const card = screen.getByText('Card Content');
    expect(card).toBeInTheDocument();
    expect(card.className).toContain('neo-shadow-lg');
  });

  it('renders NeoBadge with uppercase styling', () => {
    render(<NeoBadge variant="secondary">#GAMING</NeoBadge>);
    const badge = screen.getByText('#GAMING');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('uppercase');
  });

  it('renders Header with live online user count', () => {
    render(<Header onlineCount={1337} />);
    expect(screen.getByText(/1,337 ONLINE/i)).toBeInTheDocument();
    expect(screen.getByText(/CHAT/i)).toBeInTheDocument();
    expect(screen.getByText(/MOKO/i)).toBeInTheDocument();
  });
});
