import {useCallback,useRef} from 'react';

export function useCaptureMoments({active,max=8,minGapMs=6000}){
 const lastCapture=useRef(0);
 return useCallback((count,now=Date.now())=>{
  if(!active||count>=max||now-lastCapture.current<minGapMs)return false;
  lastCapture.current=now;
  return true;
 },[active,max,minGapMs]);
}
