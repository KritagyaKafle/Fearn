const puppeteer = require('puppeteer');

(async () => {
  console.log('Starting puppeteer...');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));
  page.on('requestfailed', request => console.log('NETWORK ERROR:', request.url(), request.failure().errorText));

  await page.goto('http://localhost:5173/clients');
  console.log('Navigated to /clients');
  
  // Wait for load
  await new Promise(r => setTimeout(r, 2000));
  
  // Click Add Client button
  console.log('Clicking Add client...');
  const addBtn = await page.$x("//button[contains(text(), '+ Add client')]");
  if (addBtn.length > 0) {
    await addBtn[0].click();
    console.log('Clicked Add client');
    
    await new Promise(r => setTimeout(r, 1000));
    
    // Type name
    console.log('Typing name...');
    await page.keyboard.type('Test Client Puppeteer');
    
    // Click Add Client submit button
    const submitBtn = await page.$x("//button[contains(text(), 'Add Client')]");
    if (submitBtn.length > 0) {
      await submitBtn[0].click();
      console.log('Clicked submit');
    } else {
      console.log('Could not find submit button');
    }
  } else {
    console.log('Could not find Add client button');
  }

  await new Promise(r => setTimeout(r, 2000));
  await browser.close();
  console.log('Done');
})();
