import {fireEvent,render,screen,waitFor} from '@testing-library/react';
import {beforeEach,describe,expect,it,vi} from 'vitest';
import {storage} from './services/storage.js';

const camera=vi.hoisted(()=>({start:vi.fn(),stop:vi.fn(),capture:vi.fn(),status:'off'}));
const api=vi.hoisted(()=>({sendPhotos:vi.fn(),sendWish:vi.fn()}));
vi.mock('./hooks/useCamera.js',()=>({useCamera:()=>({videoRef:{current:null},status:camera.status,start:camera.start,stop:camera.stop,capture:camera.capture})}));
vi.mock('./services/api.js',()=>api);
vi.mock('canvas-confetti',()=>({default:vi.fn()}));
vi.mock('framer-motion',()=>({motion:{h1:'h1',div:'div'},useReducedMotion:()=>false}));
import App from './App.jsx';

beforeEach(async()=>{
 await storage.clear();camera.start.mockReset().mockResolvedValue(true);camera.stop.mockReset();camera.capture.mockReset();
 api.sendPhotos.mockReset().mockResolvedValue({});api.sendWish.mockReset().mockResolvedValue({});
 window.confirm=vi.fn().mockReturnValue(false);globalThis.fetch=vi.fn().mockResolvedValue({ok:true,json:async()=>[]});
});

describe('consent and finale flows',()=>{
 it('does not request camera before Allow and play; No thanks never requests it',async()=>{
  const{unmount}=render(<App/>);expect(camera.start).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:'No thanks, show me the site without it'}));
  expect(camera.start).not.toHaveBeenCalled();expect(await screen.findByText(/Camera is off/)).toBeInTheDocument();unmount();
  render(<App/>);fireEvent.click(screen.getByRole('button',{name:'Allow and play'}));await waitFor(()=>expect(camera.start).toHaveBeenCalledTimes(1));
 });
 it('stops the camera when the finale begins',async()=>{
  render(<App/>);fireEvent.click(screen.getByRole('button',{name:'No thanks, show me the site without it'}));
  fireEvent.click(screen.getByRole('button',{name:'Reveal the evidence'}));expect(camera.stop).toHaveBeenCalledTimes(1);
 });
 it('captures a final photo before stopping the camera',async()=>{
  const order=[];
  camera.capture.mockImplementation(async()=>{order.push('capture');return 'data:image/jpeg;base64,/9j/4AAQ'});
  camera.stop.mockImplementation(()=>order.push('stop'));
  render(<App/>);fireEvent.click(screen.getByRole('button',{name:'Allow and play'}));
  fireEvent.click(await screen.findByRole('button',{name:'Reveal the evidence'}));
  expect(await screen.findByAltText('Captured smile 1',{}, {timeout:6000})).toBeInTheDocument();
  expect(order).toEqual(['capture','stop']);
 });
 it('sends photos only after confirmation and shows the gallery finale',async()=>{
  await storage.save({dataUrl:'data:image/jpeg;base64,/9j/4AAQ',createdAt:Date.now()});
  render(<App/>);fireEvent.click(screen.getByRole('button',{name:'No thanks, show me the site without it'}));
  fireEvent.click(screen.getByRole('button',{name:'Reveal the evidence'}));
  await waitFor(()=>expect(screen.getByText('Gotcha!')).toBeInTheDocument(),{timeout:6000});
  const send=screen.getByRole('button',{name:'Send these to Birthday Star'});
  fireEvent.click(send);expect(window.confirm).toHaveBeenCalled();expect(api.sendPhotos).not.toHaveBeenCalled();
  window.confirm.mockReturnValue(true);fireEvent.click(send);await waitFor(()=>expect(api.sendPhotos).toHaveBeenCalledTimes(1));
 });
});
