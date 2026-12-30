import {preview} from 'vite'
import {chromium} from 'playwright'
const server=await preview({preview:{port:5296,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch()
try{
for(const width of [1440,390]){
const page=await browser.newPage({viewport:{width,height:900}})
await page.goto('http://127.0.0.1:5296/',{waitUntil:'networkidle'})
console.log(width,await page.evaluate(()=>({
 bytes:performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.encodedBodySize,0),
 paints:performance.getEntriesByType('paint').map(e=>[e.name,e.startTime]),
 postponed:performance.getEntriesByType('resource').every(e=>!e.name.includes('maplibre')&&!e.name.includes('jspdf')),
 hero:document.querySelector('.scene img').currentSrc
})))
await page.getByText('Explore Sites').click()
await page.locator('.results article').first().waitFor()
await page.close()
}
}finally{await browser.close();server.httpServer.close()}
