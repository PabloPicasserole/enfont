import { Bar, Stage, Text, Window } from '../../kit'
import './hero.css'

// enFont README hero, a still. Panel over product: the developer's own page
// (a fictional listening club) in a browser, its headline just switched to
// Fraunces and outlined by inspect mode; the enFont panel in front, straddling
// the window's right edge over the page's art, with compare slot B lit.
//
// Real strings: the headline, the inspect label, and in the panel its name,
// the role, the font, the weight, and the compare slots. Everything else is
// filler.

export default function EnfontHero() {
  return (
    <Stage width={880} height={460} initial={{}} className="efh">
      {(_s, _rect, layout) => (
        <>
          <Window url="localhost:5173" className="efh-win">
            <div className="efh-page">
              <div className="efh-nav">
                <span className="efh-logo"><span className="efh-disc" /><Bar w={58} h={10} r={3} tone={4} /></span>
                <span className="efh-links"><Bar w={44} tone={3} /><Bar w={52} tone={3} /><Bar w={36} tone={3} /></span>
              </div>
              <div className="efh-art" aria-hidden="true"><span /></div>
              <div className="efh-copy">
                <Bar w={120} h={7} r={3} tone={3} />
                <div className="efh-head" data-target="headline">
                  <span className="efh-box" />
                  <span className="efh-tag">Fraunces · 600 · 88px</span>
                  <div className="efh-h">After<br /><em>hours.</em></div>
                </div>
                <div className="efh-lines">
                  <Bar w={300} h={8} r={3} tone={2} />
                  <Bar w={268} h={8} r={3} tone={2} />
                  <Bar w={196} h={8} r={3} tone={2} />
                </div>
              </div>
            </div>
          </Window>

          <section className="efh-panel" data-target="panel">
            <div className="efh-top">
              <span className="efh-brand"><span className="efh-mark">en</span><Text className="efh-name">enFont</Text></span>
              <span className="efh-icons"><Bar w={12} h={12} r={6} tone={2} /><Bar w={12} h={12} r={6} tone={2} /><Bar w={12} h={12} r={6} tone={2} /></span>
            </div>
            <div className="efh-tabs">
              <span className="efh-tab on">Type</span>
              {[30, 36, 40, 34].map((w, i) => <span key={i} className="efh-tab"><Bar w={w} h={6} r={3} tone={2} className="efh-darkbar" /></span>)}
            </div>
            <div className="efh-row">
              <span className="efh-select">Headlines<span className="efh-caret" /></span>
              <Bar w={52} h={6} r={3} tone={2} className="efh-darkbar" />
            </div>
            <div className="efh-row">
              <span className="efh-step">‹</span>
              <span className="efh-font">Fraunces</span>
              <span className="efh-step">›</span>
              <span className="efh-step efh-heart">♥</span>
            </div>
            <div className="efh-slider">
              <div className="efh-slabel"><span>Weight</span><span className="efh-val">600</span></div>
              <div className="efh-track"><span style={{ width: '62%' }} /></div>
            </div>
            <div className="efh-slider">
              <div className="efh-slabel"><Bar w={64} h={6} r={3} tone={2} className="efh-darkbar" /><Bar w={30} h={6} r={3} tone={2} className="efh-darkbar" /></div>
              <div className="efh-track"><span style={{ width: '24%' }} /></div>
            </div>
            <div className="efh-foot">
              <span className="efh-cmp">Compare</span>
              <span className="efh-slot filled">A</span>
              <span className="efh-slot on">B</span>
              <span className="efh-slot filled">C</span>
              <span className="efh-orig"><Bar w={48} h={6} r={3} tone={2} className="efh-darkbar" /></span>
            </div>
          </section>
        </>
      )}
    </Stage>
  )
}
