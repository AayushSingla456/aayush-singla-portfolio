// Run with Node and Playwright installed. All POSTs are intercepted.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 const url=process.argv[2]||require('url').pathToFileURL(__dirname+'/../public/index.html').href
 try{
 for(const width of [390,1440,768,320]){
 const errors=[]
 const page=await browser.newPage({viewport:{width,height:844},hasTouch:width<760,isMobile:width<760,reducedMotion:'reduce'})
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6500)
 let sent=0
 await page.route('**/*',async r=>{
   if(r.request().method()!=='POST')return r.continue()
   const fields=new URLSearchParams(r.request().postData())
   assert.equal(fields.get('form-name'),'project-enquiry')
   assert.equal(fields.get('email'),'example@example.com')
   assert.equal(fields.get('website'),'')
   sent++
   return r.fulfill({status:sent===1?503:200,contentType:'text/html',body:sent===1?'Unavailable':'<body data-enquiry-received>Received</body>'})
 })
 await page.goto(url)
 await page.waitForFunction('typeof finished!=="undefined" && finished && !frame')
 const cards=page.locator('.card')
 assert.equal(await cards.count(),6)
 const cases=['vishal','aangan','mesa','uds','lastunit']
 assert.equal(await page.locator('.study-link').count(),cases.length)
 for(const id of cases){
   const btn=page.locator('.study-link[data-case='+id+']')
   await btn.click()
   await page.waitForSelector('dialog[open]')
   const name=await btn.locator('..').locator('h3').innerText()
   assert.ok((await page.locator('dialog .kicker').innerText()).startsWith(name+' ·'))
   if(id==='uds')assert.match(await page.locator('dialog .btn').first().innerText(),/GitHub/)
   if(id==='aangan')assert.match(await page.locator('dialog').innerText(),/sample data/)
   assert.equal(await page.locator('dialog h3').count(),5)
   assert.ok(await page.locator('dialog img').evaluate(e=>e.complete&&e.naturalWidth>0))
   assert.ok(await page.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
   assert.equal(await page.locator('dialog .btn').first().getAttribute('href'),await btn.locator('..').locator('a').getAttribute('href'))
   if(id==='lastunit')await page.click('dialog a[href="#contact"]')
   else {await page.keyboard.press('Escape');assert.ok(await btn.evaluate(e=>e===document.activeElement))}
 }
 assert.ok(await page.locator('dialog').isHidden())
 assert.ok(await page.evaluate(()=>location.hash==='#contact'))
 const form=page.locator('form')
 assert.ok(!(await form.evaluate(f=>f.checkValidity())))
 await page.fill('[name=name]','Preview check')
 await page.fill('[name=email]','example@example.com')
 await page.selectOption('[name=project]',{index:1})
 await page.fill('textarea','Check my sample enquiry')
 if(url.startsWith('https:')){
   await page.click('form button')
   await page.waitForFunction(()=>document.querySelector('#response').textContent.includes('retry'))
   assert.equal(await page.inputValue('textarea'),'Check my sample enquiry')
   await page.click('form button')
   await page.waitForFunction(()=>document.querySelector('#response').textContent.includes('Thank you'))
   assert.equal(await page.inputValue('textarea'),'')
   assert.equal(sent,2)
 }
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log(width,'pass')
 await page.close()
 }
 }finally{await browser.close()}
})()
