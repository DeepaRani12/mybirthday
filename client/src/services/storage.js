import {openDB} from 'idb';

const KEY='smile_photos',DB='birthday-smiles',STORE='photos';
async function database(){return openDB(DB,1,{upgrade(db){if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'id',autoIncrement:true})}})}
export const storage={
 async save(photo){
  const item={...photo,createdAt:Date.now()};
  try{const all=JSON.parse(localStorage.getItem(KEY)||'[]');all.push(item);localStorage.setItem(KEY,JSON.stringify(all));return item}
  catch{const db=await database();await db.add(STORE,item);return item}
 },
 async getAll(){
  let local=[];try{local=JSON.parse(localStorage.getItem(KEY)||'[]')}catch{/* Local storage may be blocked. */}
  try{return [...local,...await(await database()).getAll(STORE)].sort((a,b)=>a.createdAt-b.createdAt)}catch{return local}
 },
 async clear(){
  try{localStorage.removeItem(KEY)}catch{/* Local storage may be blocked. */}
  try{await(await database()).clear(STORE)}catch{/* IndexedDB may be unavailable. */}
 }
};
