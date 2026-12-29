"""Browser fallback and seasonal rollover checks with simulated local voices."""
import datetime
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME'))
    for width in (412, 1366):
        page = browser.new_page(viewport={'width':width, 'height':850}, timezone_id='Europe/London')
        page.set_default_timeout(6000)
        errors = []
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});
          Object.defineProperty(window,'speechSynthesis',{value:{
            getVoices:()=>[{lang:'en-GB',localService:true},{lang:'la',localService:!!window.latin}],
            speak:item=>window.spoken=item,cancel:()=>{}
          }});
          window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};""")
        page.clock.install(time=datetime.datetime.fromisoformat('2027-03-25T17:59:45+00:00'))
        page.goto(os.getenv('URL','http://127.0.0.1:8040/'))
        page.click('[data-mode=latin]')
        page.click('#audio')
        assert 'No local Latin' in page.inner_text('#message')
        page.evaluate('window.latin=true')
        page.click('#audio')
        assert page.evaluate("spoken.lang==='la' && spoken.text.includes('Divinum auxilium')")
        page.click('#audio')
        page.click('#record')
        assert 'tab only' in page.inner_text('#confirmation')
        page.clock.fast_forward(17000)
        assert 'Triduum' in page.inner_text('h1')
        assert not page.is_visible('#audio')
        page.clock.set_system_time(datetime.datetime.fromisoformat('2027-03-28T00:01:00+00:00'))
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        assert 'Regina Caeli' in page.inner_text('h1')
        assert page.is_visible('#record')
        assert not errors, errors
        print(width,'storage denial, narration, 18:00 rollover and Easter resume passed')
        page.close()
