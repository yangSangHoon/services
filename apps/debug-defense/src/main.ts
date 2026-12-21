import { track } from '@lab/core/track';
import './share.js';
import './game.js';

declare global {
  interface Window {
    /** 바닐라 JS 게임 코드(game.js, share.js)가 앱 안 이벤트를 남길 때 쓴다 */
    labTrack?: (event: string) => void;
  }
}

const APP = 'debug-defense';
window.labTrack = (event) => track(APP, event);

track(APP);
if (new URLSearchParams(location.search).get('utm_source')?.startsWith('share-')) track(APP, 'shared-open');
trackReturn();

/** 재방문: 첫 방문일을 기기에 기억해 두고, 하루 한 번 new / return-d1(다음 날) / return(그 이후)을 남긴다 */
function trackReturn() {
  const day = (d: Date) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / 86_400_000);
  const today = day(new Date());
  try {
    const key = 'debug-defense:visits';
    const v = JSON.parse(localStorage.getItem(key) ?? 'null') as { first: number; last: number } | null;
    if (v?.last === today) return;
    localStorage.setItem(key, JSON.stringify({ first: v?.first ?? today, last: today }));
    track(APP, !v ? 'new' : today - v.first === 1 ? 'return-d1' : 'return');
  } catch {
    /* 저장소를 못 쓰는 브라우저는 재방문을 세지 않는다 */
  }
}
