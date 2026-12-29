"""Run against a local test server. Supply CHROME and optionally AXE."""
from playwright.sync_api import sync_playwright
import os, datetime
from pathlib import Path
url=os.getenv('URL','http://127.0.0.1:8040/')
out=Path(os.getenv('OUT','/tmp'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'))
 for w,h in [(412,915),(1366,768),(320,568),(360,800),(390,844),(768,1024),(1920,1080)]:
  c=b.new_context(viewport=dict(width=w,height=h),color_scheme='dark' if w<500 else 'light',timezone_id='Europe/London',has_touch=w<800,is_mobile=w<500)
  page=c.new_page()
  page.set_default_timeout(7000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.clock.install(time=datetime.datetime.fromisoformat('2027-01-12T09:00:00+00:00'))
  page.goto(url)
  page.wait_for_function("document.querySelector('#offline').textContent.startsWith('Ready')")
  click=page.click
  def check():
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,page.evaluate('document.documentElement.scrollWidth'))
   assert not errors,errors
  def audit(name):
   if os.getenv('AXE') and w in [412,1366,320]:
    page.add_script_tag(path=os.environ['AXE'])
    issues=page.evaluate('''async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])''')
    if issues:print('AXE',w,name,issues,flush=True)
    assert not issues,issues
  check()
  audit('open')
  page.evaluate("document.documentElement.style.fontSize='200%'")
  check()
  click("#open")
  check()
  page.keyboard.press("Escape")
  page.evaluate("document.documentElement.style.fontSize=''")
  click('#open')
  click('#bells summary')
  check()
  audit('settings')
  with page.expect_download() as dl: click('#export')
  assert 'Regina Caeli' in Path(dl.value.path()).read_text()
  click('[data-view=guided]')
  click('[data-text_size=large]')
  page.keyboard.press('Escape')
  assert page.evaluate('document.activeElement.id')=='open'
  for date in ['2027-01-12','2027-03-28']:
   page.clock.set_system_time(datetime.datetime.fromisoformat(date+'T09:00:00+00:00'))
   page.evaluate("window.dispatchEvent(new Event('pageshow'))")
   for lang in ['traditional','contemporary','latin']:
    click('[data-mode='+lang+']')
    assert page.locator('article').get_attribute('lang')==('la' if lang=='latin' else 'en')
    for i in range(4):
     check()
     assert page.inner_text('#position')==f'STEP {i+1} OF 4'
     if i==3:assert 'Amen' in page.inner_text('article')
     if i==0 and lang=='latin' and date.endswith('28'):
      page.screenshot(path=out/f'easter{w}.png')
      audit('guided')
     click('#next')
  click('#open')
  click('#hide')
  click('[data-view=full]')
  click('#close')
  assert not page.locator('#history').is_visible() and not page.locator('#record').count()
  click('#open')
  click('#hide')
  click('#close')
  click('#record')
  click('#history summary')
  click('#prev')
  click('#later')
  check()
  audit('history')
  c.set_offline(True)
  page.close()
  page=c.new_page()
  page.goto(url+'?source=home')
  assert page.locator('article').get_attribute('lang')=='la'
  assert page.evaluate("JSON.parse(localStorage.angelus_streak).total")==1
  page.goto(url)
  assert page.locator('article').is_visible()
  c.close()
  print(w,'passed',flush=True)
