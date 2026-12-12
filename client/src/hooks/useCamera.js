import {useCallback,useEffect,useRef,useState} from 'react';
export function useCamera(){
 const ref=useRef(null),stream=useRef(null),[status,setStatus]=useState('off');
 const start=useCallback(async()=>{
  if(!window.isSecureContext&&!['localhost','127.0.0.1'].includes(window.location.hostname)){setStatus('insecure');return false}
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera unavailable');
   const current=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
   stream.current=current;if(ref.current)ref.current.srcObject=current;
   current.getVideoTracks()[0]?.addEventListener('ended',()=>setStatus('ended'));
   setStatus('on');return true;
  }catch(e){setStatus(e.name==='NotAllowedError'?'denied':e.name==='NotFoundError'?'unavailable':e.name==='NotReadableError'?'busy':'error');return false}
 },[]);
 const stop=useCallback(()=>{stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;setStatus('off')},[]);
 const capture=useCallback(async()=>{const video=ref.current;if(!video||!video.videoWidth)return null;let scale=Math.min(1,640/video.videoWidth);const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');let blob;for(let attempt=0;attempt<5;attempt++){canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);ctx.drawImage(video,0,0,canvas.width,canvas.height);blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',Math.max(.4,.78-attempt*.09)));if(!blob||blob.size<=150*1024)break;scale*=.82}if(!blob)return null;return await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>resolve(null);reader.readAsDataURL(blob)})},[]);
 useEffect(()=>()=>{stream.current?.getTracks().forEach(track=>track.stop())},[]);
 return{videoRef:ref,status,start,stop,capture};
}
