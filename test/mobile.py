from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(Path('The Long Arc.html').absolute().as_uri())
 page.wait_for_selector('#fade.off')
 page.wait_for_timeout(600)
 stick=page.locator('#joystick').bounding_box()
 before=page.locator('#task').text_content()
 touch=b.contexts[0].new_cdp_session(page)
 x=stick['x']+stick['width']*.5
 y=stick['y']+stick['height']*.5
 def move(event,offset):touch.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[] if event=='touchEnd' else [dict(x=x,y=y+offset)]))
 move('touchStart',0);move('touchMove',-32)
 page.wait_for_timeout(850)
 move('touchEnd',0)
 page.wait_for_timeout(250)
 print(before,page.locator('#task').text_content())
 assert before!=page.locator('#task').text_content()
 page.tap('#quest');page.wait_for_selector('.diagram');page.locator('input').fill('50')
 page.locator('#inner .action').tap()
 page.get_by_role('button',name='Find field note').tap()
 page.wait_for_selector('dialog[open]')
 assert 'Field note' in page.locator('#inner').text_content()
 page.tap('#dismiss')
 page.tap('#menuBtn');page.tap('#quality');page.tap('#dismiss')
 page.tap('#sound');page.tap('#sound')
 assert not errors,errors
 print('Touch controls, experiment, reading terrace and settings passed.')
 b.close()
