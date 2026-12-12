import {useState} from 'react';
const API=import.meta.env.VITE_API_URL||'http://localhost:4000';
export default function Admin(){
 const[token,setToken]=useState(''),[password,setPassword]=useState(''),[items,setItems]=useState([]),[err,setErr]=useState('');
 async function login(e){
  e.preventDefault();setErr('');
  try{
   const response=await fetch(`${API}/api/admin/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})}),data=await response.json();
   if(!response.ok)return setErr(data.message||'Sign in failed');
   const gallery=await fetch(`${API}/api/photos`,{headers:{Authorization:`Bearer ${data.token}`}});
   if(!gallery.ok)return setErr('Could not load the private gallery');
   const batches=await gallery.json();
   for(const batch of batches)for(const file of batch.files){const photo=await fetch(`${API}/api/photos/file/${encodeURIComponent(file.name)}`,{headers:{Authorization:`Bearer ${data.token}`}});if(photo.ok)file.url=URL.createObjectURL(await photo.blob())}
   setToken(data.token);setItems(batches);
  }catch{setErr('Could not connect to the server')}
 }
 async function del(batchId,fileName){
  const url=new URL(`${API}/api/photos/${batchId}`,window.location.href);url.searchParams.set('file',fileName);
  const response=await fetch(url,{method:'DELETE',headers:{Authorization:`Bearer ${token}`}});
  if(response.ok)setItems(current=>current.map(batch=>batch._id===batchId?{...batch,files:batch.files.filter(file=>file.name!==fileName)}:batch).filter(batch=>batch.files.length));
 }
 function logout(){items.flatMap(batch=>batch.files).forEach(file=>{if(file.url?.startsWith('blob:'))URL.revokeObjectURL(file.url)});setToken('');setPassword('');setItems([])}
 return <main className="admin"><h1>Private Smile Gallery</h1>{!token?<form onSubmit={login}><label>Admin password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button>Sign in</button><p role="status">{err}</p></form>:<><button onClick={logout}>Log out</button><div className="adminGrid">{items.flatMap(batch=>batch.files.map(file=><article key={file.name}><img src={file.url} alt="Guest smile"/><button onClick={()=>del(batch._id,file.name)}>Delete photo</button></article>))}</div></>}</main>
}
