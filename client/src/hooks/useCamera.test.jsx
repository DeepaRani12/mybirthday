import {act,renderHook} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {useCamera} from './useCamera.js';

let media,track,stream;
beforeEach(()=>{
 Object.defineProperty(window,'isSecureContext',{configurable:true,value:true});
 track={stop:vi.fn(),addEventListener:vi.fn((event,handler)=>{if(event==='ended')track.ended=handler})};
 stream={getTracks:()=>[track],getVideoTracks:()=>[track]};media={getUserMedia:vi.fn().mockResolvedValue(stream)};
 Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:media});
});
afterEach(()=>vi.restoreAllMocks());

describe('camera lifecycle',()=>{
 it('requests camera only when start is invoked, then stops tracks on stop and unmount',async()=>{
  const {result,unmount}=renderHook(()=>useCamera());expect(media.getUserMedia).not.toHaveBeenCalled();
  await act(async()=>{expect(await result.current.start()).toBe(true)});expect(result.current.status).toBe('on');
  act(()=>result.current.stop());expect(track.stop).toHaveBeenCalledTimes(1);
  unmount();expect(track.stop).toHaveBeenCalledTimes(1);
 });
 it.each([['NotAllowedError','denied'],['NotFoundError','unavailable'],['NotReadableError','busy']])('handles %s without breaking the page',async(name,status)=>{
  media.getUserMedia.mockRejectedValue(Object.assign(new Error(name),{name}));const{result}=renderHook(()=>useCamera());
  await act(async()=>{expect(await result.current.start()).toBe(false)});expect(result.current.status).toBe(status);
 });
 it('handles a stream ending while the page is open',async()=>{
  const{result}=renderHook(()=>useCamera());await act(async()=>{await result.current.start()});
  act(()=>track.ended());expect(result.current.status).toBe('ended');
 });
 it('does not request media on an insecure non-local origin',async()=>{
  Object.defineProperty(window,'isSecureContext',{configurable:true,value:false});window.history.replaceState({},'', '/');
  Object.defineProperty(window,'location',{configurable:true,value:new URL('http://birthday.example/')});
  const{result}=renderHook(()=>useCamera());await act(async()=>{expect(await result.current.start()).toBe(false)});
  expect(result.current.status).toBe('insecure');expect(media.getUserMedia).not.toHaveBeenCalled();
 });
});
