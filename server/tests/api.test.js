import {afterAll,beforeAll,describe,expect,it} from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import fs from 'node:fs/promises';
import path from 'node:path';
import PhotoBatch from '../src/models/PhotoBatch.js';
import {ensureUploadDir,uploadDir} from '../src/middleware/upload.js';
import {cleanupExpiredUploads} from '../src/services/cleanup.js';

process.env.NODE_ENV='test';
process.env.CLIENT_URL='http://localhost:5173';
process.env.ADMIN_PASSWORD='qa-test-password';
process.env.JWT_SECRET='qa-test-signing-secret-at-least-32-chars';

const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/NFUAAAAASUVORK5CYII=','base64');
let app,token;

beforeAll(async()=>{
  ({app}=await import('../src/app.js'));
  await mongoose.connect(process.env.TEST_MONGO_URI||'mongodb://127.0.0.1:27017/birthday_qa');
  await mongoose.connection.dropDatabase();
  await fs.mkdir(uploadDir,{recursive:true});
});
afterAll(async()=>{await mongoose.connection.dropDatabase();await mongoose.disconnect()});

describe('hardening and common routes',()=>{
  it('returns health, Helmet headers and JSON for unknown paths',async()=>{
    const health=await request(app).get('/api/health');
    expect(health.status).toBe(200);expect(health.body.ok).toBe(true);expect(health.headers['x-content-type-options']).toBe('nosniff');
    const missing=await request(app).get('/not-a-route');expect(missing.status).toBe(404);expect(missing.body.message).toBe('Not found');expect(missing.text).not.toContain('at ');
  });
  it('rejects malformed JSON without exposing a stack',async()=>{
    const result=await request(app).post('/api/wishes').set('Content-Type','application/json').send('{broken');
    expect(result.status).toBe(400);expect(result.body.message).toBe('Invalid request body');expect(result.text).not.toContain('SyntaxError');
  });
  it('permits only configured CORS origins',async()=>{
    const allowed=await request(app).get('/api/health').set('Origin','http://localhost:5173');
    const denied=await request(app).get('/api/health').set('Origin','https://attacker.example');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });
  it('creates, sanitizes and lists wishes; rejects empty, long and object inputs',async()=>{
    const created=await request(app).post('/api/wishes').send({text:'Happy birthday!'});
    expect(created.status).toBe(201);expect(created.body.text).toBe('Happy birthday!');
    const xss=await request(app).post('/api/wishes').send({text:'<script>alert(1)</script><b>Have fun</b>'});
    expect(xss.status).toBe(201);expect(xss.body.text).toBe('Have fun');expect(xss.text).not.toMatch(/<script|<b>/i);
    expect((await request(app).post('/api/wishes').send({text:'   '})).status).toBe(400);
    expect((await request(app).post('/api/wishes').send({text:'x'.repeat(181)})).status).toBe(400);
    expect((await request(app).post('/api/wishes').send({text:{$gt:''}})).status).toBe(400);
    const list=await request(app).get('/api/wishes');expect(list.status).toBe(200);expect(list.body).toHaveLength(2);
  });
});

