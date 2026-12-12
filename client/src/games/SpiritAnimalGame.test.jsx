import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { birthday } from '../config/birthday.js';
import SpiritAnimalGame from './SpiritAnimalGame.jsx';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

describe('SpiritAnimalGame', () => {
  beforeEach(() => vi.spyOn(Math, 'random').mockReturnValue(0.99));

  it('renders five cards and reveals the selected animal text once', async () => {
    const onCapture = vi.fn();
    render(<SpiritAnimalGame onCapture={onCapture} />);
    const cards = screen.getAllByRole('button', { name: /Card \d of 5, face down/ });
    expect(cards).toHaveLength(5);
    fireEvent.click(cards[0].querySelector('.spiritQuestion'));
    expect(await screen.findByText('Your spirit animal is Sloth: Sleeps 14 hours, still tired', { selector: '.spiritLive' })).toBeInTheDocument();
    expect(onCapture).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('button').filter((button) => button.classList.contains('spiritCard')).every((button) => button.disabled)).toBe(true);
  });

  it('allows another pick without taking another photo', async () => {
    const onCapture = vi.fn();
    render(<SpiritAnimalGame onCapture={onCapture} />);
    fireEvent.click(screen.getAllByRole('button', { name: /Card \d of 5, face down/ })[0]);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Pick again' })).toBeInTheDocument(), { timeout: 3000 });
    fireEvent.click(screen.getByRole('button', { name: 'Pick again' }));
    expect(screen.getAllByRole('button', { name: /Card \d of 5, face down/ })).toHaveLength(5);
    fireEvent.click(screen.getAllByRole('button', { name: /Card \d of 5, face down/ })[0]);
    await waitFor(() => expect(onCapture).toHaveBeenCalledTimes(1));
  });

  it('uses the configured animal in rigged mode', async () => {
    const previous = birthday.spiritAnimal.revealMode;
    birthday.spiritAnimal.revealMode = 'rigged';
    try {
      render(<SpiritAnimalGame />);
      fireEvent.click(screen.getAllByRole('button', { name: /Card \d of 5, face down/ })[0]);
      expect(await screen.findByText('Your spirit animal is Pigeon: Appears only when food is served', { selector: '.spiritLive' })).toBeInTheDocument();
    } finally {
      birthday.spiritAnimal.revealMode = previous;
    }
  });
});
