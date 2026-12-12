import {renderHook} from '@testing-library/react';
import {describe,expect,it} from 'vitest';
import {useCaptureMoments} from './useCaptureMoments.js';

describe('capture moment limits',()=>{
 it('requires an active camera, keeps six seconds between captures, and caps at eight',()=>{
  const{result,rerender}=renderHook(({active})=>useCaptureMoments({active,max:8,minGapMs:6000}),{initialProps:{active:false}});
  expect(result.current(0,10000)).toBe(false);
  rerender({active:true});expect(result.current(0,10000)).toBe(true);expect(result.current(1,15999)).toBe(false);expect(result.current(1,16000)).toBe(true);
  expect(result.current(8,22000)).toBe(false);
 });
});