describe('admin authentication and photo upload',()=>{
  it('creates the upload folder when it is missing',async()=>{
    await fs.rm(uploadDir,{recursive:true,force:true});expect(await fs.stat(uploadDir).catch(()=>null)).toBeNull();
    ensureUploadDir();expect((await fs.stat(uploadDir)).isDirectory()).toBe(true);
  });
  it('requires authentication, rejects wrong password and issues a token for the right password',async()=>{
    expect((await request(app).get('/api/photos')).status).toBe(401);
    expect((await request(app).post('/api/admin/login').send({password:'wrong'})).status).toBe(401);
    const login=await request(app).post('/api/admin/login').send({password:process.env.ADMIN_PASSWORD});
    expect(login.status).toBe(200);expect(login.body.token).toBeTypeOf('string');token=login.body.token;
    expect((await request(app).post('/api/admin/login').send({password:{$gt:''}})).status).toBe(401);
  });
  it('stores valid image uploads with generated names and protects files',async()=>{
    const response=await request(app).post('/api/photos').attach('photos',png,{filename:'../../evil.png',contentType:'image/png'});
    expect(response.status).toBe(201);const batch=await PhotoBatch.findById(response.body.id);expect(batch).not.toBeNull();expect(batch.files).toHaveLength(1);
    const filename=batch.files[0];expect(filename).toMatch(/^[0-9a-f-]{36}\.png$/i);expect(filename).not.toContain('evil');
    expect(await fs.stat(path.join(uploadDir,filename))).toBeTruthy();
    expect((await request(app).get(`/uploads/${filename}`)).status).toBe(401);
    expect((await request(app).get(`/api/photos/file/${filename}`)).status).toBe(401);
    const list=await request(app).get('/api/photos').set('Authorization',`Bearer ${token}`);expect(list.status).toBe(200);expect(list.body[0].files[0].name).toBe(filename);
    const protectedImage=await request(app).get(`/api/photos/file/${filename}`).set('Authorization',`Bearer ${token}`);expect(protectedImage.status).toBe(200);
    const deleted=await request(app).delete(`/api/photos/${batch.id}`).query({file:filename}).set('Authorization',`Bearer ${token}`);
    expect(deleted.status).toBe(200);await expect(fs.stat(path.join(uploadDir,filename))).rejects.toMatchObject({code:'ENOENT'});expect(await PhotoBatch.findById(batch.id)).toBeNull();
  });
  it('rejects empty uploads, wrong field, blocked types, disguised HTML, large files and over eight files',async()=>{
    const empty=await request(app).post('/api/photos');expect(empty.status).toBe(400);expect(empty.body.message).toMatch(/at least one/i);
    const wrongField=await request(app).post('/api/photos').attach('image',png,{filename:'image.png',contentType:'image/png'});expect(wrongField.status).toBe(400);expect(wrongField.body.message).toMatch(/photos field/i);
    for(const [filename,contentType] of [['bad.exe','application/octet-stream'],['bad.svg','image/svg+xml'],['bad.html','text/html']]){
      const result=await request(app).post('/api/photos').attach('photos',Buffer.from('<html><script>alert(1)</script></html>'),{filename,contentType});expect([400,415]).toContain(result.status);expect(result.body.message).toBeTruthy();
    }
    const disguised=await request(app).post('/api/photos').attach('photos',Buffer.from('<html>not an image</html>'),{filename:'disguised.jpg',contentType:'image/jpeg'});expect(disguised.status).toBe(415);expect(disguised.body.message).toMatch(/content/i);
    const huge=await request(app).post('/api/photos').attach('photos',Buffer.alloc(300*1024+1),{filename:'huge.png',contentType:'image/png'});expect(huge.status).toBe(413);expect(huge.body.message).toMatch(/300 KB/i);
    let many=request(app).post('/api/photos');for(let i=0;i<9;i++)many=many.attach('photos',png,{filename:`${i}.png`,contentType:'image/png'});
    const tooMany=await many;expect(tooMany.status).toBe(400);expect(tooMany.body.message).toMatch(/up to 8/i);
  });
  it('deletes files and records older than 30 days while preserving recent data',async()=>{
    const oldName='cleanup-old.png',newName='cleanup-new.png',oldPath=path.join(uploadDir,oldName),newPath=path.join(uploadDir,newName);
    await fs.writeFile(oldPath,png);await fs.writeFile(newPath,png);
    const now=new Date(),old=new PhotoBatch({files:[oldName],createdAt:new Date(now.getTime()-31*24*60*60*1000)}),recent=new PhotoBatch({files:[newName],createdAt:now});await old.save();await recent.save();
    expect(await cleanupExpiredUploads(now)).toBe(1);await expect(fs.stat(oldPath)).rejects.toMatchObject({code:'ENOENT'});expect(await fs.stat(newPath)).toBeTruthy();expect(await PhotoBatch.findById(old.id)).toBeNull();expect(await PhotoBatch.findById(recent.id)).not.toBeNull();
  });
  it('rate limits repeated failed admin logins with a JSON response',async()=>{
    for(let i=0;i<7;i++)await request(app).post('/api/admin/login').send({password:'bad'});
    const limited=await request(app).post('/api/admin/login').send({password:'bad'});expect(limited.status).toBe(429);expect(limited.body.message).toMatch(/too many/i);
  });
});
