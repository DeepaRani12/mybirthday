import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export const uploadDir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../uploads');
export function ensureUploadDir(){fs.mkdirSync(uploadDir,{recursive:true})}
ensureUploadDir();
const storage=multer.diskStorage({destination:uploadDir,filename(_req,file,cb){const ext=path.extname(file.originalname).toLowerCase();cb(null,`${crypto.randomUUID()}${ext}`)}});
const filter=(_req,file,cb)=>{
  const ext=path.extname(file.originalname).toLowerCase();
  const valid=(file.mimetype==='image/jpeg'&&['.jpg','.jpeg'].includes(ext))||(file.mimetype==='image/png'&&ext==='.png');
  if(!valid)return cb(new Error('Only JPEG and PNG images are allowed'));
  cb(null,true);
};
export const upload=multer({storage,fileFilter:filter,limits:{fileSize:300*1024,files:8}});
