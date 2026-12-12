import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MemoryLane from './MemoryLane.jsx';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

describe('Memory Lane controls', () => {
  it('slides a valid adjacent tile on tap and counts moves', async () => {
    render(<MemoryLane onCapture={vi.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: "Let's go" }));
    const board = document.querySelector('.puzzleBoard');
    const empty = screen.getByRole('button', { name: 'Empty slot' });
    const index = [...board.children].indexOf(empty), size = 3;
    const neighbor = [index - size, index + size, index - 1, index + 1].find((candidate) => candidate >= 0 && candidate < 9 && Math.abs(Math.floor(candidate / size) - Math.floor(index / size)) + Math.abs(candidate % size - index % size) === 1);
    fireEvent.click(board.children[neighbor]);
    expect(screen.getByText(/Moves:/)).toHaveTextContent('Moves: 1');
  });

  it('shows the empty-slot easter egg after five taps', async () => {
    render(<MemoryLane />);
    fireEvent.click(await screen.findByRole('button', { name: "Let's go" }));
    const empty = screen.getByRole('button', { name: 'Empty slot' });
    for (let i = 0; i < 5; i++) fireEvent.click(empty);
    expect(screen.getByRole('status')).toHaveTextContent(/empty spot has a secret/i);
  });
});
