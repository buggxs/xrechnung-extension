// The stage: one HTML page that can show every moment of the video. show-frame.js sets it to a state.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LOCAL_SOURCE, NAME, ROOT } from '../extension-pages.mjs';
import { FONT, PRIMARY, escapeHtml } from '../layouts.mjs';

export const STAGE = { width: 1920, height: 1080 };
/** Page area of the browser window in stage pixels. */
export const CONTENT = { x: 160, y: 280, width: 1600, height: 744 };
const VIEWER_ADDRESS =
  'chrome-extension://efjlnknnlaiehpnblaklgafkbchhhdom/viewer/viewer.html';
const SETTINGS_ADDRESS =
  'chrome://extensions/?id=efjlnknnlaiehpnblaklgafkbchhhdom';

const STYLES = `
  * { box-sizing: border-box; margin: 0; }
  body { width: ${STAGE.width}px; height: ${STAGE.height}px; overflow: hidden; position: relative;
    background: ${PRIMARY}; font-family: ${FONT}; -webkit-font-smoothing: antialiased; }
  body > *, .layer { position: absolute; }
  .line { white-space: nowrap; overflow: hidden; }
  #caption { left: ${CONTENT.x}px; top: 50px; width: ${CONTENT.width}px; color: #ffffff;
    font-size: 62px; line-height: 80px; font-weight: 700; }
  #window { left: ${CONTENT.x}px; top: ${CONTENT.y - 108}px; width: ${CONTENT.width}px;
    overflow: hidden; border-radius: 16px; background: #ffffff; }
  #tabs { height: 52px; padding: 8px 16px 0 116px; display: flex; background: #d4d4d8; }
  .dot { position: absolute; top: 19px; width: 14px; height: 14px; border-radius: 50%; background: #a1a1aa; }
  .tab { position: relative; width: 420px; height: 44px; padding: 0 20px; line-height: 44px; font-size: 20px;
    color: #18181b; }
  .tab .layer { inset: 0; border-radius: 10px 10px 0 0; background: #f4f4f5; }
  .tab .line { position: relative; text-overflow: ellipsis; }
  #bar { height: 56px; padding: 8px 16px; background: #f4f4f5; }
  #address { position: relative; height: 40px; border-radius: 20px; background: #ffffff; font-size: 20px;
    line-height: 40px; color: #4b5563; }
  #address .layer { left: 24px; right: 24px; }
  #content { position: relative; height: ${CONTENT.height}px; overflow: hidden; background: #ffffff; }
  #content img { left: 0; top: 0; width: ${CONTENT.width}px; }
  /* Not scaled: the settings are lower than the page area while the window still shrinks. */
  #settings-off, #settings-on { height: 100%; object-fit: none; object-position: 0 0; background: #ffffff; }
  #marker { border: 6px solid ${PRIMARY}; border-radius: 12px; }
  #dim { inset: 0; background: #18181b; }
  #sheet { left: 640px; top: 160px; width: 640px; height: 905px; box-shadow: 0 16px 48px rgb(0 0 0 / 45%); }
  #ring { width: 72px; height: 72px; margin: -36px 0 0 -36px; border: 6px solid ${PRIMARY}; border-radius: 50%;
    box-shadow: 0 0 0 4px #ffffff, inset 0 0 0 4px #ffffff; }
  #cursor { width: 44px; height: 60px; transform-origin: 0 0; }
  #end { inset: 0; background: ${PRIMARY}; color: #ffffff; text-align: center; }
  #end img { display: block; width: 280px; height: 280px; margin: 220px auto 24px; }
  #end h1 { font-size: 110px; line-height: 132px; }
  #end p { margin-top: 28px; font-size: 56px; line-height: 72px; }
`;

const CURSOR = `<svg id="cursor" viewBox="0 0 22 30">
  <path d="M1 1 V23 L6.5 18 L10.5 27.5 L15 25.5 L11 16.5 H18.5 Z" fill="#18181b" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
</svg>`;

function image(id, url) {
  return `<img id="${id}" class="layer" src="${url}" decoding="sync">`;
}

function tab(id, title) {
  return `<div id="tab-${id}" class="tab"><div class="layer" id="tab-${id}-active"></div><div class="line">${escapeHtml(title)}</div></div>`;
}

function address(id, text) {
  return `<div id="address-${id}" class="layer line">${escapeHtml(text)}</div>`;
}

function browserWindow(captures) {
  return `<div id="window">
    <div id="tabs">
      <i class="dot" style="left:24px"></i><i class="dot" style="left:48px"></i><i class="dot" style="left:72px"></i>
      ${tab('xml', LOCAL_SOURCE.split('/').at(-1))}
      ${tab('viewer', captures.viewerTitle)}
      ${tab('settings', captures.settingsTitle)}
    </div>
    <div id="bar"><div id="address">
      ${address('xml', LOCAL_SOURCE)}${address('viewer', VIEWER_ADDRESS)}${address('settings', SETTINGS_ADDRESS)}
    </div></div>
    <div id="content">
      ${image('xml', captures.xml)}
      ${image('viewer', captures.viewer)}
      ${image('viewer-hover', captures.viewerHover)}
      ${image('settings-off', captures.settingsOff)}
      ${image('settings-on', captures.settingsOn)}
      <div id="marker" class="layer"></div>
    </div>
    <div id="dim" class="layer"></div>
  </div>`;
}

function markerPosition({ x, y, width, height }) {
  return `left:${x - 12}px; top:${y - 4}px; width:${width + 24}px; height:${height + 8}px`;
}

export function stageHtml(language, captures, closingLine) {
  const icon = pathToFileURL(join(ROOT, 'images', 'icon-inverse.svg')).href;
  const script = new URL('show-frame.js', import.meta.url).href;

  return `<!doctype html>
<html lang="${language}"><head><meta charset="UTF-8"><style>${STYLES}
  #marker { ${markerPosition(captures.settingRow)} }</style></head><body>
  <h1 id="caption" class="line"></h1>
  ${browserWindow(captures)}
  <img id="sheet" src="${captures.sheet}" decoding="sync">
  <div id="ring"></div>${CURSOR}
  <div id="end"><div id="end-content"><img src="${icon}" decoding="sync"><h1>${NAME}</h1><p class="line">${escapeHtml(closingLine)}</p></div></div>
  <script src="${script}"></script>
</body></html>`;
}
