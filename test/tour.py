# Test the actual standalone file with Chrome. Run from the project directory with Playwright installed.
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
def tour(page):
 page.set_default_timeout(26000)
 page.wait_for_selector('#fade.off')
 def click(t):page.get_by_role('button',name=t,exact=True).click()
 def screenshot(s):
  if '--screens' in sys.argv: page.screenshot(path='/private/tmp/testarc'+str(s)+'.jpg',quality=91)
 for k in range(6):
  page.wait_for_selector('#fade.off')
  page.wait_for_timeout(650)
  print('level',k,page.locator('#date').inner_text(),flush=True)
  screenshot(k)
  page.click('#quest')
  page.wait_for_selector('.diagram')
  screenshot('p'+str(k))
  if k in [0,3]:page.locator('input').fill('50' if k==0 else '72')
  elif k==1:click('Upper');click('Lower')
  elif k==2:
   for _ in range(3):click('Next view')
   click('4 moons')
  elif k==4:click('Connect battery');click('Disconnect battery')
  else:click('Trace the spots');click('Helix')
  click('Record discovery →')
  if k==0:
   click('Keep exploring');page.wait_for_timeout(600);screenshot('approach')
   page.click('#extra');page.wait_for_selector('#sheet[open]')
   assert 'Field note' in page.locator('#inner').text_content()
   click('Return to the terrace');page.wait_for_timeout(400);screenshot('book')
   page.click('#quest')
  else:click('Walk to the portal →')
  if k==5:
   page.wait_for_selector('#sheet[open]');assert 'Journey complete' in page.locator('#inner').text_content()
   screenshot('end');click('Open field journal');screenshot('journal')
  else: page.wait_for_function("document.querySelector('#date').textContent.includes('"+['1020','1610','1665','1831','1952'][k]+"')")
 print('save',page.evaluate('localStorage.getItem("long-arc-1")'))
 page.reload()
 page.wait_for_selector('#fade.off')
 assert '1952' in page.locator('#date').inner_text()
 page.keyboard.press('Escape');page.click('#quality');click('Resume walk')
 page.wait_for_timeout(600)
 page.keyboard.press('j');page.locator('.row').first.click();page.locator('button.action').click()
 page.wait_for_function("document.getElementById('place').innerText=='Alexandria'")
 page.wait_for_timeout(800)
 print('completed',flush=True)
if __name__=='__main__':
 with sync_playwright() as p:
  b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
  page=b.new_page(viewport={'width':1152,'height':720})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:print(m.type,m.text[:300],flush=True))
  page.goto(Path('The Long Arc.html').absolute().as_uri())
  try:tour(page)
  finally:
   print(errors);page.screenshot(path='/private/tmp/testarcLast.jpg')
   b.close()
  assert not errors
