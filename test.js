import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('BROWSER ERROR:', msg.text());
  });
  page.on('pageerror', err => console.log('BROWSER EXCEPTION:', err.message));

  try {
    await page.goto('http://localhost:5173/');
    console.log('Navigated to Home');
    await new Promise(r => setTimeout(r, 1000));

    // Inject a client directly into localStorage to guarantee it exists
    await page.evaluate(() => {
      const state = {
        state: {
          settings: { baseCurrency: 'USD', monthlyGoal: 10000, isSetupComplete: true },
          clients: [
            { id: '123', name: 'Test Client', defaultCurrency: 'USD', group: 'default', isArchived: false, notes: '' }
          ],
          payments: [],
          clientGroups: [{ id: 'default', name: 'Ungrouped', color: '#737D86' }]
        },
        version: 1
      };
      localStorage.setItem('fearn-storage', JSON.stringify(state));
    });
    
    // Reload to apply localStorage
    await page.reload();
    await new Promise(r => setTimeout(r, 1000));
    
    // Go to /clients
    await page.goto('http://localhost:5173/clients');
    await new Promise(r => setTimeout(r, 1000));

    // Find client card and click
    const cards = await page.$$('.bg-surface.rounded-xl.p-\\[24px\\]');
    console.log(`Found ${cards.length} cards`);
    if (cards.length > 0) {
      console.log('Clicking the client card to open ClientDetail...');
      await cards[0].click();
      await new Promise(r => setTimeout(r, 1000));
      
      const editBtn = await page.$$("button");
      let foundEdit = false;
      for (const btn of editBtn) {
        const text = await page.evaluate(el => el.textContent, btn);
        if (text && text.includes('Edit')) foundEdit = true;
      }
      console.log('Did ClientDetail open (found Edit button)?', foundEdit);
    }
  } catch (err) {
    console.error("Test script failed:", err);
  } finally {
    await browser.close();
    console.log('Done');
  }
})();
