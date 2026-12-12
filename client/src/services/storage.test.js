import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {storage} from './storage.js';

beforeEach(async()=>{localStorage.clear();await storage.clear()});
afterEach(()=>vi.restoreAllMocks());

describe('photo storage',()=>{
 it('saves, reads across a simulated refresh, and clears browser storage',async()=>{
  const photo={dataUrl:'data:image/jpeg;base64,ZmFrZQ==',timestamp:123};
  await storage.save(photo);expect(await storage.getAll()).toHaveLength(1);
  const afterRefresh=await storage.getAll();expect(afterRefresh[0].dataUrl).toBe(photo.dataUrl);
  await storage.clear();expect(await storage.getAll()).toEqual([]);expect(localStorage.getItem('smile_photos')).toBeNull();
 });
 it('falls back to IndexedDB when localStorage quota is exceeded',async()=>{
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new DOMException('Storage full','QuotaExceededError')});
  const photo={dataUrl:'data:image/jpeg;base64,ZmFrZQ=='};await storage.save(photo);
  const result=await storage.getAll();expect(result).toHaveLength(1);expect(result[0].dataUrl).toBe(photo.dataUrl);
  await storage.clear();expect(await storage.getAll()).toEqual([]);
 });
 it('combines existing localStorage and IndexedDB photos',async()=>{
  localStorage.setItem('smile_photos',JSON.stringify([{dataUrl:'local',createdAt:1}]));
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new DOMException('Storage full','QuotaExceededError')});
  await storage.save({dataUrl:'idb'});expect((await storage.getAll()).map(x=>x.dataUrl)).toEqual(['local','idb']);
 });
});
