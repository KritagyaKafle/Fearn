import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('BROWSER ERROR:', msg.text());
  });
  page.on('pageerror', err => console.log('BROWSER EXCEPTION:', err.message));

  try {
    await page.goto('http://localhost:5173/clients');
    console.log('Navigated to Clients');
    await new Promise(r => setTimeout(r, 1000));

    // Click 'Add Client' button
    const btns = await page.$$('button');
    let addBtn = null;
    for (const btn of btns) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && text.includes('Add Client')) addBtn = btn;
    }
    
    if (addBtn) {
      console.log('Found Add Client button, clicking...');
      await addBtn.click();
      await new Promise(r => setTimeout(r, 500));
      
      console.log('Typing name...');
      await page.keyboard.type('Test Client');
      
      const modalBtns = await page.$$('button');
      for (const btn of modalBtns) {
        const text = await page.evaluate(el => el.textContent, btn);
        if (text && text.includes('Add Client')) {
          console.log('Clicking save...');
          await btn.click();
        }
      }
      
      await new Promise(r => setTimeout(r, 1000));
      console.log('Done waiting after save');
    } else {
      console.log('Could not find Add Client button');
    }

  } catch (err) {
    console.error("Test script failed:", err);
  } finally {
    await browser.close();
    console.log('Finished script');
  }
})();
