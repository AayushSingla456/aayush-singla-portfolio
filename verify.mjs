import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('.qa',{recursive:true})
const b=await chromium.launch({channel:'chrome'})
const base=process.argv[2]||'http://127.0.0.1:5180'
try{
for(const [width,height] of [[1440,900],[390,844],[768,1024],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:width>900?.7:1,hasTouch:width===390})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
 const shot=label=>p.screenshot({path:'.qa/'+width+'-'+label+'.jpg',quality:86})
 const wait=ms=>p.waitForTimeout(ms)
 const jump=async id=>{
  await p.locator(id).evaluate(el=>el.scrollIntoView({block:el.classList.contains('chapter')?'start':'center',behavior:'instant'}))
  await wait(1050)
 }
 await p.goto(base)
 await p.waitForSelector('.chapter',{state:'attached'})
 const start=Date.now()
 if(width===1440){
   for(const time of [0,400,1200,2200]){
    await wait(Math.max(0,time-(Date.now()-start)))
    await shot('intro'+time)
   }
   await p.mouse.move(220,432)
   const film=p.locator('video.playing')
   await p.waitForFunction(()=>document.querySelector('video.playing').currentTime>0)
   const frame=await film.evaluate(v=>v.currentTime)
   await wait(700)
   assert.notEqual(frame,await film.evaluate(v=>v.currentTime))
   await p.click('.playback')
   await p.waitForFunction(()=>document.querySelector('video.playing').paused)
   await p.click('.playback')
   await p.waitForFunction(()=>!document.querySelector('video.playing').paused)
   await p.pdf({path:'.qa/Aayush-Singla.pdf',preferCSSPageSize:true})
 }else await wait(2300)
 await shot('home')
 assert(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/showreel'))))
 await p.getByRole('button',{name:'Play 30-second project reel'}).click()
 const reel=p.locator('.reelPlayer video')
 await p.waitForFunction(()=>document.querySelector('.reelPlayer video')?.currentTime>.55)
 assert.equal(await reel.evaluate(v=>v.duration),30)
 assert.equal(await reel.getAttribute('src'),width/height<=.8?'/showreel-mobile.mp4':'/showreel.mp4')
 assert(await p.locator('video.playing').evaluate(v=>v.paused))
 await shot('showreel')
 if(width<1024)await p.getByRole('button',{name:'Close reel'}).click()
 else await p.keyboard.press('Escape')
 await reel.waitFor({state:'detached'})
 await p.waitForFunction(()=>!document.querySelector('video.playing').paused)
 assert(await p.locator('.openReel').evaluate(button=>button===document.activeElement))
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.equal(await p.locator('#resume button,#resume [download]').count(),0)
 assert.equal(await p.locator('.chapter').count(),5)
 assert.equal(await p.locator('#resume article').filter({hasText:'UDS Trace Analyzer'}).count(),1)
 assert.equal(await p.locator('#skills li').count(),6)
 assert.match(await p.locator('#stage-4 a.lineLink').getAttribute('href'),/UDS-analyzer\/tree\/master$/)
 if(width<1024){
   await p.click('header .hamb')
   await p.click('.menu a[href="#work"]')
 }else {
   await p.click('.explore')
   await wait(1800)
   await shot('index')
   await p.locator('#stage-1 .reelIndex a').nth(2).click()
 }
 await wait(1520)
 console.log(width,await p.evaluate(()=>[location.hash,scrollY]))
 assert.equal(new URL(p.url()).hash,width<1024?'#work':'#stage-3')
 if(width<1024){
   await p.click('#stage-1 .nextFilm')
   await p.waitForFunction(()=>location.hash==='#stage-2'&&
     !document.documentElement.classList.contains('lenis-scrolling')&&
     Math.abs(document.querySelector('#stage-2').getBoundingClientRect().top)<1&&
     document.querySelector('video.playing')?.dataset.clip==='vishal'&&
     document.querySelector('video.playing').currentTime>0)
 }
 if(width===1440||width===390){
 for(let i=1;i<=5;i++){
   await jump('#stage-'+i)
   const scene=p.locator('#stage-'+i)
   const expected=['aangan','vishal','mesa','uds','smartwaste'][i-1]
   console.log(width,expected,await p.evaluate(()=>[scrollY,document.querySelector('video.playing')?.dataset.clip]))
   await p.waitForFunction(name=>document.querySelector('video.playing')?.dataset.clip===name&&document.querySelector('video.playing').currentTime>0,expected)
   await shot('work'+i)
   await scene.locator('.watchButton').click()
   await p.waitForFunction(()=>document.querySelector('.watch video')?.currentTime>0)
   assert(await p.locator('video.playing').evaluate(v=>v.paused))
   await p.keyboard.press('Escape')
   await scene.locator('.more').click()
   await p.locator('.demo button').last().click()
   await p.getByRole('button',{name:'Close project',exact:true}).click()
 }
 await p.mouse.move(2,2)
 await jump('#process')
 await wait(900)
 await shot('rings')
 const spark=()=>p.locator('.proc-comet circle').last().getAttribute('transform')
 const a=await spark()
 await wait(width===1440?9250:500)
 assert.notEqual(await spark(),a)
 for(let i=0;i<5;i++){
   const ring=p.locator('.proc-hit').nth(i)
   await ring.focus()
   await p.locator('#proc-details').waitFor()
   await ring.press('Enter')
   await wait(460)
   assert.equal(await p.locator('#proc-title').textContent(),await ring.locator('.proc-name').textContent())
   if(i===2)await shot('dialog')
   await p.keyboard.press('Escape')
   await p.locator('#proc-details').waitFor({state:'hidden'})
 }
 await jump('#skills');await shot('skills')
 await p.locator('#skills li').filter({hasText:'Automotive diagnostics'}).locator('a').click()
 await wait(1500)
 assert.equal(new URL(p.url()).hash,'#stage-4')
 await p.click('#stage-4 .more')
 await p.locator('.pd-flow button').last().click()
 assert.match(await p.locator('.pd-flow p').textContent(),/out of range/)
 await p.keyboard.press('Escape')
 await jump('#resume');await shot('resume')
 await jump('#contact');await shot('contact')
 await p.click('form .pill')
 assert(await p.locator('input:invalid').count()>0)
 await p.fill('[name=name]','Sample visitor')
 await p.fill('[name=email]','sample@example.org')
 await p.fill('textarea','Website enquiry')
 await p.locator('.choices button').nth(1).click()
 // Keep the test offline even if the site has a live mail provider.
 await p.route('**/api/contact',route=>route.fulfill({json:{ok:true}}))
 await p.click('form .pill')
 await p.getByText('Message sent successfully.').waitFor()
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await jump('#home');await shot('quiet')
 assert(await p.evaluate(()=>Array.from(document.querySelectorAll('video')).every(v=>v.paused)))
 assert(!(await p.locator('html').evaluate(x=>x.classList.contains('lenis'))))
 await jump('#process')
 assert.equal(await p.locator('.proc-hit').count(),5)
 assert.deepEqual(errors,[])
 console.log(width,'PASS')
 await p.close()
}
}finally{await b.close()}
