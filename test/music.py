"""Run from The-Long-Arc with Python Playwright and Chrome installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright

# Observe the game's actual media element, including a detached new Audio().
# A parallel meter lets us detect Web Audio mute without changing the mix.
PROBE = """
const played = new Set(), routed = new Set(), meters = [];
const play = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function(...args) {
  if (this instanceof HTMLAudioElement) played.add(this);
  return play.apply(this, args);
};
const connect = AudioNode.prototype.connect;
AudioNode.prototype.connect = function(dest, ...args) {
  if (this instanceof MediaElementAudioSourceNode) routed.add(this.mediaElement);
  if (dest === this.context.destination) {
    const meter = this.context.createAnalyser();
    connect.call(this, meter);
    meters.push(meter);
  }
  return connect.call(this, dest, ...args);
};
window.score = () => [...played].filter(a => a.loop);
window.audible = () => score().some(a => !a.paused && !a.muted && a.volume > 0 &&
  (!routed.has(a) || meters.some(m => {
    const samples = new Float32Array(m.fftSize);
    m.getFloatTimeDomainData(samples);
    return m.context.state === 'running' && samples.some(s => Math.abs(s) > 0.0001);
  })));
"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1100, 'height': 720})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script(PROBE)
    page.goto(Path('The Long Arc.html').absolute().as_uri())
    page.wait_for_selector('#fade.off')
    page.keyboard.press('w')
    page.wait_for_function('score()[0]?.currentTime > 1 && audible()')
    page.click('#sound')
    page.wait_for_function('!audible()')
    paused_at = page.evaluate('score()[0].currentTime')
    page.click('#sound')
    page.wait_for_function('t => audible() && score()[0].currentTime > t + .3', arg=paused_at)

    before = page.evaluate('score()[0].currentTime')
    page.click('#journal')
    page.wait_for_timeout(450)
    page.click('#dismiss')
    assert page.evaluate('score().length === 1 && score()[0].currentTime') > before

    page.click('#menuBtn')
    slider = page.locator('#sheet #musicVolume')
    initial = slider.input_value()
    slider.press('Home')
    slider.press('ArrowRight')
    volume = slider.input_value()
    assert volume != initial
    page.click('#dismiss')
    page.click('#quest')
    page.locator('.options input').fill('50')
    page.locator('#inner .action').click()
    page.get_by_role('button', name='Walk to the portal →').click()
    page.wait_for_function("document.querySelector('#place').textContent === 'Cairo'")
    assert page.evaluate('score().length === 1 && score()[0].currentTime') > before
    for reload in (False, True):
        if reload:
            page.reload()
        page.wait_for_selector('#fade.off')
        page.click('#menuBtn')
        assert slider.input_value() == volume
    assert not errors, errors
    print('Music playback, master mute, journal, portal and saved volume passed.')
    browser.close()
