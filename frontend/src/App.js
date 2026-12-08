import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// Public Lithuanian TV and radio streams (HLS). Some may be geo-blocked or restricted by the broadcaster.
// UI language: Lithuanian if the browser is set to Lithuanian, otherwise English.
const LT = (navigator.language || '').toLowerCase().startsWith('lt');
const T = LT ? {
  pick: 'Pasirink kanalą…', connecting: (n) => 'Jungiamasi prie ' + n + '…',
  failed: (n) => 'Nepavyko paleisti „' + n + '“. Kanalas gali būti su geoblokais ar apribojimais. Pabandyk kitą.',
  noHls: 'Tavo naršyklė nepalaiko HLS.', channels: 'Kanalai', TV: 'Televizija', Radio: 'Radijas',
  note: 'Dalis kanalų gali neveikti dėl transliuotojų apribojimų (geoblokas, DRM). Geriausiai veikia iš Lietuvos. LRT — vieši, nemokami srautai.',
} : {
  pick: 'Choose a channel…', connecting: (n) => 'Connecting to ' + n + '…',
  failed: (n) => 'Could not play "' + n + '". The channel may be geo-blocked or restricted. Try another one.',
  noHls: 'Your browser does not support HLS.', channels: 'Channels', TV: 'Television', Radio: 'Radio',
  note: 'Some channels may not work because of broadcaster restrictions (geo-blocking, DRM). Works best from Lithuania. LRT streams are public and free.',
};
const CHANNELS = [
  { g: 'TV', lrt: 'LTV1', name: 'LRT televizija', icon: '📺', desc: LT ? 'Nacionalinis transliuotojas' : 'National broadcaster', url: 'https://stream-syncwords.lrt.lt/out/v1/channel-group-lrt-portal-prod-01/channel-lrt-portal-prod-01/endpoint-lrt-portal-prod-01/index.m3u8' },
  { g: 'TV', lrt: 'LTV2', name: 'LRT Plius', icon: '🎭', desc: LT ? 'Kultūra ir sportas' : 'Culture and sport', url: 'https://stream-live.lrt.lt/plius/master.m3u8' },
  { g: 'TV', lrt: 'WORLD', name: 'LRT Lituanica', icon: '🌍', desc: LT ? 'Lietuviams pasaulyje' : 'For Lithuanians abroad', url: 'https://stream-live.lrt.lt/lituanica/master.m3u8' },
  { g: 'TV', name: 'Delfi TV', icon: '📰', desc: LT ? 'Naujienų portalas' : 'News portal', url: 'https://s1.dcdn.lt/live/televizija/playlist.m3u8' },
  { g: 'TV', name: 'Lietuvos Rytas TV', icon: '🗞️', desc: LT ? 'Žinios ir laidos' : 'News and shows', url: 'https://live.lietuvosryto.tv/live/hls/eteris.m3u8' },
  { g: 'TV', name: 'M-1', icon: '🎵', desc: LT ? 'Muzikinis kanalas' : 'Music channel', url: 'https://m-1.data.lt/m-1/smil:m-1.smil/playlist.m3u8' },
  { g: 'Radio', lrt: 'LR', name: 'LRT Radijas', icon: '📻', desc: LT ? 'Pirmoji programa' : 'Main radio station', url: 'https://stream-live.lrt.lt/radijas/master.m3u8' },
  { g: 'Radio', lrt: 'Klasika', name: 'LRT Klasika', icon: '🎼', desc: LT ? 'Klasikinė muzika' : 'Classical music', url: 'https://stream-live.lrt.lt/klasika/master.m3u8' },
  { g: 'Radio', lrt: 'Opus', name: 'LRT Opus', icon: '🎧', desc: LT ? 'Alternatyva' : 'Alternative music', url: 'https://stream-live.lrt.lt/opus/master.m3u8' },
  { g: 'Radio', name: '10 FM', icon: '🎙️', desc: LT ? 'Muzika, AI žinios ir orai' : 'Music, AI news and weather', mp3: true, url: 'https://desktop-vo10fn0.tailca3915.ts.net/stream' },
  { g: 'Radio', name: 'Power Hit Radio', icon: '⚡', desc: LT ? 'Populiari muzika' : 'Pop hits', url: 'https://cdnlb.tvplayhome.lt/live/eds/PWR_LTU_Live/GO3_LIVE_HLS/PWR_LTU_Live.m3u8' },
];

