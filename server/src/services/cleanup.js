import fs from 'node:fs/promises';
import path from 'node:path';
import PhotoBatch from '../models/PhotoBatch.js';
import {uploadDir} from '../middleware/upload.js';

export async function cleanupExpiredUploads(now=new Date()){
  const cutoff=new Date(now.getTime()-30*24*60*60*1000);
  const expired=await PhotoBatch.find({createdAt:{$lt:cutoff}});
  for(const batch of expired){
    for(const file of batch.files)await fs.unlink(path.join(uploadDir,file)).catch(err=>{if(err.code!=='ENOENT')throw err});
    await batch.deleteOne();
  }
  return expired.length;
}
