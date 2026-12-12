import {defineConfig} from '@playwright/test';
import path from 'node:path';

export default defineConfig({
 testDir:'./e2e',fullyParallel:false,reporter:'list',timeout:45000,
 use:{baseURL:'http://127.0.0.1:5173',browserName:'chromium',channel:'chrome',viewport:{width:1280,height:900},acceptDownloads:true,launchOptions:{args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}},
 webServer:[
  {command:'npm start',cwd:path.resolve(process.cwd(),'../server'),url:'http://127.0.0.1:4000/api/health',reuseExistingServer:false,timeout:90000,env:{PORT:'4000',MONGO_URI:'mongodb://127.0.0.1:27017/birthday_e2e',CLIENT_URL:'http://127.0.0.1:5173',ADMIN_PASSWORD:'e2e-dummy-password',JWT_SECRET:'e2e-dummy-jwt-secret-long-enough-for-test',NODE_ENV:'production'}},
  {command:'npm run dev -- --host 127.0.0.1',cwd:process.cwd(),url:'http://127.0.0.1:5173',reuseExistingServer:false,timeout:90000}
 ]
});