const C = {
  page: { minHeight: '100dvh', background: '#0b0f17', color: '#eaf0f7', fontFamily: '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif' },
  wrap: { maxWidth: 1200, margin: '0 auto', padding: '0 16px 30px' },
  header: { display: 'flex', alignItems: 'center', gap: 12, padding: '16px 2px 12px' },
  flag: { width: 38, height: 38, borderRadius: 10, overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  layout: { display: 'grid', gridTemplateColumns: '1fr', gap: 16 },
  player: { background: '#000', borderRadius: 16, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.5)', position: 'relative' },
  ratio: { position: 'relative', width: '100%', aspectRatio: '16/9', background: '#000' },
  video: { position: 'absolute', inset: 0, width: '100%', height: '100%', background: '#000' },
  overlay: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 20, background: 'radial-gradient(circle at 50% 40%,rgba(30,40,60,.6),rgba(0,0,0,.85))' },
  list: { background: 'rgba(22,30,45,.85)', border: '1px solid rgba(255,255,255,.09)', borderRadius: 16, padding: 12, height: 'fit-content' },
  ch: (on) => ({ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px', borderRadius: 12, width: '100%', textAlign: 'left', marginBottom: 4, cursor: 'pointer', color: '#eaf0f7', background: on ? 'rgba(255,176,32,.14)' : 'transparent', border: on ? '2px solid rgba(255,176,32,.5)' : '2px solid transparent' }),
  ci: { width: 40, height: 40, borderRadius: 10, background: '#111826', display: 'grid', placeItems: 'center', fontSize: 20, flexShrink: 0 },
};

const LRT_API = 'https://www.lrt.lt/servisai/stream_url/live/get_live_url.php?channel=';
// LRT signs its links per viewer, so ask for a fresh one each time
async function streamUrl(ch) {
  if (!ch.lrt) return ch.url;
  const r = await fetch(LRT_API + encodeURIComponent(ch.lrt), { cache: 'no-store' });
  const j = await r.json();
  const u = j && j.response && j.response.data && j.response.data.content;
  if (!u) throw new Error('no url');
  return u.trim();
}

function App() {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const tokenRef = useRef(0);
  const [current, setCurrent] = useState(-1);
  const [status, setStatus] = useState(T.pick);
  const [loading, setLoading] = useState(false);
  const [clock, setClock] = useState('');
  const [wide, setWide] = useState(window.innerWidth >= 860);

  useEffect(() => {
    const t = setInterval(() => setClock(new Date().toLocaleTimeString(LT ? 'lt-LT' : undefined)), 1000);
    const r = () => setWide(window.innerWidth >= 860);
    window.addEventListener('resize', r);
    return () => { clearInterval(t); window.removeEventListener('resize', r); };
  }, []);

  const play = async (i) => {
    const ch = CHANNELS[i];
    const my = ++tokenRef.current;
    setCurrent(i); setLoading(true); setStatus(T.connecting(ch.name));
    const video = videoRef.current;
    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }
    video.removeAttribute('src'); video.load();
    const onErr = () => { if (my !== tokenRef.current) return; setLoading(false); setStatus(T.failed(ch.name)); };
    const ok = () => { setLoading(false); setStatus(''); };
    let url;
    try { url = await streamUrl(ch); } catch (e) { onErr(); return; }
    if (my !== tokenRef.current) return;
    const Hls = window.Hls;
    if (ch.mp3) {
      video.src = url;
      video.addEventListener('playing', ok, { once: true });
      video.addEventListener('error', onErr, { once: true });
      video.play().catch(() => {});
    } else if (Hls && Hls.isSupported()) {
      const hls = new Hls({ maxBufferLength: 20 });
      hlsRef.current = hls;
      hls.loadSource(url); hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { ok(); video.play().catch(() => {}); });
      hls.on(Hls.Events.ERROR, (e, d) => { if (d.fatal) onErr(); });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
      video.addEventListener('loadedmetadata', () => { ok(); video.play().catch(() => {}); }, { once: true });
      video.addEventListener('error', onErr, { once: true });
    } else { setLoading(false); setStatus(T.noHls); }
  };

  const ch = current >= 0 ? CHANNELS[current] : null;
  let lastG = null;

  return (
    <div style={C.page}>
      <div style={C.wrap}>
        <div style={C.header}>
          <div style={C.flag}><div style={{ flex: 1, background: '#fdb913' }} /><div style={{ flex: 1, background: '#006a44' }} /><div style={{ flex: 1, background: '#c1272d' }} /></div>
          <h1 style={{ flex: 1, fontSize: 20, fontWeight: 800 }}>Lithuania TV</h1>
          <div style={{ fontSize: 13, color: '#90a0b5' }}>{clock}</div>
        </div>
        <div style={{ ...C.layout, gridTemplateColumns: wide ? '1fr 320px' : '1fr' }}>
          <div>
            <div style={C.player}>
              <div style={C.ratio}>
                <video ref={videoRef} style={C.video} controls autoPlay playsInline />
                {(status || loading) && (
                  <div style={C.overlay}>
                    {loading && <div className="spin" />}
                    <div style={{ fontSize: 14, color: '#90a0b5', maxWidth: 360, lineHeight: 1.5 }}>{status}</div>
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, padding: '0 4px' }}>
              <div style={{ ...C.ci, width: 52, height: 52, fontSize: 24 }}>{ch ? ch.icon : '📺'}</div>
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 18 }}>{ch ? ch.name : '—'}</b>
                <div style={{ fontSize: 13, color: '#90a0b5' }}>{ch ? ch.desc : ''}</div>
              </div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#e23c3c', color: '#fff', fontSize: 12, fontWeight: 700, padding: '5px 11px', borderRadius: 20 }}>● LIVE</span>
            </div>
          </div>
          <div style={C.list}>
            <h2 style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.3, color: '#90a0b5', fontWeight: 700, margin: '6px 6px 10px' }}>📺 {T.channels}</h2>
            {CHANNELS.map((c, i) => {
              const head = c.g !== lastG ? (lastG = c.g) : null;
              return (
                <React.Fragment key={i}>
                  {head && <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: '#90a0b5', margin: '12px 6px 6px', fontWeight: 700 }}>{T[c.g]}</div>}
                  <button style={C.ch(i === current)} onClick={() => play(i)}>
                    <span style={C.ci}>{c.icon}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ fontSize: 14.5, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</b>
                      <span style={{ fontSize: 11.5, color: '#90a0b5' }}>{c.desc}</span>
                    </span>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2fcf6b' }} />
                  </button>
                </React.Fragment>
              );
            })}
            <div style={{ fontSize: 11.5, color: '#90a0b5', lineHeight: 1.5, marginTop: 10, padding: 10, background: 'rgba(255,176,32,.08)', borderRadius: 10 }}>
              {T.note}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
