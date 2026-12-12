import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';

const widths=[1280,768,360];
test('no camera request before consent and responsive layouts render without horizontal scroll',async({browser})=>{
 const context=await browser.newContext({viewport:{width:1280,height:900}}),page=await context.newPage(),consoleErrors=[];
 page.on('console',msg=>{if(msg.type()==='error')consoleErrors.push(msg.text())});
 await page.addInitScript(()=>{window.__cameraCalls=0;const current=navigator.mediaDevices;Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{...current,getUserMedia:async()=>{window.__cameraCalls++;throw new Error('unexpected camera prompt')}}})});
 await page.goto('/');await expect(page.getByText('A VERY IMPORTANT BIRTHDAY NOTICE')).toBeVisible();expect(await page.evaluate(()=>window.__cameraCalls)).toBe(0);
 await page.getByRole('button',{name:'No thanks, show me the site without it'}).click();expect(await page.evaluate(()=>window.__cameraCalls)).toBe(0);
 await page.getByLabel('Birthday wish').fill('Happy birthday from the QA crew');await page.getByRole('button',{name:'Send wish'}).click();await expect(page.locator('.wishBubble').filter({hasText:'Happy birthday from the QA crew'}).first()).toBeVisible();
 await page.keyboard.press('Tab');expect(await page.evaluate(()=>['BUTTON','A','INPUT'].includes(document.activeElement.tagName))).toBe(true);expect(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle)).not.toBe('none');
 await fs.mkdir('test-results/screenshots',{recursive:true});
 for(const width of widths){await page.setViewportSize({width,height:900});await expect(page.getByRole('heading',{name:/Happy Birthday/})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('.float').evaluate(el=>parseFloat(getComputedStyle(el).animationDuration))).toBeLessThanOrEqual(.001);await page.emulateMedia({reducedMotion:'no-preference'});await page.screenshot({path:`test-results/screenshots/party-${width}.png`,fullPage:true});await page.getByRole('button',{name:'Reveal the evidence'}).click();await expect(page.getByText('Gotcha!')).toBeVisible({timeout:7000});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);await page.screenshot({path:`test-results/screenshots/finale-${width}.png`,fullPage:true});await page.getByRole('button',{name:'Back to the party'}).click()}
 expect(consoleErrors).toEqual([]);await context.close();
});

test('fake camera capture, countdown, downloads, confirmed upload and private admin gallery',async({browser})=>{
 const context=await browser.newContext({viewport:{width:1280,height:900},permissions:['camera']}),page=await context.newPage(),requests=[],consoleErrors=[];
 page.on('request',req=>requests.push({url:req.url(),method:req.method()}));page.on('console',msg=>{if(msg.type()==='error')consoleErrors.push(msg.text())});
 await page.goto('/');await page.getByRole('button',{name:'Allow and play'}).click();await expect(page.locator('[aria-label="Camera on"]')).toBeVisible();
 await page.waitForFunction(()=>document.querySelector('video')?.videoWidth>0);
 await page.getByRole('button',{name:/Pop!/}).click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('smile_photos')||'[]').length>=1,{timeout:10000});
 await page.waitForTimeout(6100);await page.getByRole('button',{name:'One more'}).click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('smile_photos')||'[]').length>=2,{timeout:10000});
 expect(requests.filter(r=>r.url.includes('/api/photos')&&r.method==='POST')).toHaveLength(0);
 await page.reload();await page.getByRole('button',{name:'No thanks, show me the site without it'}).click();await page.getByRole('button',{name:'Reveal the evidence'}).click();await expect(page.getByText('Gotcha!')).toBeVisible({timeout:7000});expect(await page.locator('.polaroids figure').count()).toBeGreaterThan(0);
 const allDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Download all photos'}).click();expect((await allDownload).suggestedFilename()).toBe('smile-gallery.zip');
 const collage=page.waitForEvent('download');await page.getByRole('button',{name:'Download collage'}).click();expect((await collage).suggestedFilename()).toBe('smile-collage.jpg');
 page.once('dialog',dialog=>dialog.accept());const uploadResponse=page.waitForResponse(r=>r.url().includes('/api/photos')&&r.request().method()==='POST');await page.getByRole('button',{name:'Send these to Birthday Star'}).click();expect((await uploadResponse).status()).toBe(201);
 await page.getByRole('button',{name:'Delete everything'}).click();await expect(page.getByText(/No photos this time/)).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('smile_photos'))).toBeNull();
 expect(consoleErrors).toEqual([]);await context.close();
 const admin=await browser.newPage({viewport:{width:1280,height:900}});await admin.goto('/gallery-admin');await expect(admin.getByRole('heading',{name:'Private Smile Gallery'})).toBeVisible();await admin.getByLabel('Admin password').fill('e2e-dummy-password');await admin.getByRole('button',{name:'Sign in'}).click();await expect(admin.getByRole('img',{name:'Guest smile'}).first()).toBeVisible();const initialCount=await admin.getByRole('img',{name:'Guest smile'}).count();expect(initialCount).toBeGreaterThan(0);await admin.getByRole('button',{name:'Delete photo'}).first().click();await expect(admin.getByRole('img',{name:'Guest smile'})).toHaveCount(initialCount-1);await admin.getByRole('button',{name:'Log out'}).click();await expect(admin.getByLabel('Admin password')).toBeVisible();await admin.close();
});

test('a failed confirmed upload displays a friendly error',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('smile_photos',JSON.stringify([{dataUrl:'data:image/jpeg;base64,/9j/4AAQ',createdAt:Date.now()}])));
 await page.route('**/api/photos',route=>route.request().method()==='POST'?route.abort():route.continue());
 await page.goto('/');await page.getByRole('button',{name:'No thanks, show me the site without it'}).click();await page.getByRole('button',{name:'Reveal the evidence'}).click();await expect(page.getByText('Gotcha!')).toBeVisible({timeout:7000});
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Send these to Birthday Star'}).click();await expect(page.locator('.feedback')).toContainText(/Check the connection and try again/);
});

test('camera denied and upload failure still produce a friendly usable finale',async({browser})=>{
 const context=await browser.newContext({viewport:{width:360,height:800}}),page=await context.newPage(),consoleErrors=[];
 page.on('console',msg=>{if(msg.type()==='error')consoleErrors.push(msg.text())});
 await page.addInitScript(()=>{const media=navigator.mediaDevices;Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{...media,getUserMedia:async()=>{throw new DOMException('Camera permission denied','NotAllowedError')}}})});
 await page.goto('/');await page.getByRole('button',{name:'Allow and play'}).click();await expect(page.getByText(/Camera permission was denied|No camera was found|camera/i).first()).toBeVisible();
 await page.getByRole('button',{name:'Reveal the evidence'}).click();await expect(page.getByText('Gotcha!')).toBeVisible({timeout:7000});await expect(page.getByText(/No photos this time/)).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);expect(consoleErrors).toEqual([]);await context.close();
});
