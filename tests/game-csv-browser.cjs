const fs=require('fs'),{execFileSync}=require('child_process'),assert=require('assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const setup=`const at=C.now(),g=C.prepareGame({player:'Georgina',team:'West Essex',opponent:'Verona',date:localDate()},C.defaults());C.startGame(g,at);C.appendEvent(g,'in',{at});C.appendEvent(g,'2_make',{at});C.finishGame(g,{at});g.finalScore={team:50,opponent:45};db.games=[g];db.activeGameId=g.id;persist();navigate('home');`;
 for(const variant of ['baseline','candidate']){
  const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const source=variant==='baseline'?execFileSync('git',['show','df2b4cf9478d88bece80fdcdb56dadf17c13a4e9:index.html'],{encoding:'utf8',maxBuffer:10000000}):fs.readFileSync('index.html','utf8');
  const html=source.replace('\nload();\nwindow.GameTraceFamily.boot();','\nwindow.__qa={run:code=>eval(code)};\nload();\nwindow.GameTraceFamily.boot();');
  await page.route('**/*',route=>route.request().url()==='https://test.example/'?route.fulfill({contentType:'text/html',body:html}):route.abort());
  await page.goto('https://test.example/');await page.getByRole('button',{name:'Skip',exact:true}).click();
  await page.evaluate(code=>window.__qa.run(code),setup);
  for(const [name,width,height]of [['portrait',390,844],['landscape',844,390],['desktop',1280,900]]){
   await page.setViewportSize({width,height});await page.screenshot({path:`/tmp/csv-${variant}-${name}.png`,fullPage:true});
   if(variant==='candidate'){
    const button=page.locator('#homeContent [data-game-csv]');assert(await button.isVisible());
    const rect=await button.boundingBox();assert(rect.x>=0&&rect.x+rect.width<=width);
   }
  }
  if(variant==='candidate'){
   await page.setViewportSize({width:390,height:844});
   await page.getByRole('button',{name:'Download CSV',exact:true}).click();
   await page.screenshot({path:'/tmp/csv-dialog.png',fullPage:true});
   const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Stats CSV',exact:true}).click();const dl=await pending;
   await dl.saveAs('/tmp/gametrace-browser-stats.csv');assert.equal(fs.readFileSync('/tmp/gametrace-browser-stats.csv','utf8'),await page.evaluate(()=>window.__qa.run('C.statsCSV(db)')));
   await page.evaluate(()=>window.__qa.run("chooseGame(db.games[0].id,'stats')"));
   await page.screenshot({path:'/tmp/csv-details.png',fullPage:true});
   await page.getByRole('button',{name:'Download CSV',exact:true}).click();
   const playsPending=page.waitForEvent('download');await page.getByRole('button',{name:'Plays CSV',exact:true}).click();const plays=await playsPending;await plays.saveAs('/tmp/gametrace-browser-plays.csv');assert.equal(fs.readFileSync('/tmp/gametrace-browser-plays.csv','utf8'),await page.evaluate(()=>window.__qa.run('C.eventsCSV(db)')));
   console.log('PASS real Chromium stats and plays downloads; portrait, landscape and desktop actions fit');
  }
  assert.deepEqual(errors,[]);await context.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
