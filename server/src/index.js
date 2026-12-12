import 'dotenv/config';
import mongoose from 'mongoose';
import cron from 'node-cron';
import { app } from './app.js';
import { cleanupExpiredUploads } from './services/cleanup.js';

export async function start(){
  await mongoose.connect(process.env.MONGO_URI||'mongodb://127.0.0.1:27017/birthday');
  const port=Number(process.env.PORT)||4000;
  const server=app.listen(port,()=>console.log(`Birthday API listening on ${port}`));
  cron.schedule('0 3 * * *',()=>cleanupExpiredUploads().catch(err=>console.error('Upload cleanup failed',err)));
  return server;
}

if(process.env.NODE_ENV!=='test')start().catch(err=>{console.error('Server startup failed',err.message);process.exitCode=1});
