import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PhotoRoastBooth from './PhotoRoastBooth.jsx';

const context = { fillRect: vi.fn(), strokeRect: vi.fn(), fillText: vi.fn(), drawImage: vi.fn() };

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  HTMLCanvasElement.prototype.toBlob = vi.fn((callback) => callback(new Blob(['png'], { type: 'image/png' })));
});
afterEach(() => vi.restoreAllMocks());

describe('PhotoRoastBooth wanted poster', () => {
  it('shows one photo upload control and a wanted-poster preview', () => {
    render(<PhotoRoastBooth />);
    expect(screen.getAllByRole('button', { name: 'Upload a photo' })).toHaveLength(1);
    expect(screen.getByRole('img', { name: 'Wanted poster preview' })).toBeInTheDocument();
    expect(screen.queryByText(/take a selfie|face detection|sticker/i)).not.toBeInTheDocument();
  });

  it('rejects non-image uploads without requesting a camera or sending data', async () => {
    const fetchSpy = vi.fn(); vi.stubGlobal('fetch', fetchSpy);
    render(<PhotoRoastBooth />);
    fireEvent.change(document.querySelector('input[type="file"]'), { target: { files: [new File(['text'], 'notes.txt', { type: 'text/plain' })] } });
    expect(await screen.findByRole('alert')).toHaveTextContent(/not an image/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('creates a wanted poster locally after a valid image is selected', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width: 1600, height: 900, close: vi.fn() }));
    const fetchSpy = vi.fn(); vi.stubGlobal('fetch', fetchSpy);
    render(<PhotoRoastBooth />);
    fireEvent.change(document.querySelector('input[type="file"]'), { target: { files: [new File(['pixels'], 'portrait.jpg', { type: 'image/jpeg' })] } });
    expect(await screen.findByText('Your wanted poster is ready.')).toBeInTheDocument();
    expect(context.drawImage).toHaveBeenCalled();
    expect(context.fillText).toHaveBeenCalledWith('WANTED', expect.any(Number), expect.any(Number));
    expect(screen.getByRole('button', { name: 'Download poster' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('explains that HEIC images need to be converted', async () => {
    render(<PhotoRoastBooth />);
    fireEvent.change(document.querySelector('input[type="file"]'), { target: { files: [new File(['heic'], 'portrait.heic', { type: 'image/heic' })] } });
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/save it as JPG or PNG/i));
  });
});
