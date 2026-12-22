// HTML layouts for the store images. Sizes and colors follow the design spec for the store graphics.

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const PRIMARY = '#2563eb';
const WHITE = '#ffffff';

export function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function page(width, height, background, body) {
  return `<!doctype html>
<html lang="de"><head><meta charset="UTF-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: ${width}px; height: ${height}px; overflow: hidden; position: relative;
    background: ${background}; font-family: ${FONT}; -webkit-font-smoothing: antialiased; }
  .abs { position: absolute; }
  .line { white-space: nowrap; overflow: hidden; }
</style></head><body>${body}</body></html>`;
}

/** Layout A: headline, optional subline, unscaled viewer cut-out 1152 x 640. */
export function viewerScreenshot({ title, subtitle, image, isDark }) {
  const colors = isDark
    ? { background: '#121212', title: '#e4e4e7', subtitle: '#a1a1aa' }
    : { background: PRIMARY, title: WHITE, subtitle: WHITE };
  const border = isDark ? 'border: 1px solid #404040; border-bottom: 0;' : '';

  return page(
    1280,
    800,
    colors.background,
    `<h1 class="abs line" style="left:64px; top:48px; width:1152px; font-size:40px; line-height:48px; font-weight:700; color:${colors.title}">${escapeHtml(title)}</h1>
     <p class="abs line" style="left:64px; top:104px; width:1152px; font-size:24px; line-height:32px; color:${colors.subtitle}">${escapeHtml(subtitle)}</p>
     <img class="abs" src="${image}" style="left:64px; top:160px; width:1152px; height:640px; border-radius:12px 12px 0 0; ${border}">`,
  );
}

/** Layout B: headline, three bullet points and the popup on the right. */
export function popupScreenshot({ title, points, image, imageHeight }) {
  const items = points
    .map(
      (point) =>
        `<li style="display:flex; gap:12px; font-size:24px; line-height:36px; margin-bottom:16px"><span aria-hidden="true">✓</span>${escapeHtml(point)}</li>`,
    )
    .join('');

  return page(
    1280,
    800,
    PRIMARY,
    `<h1 class="abs" style="left:64px; top:200px; width:560px; font-size:48px; line-height:56px; font-weight:700; color:${WHITE}">${escapeHtml(title)}</h1>
     <ul class="abs" style="left:64px; top:344px; width:560px; padding:0; list-style:none; color:${WHITE}">${items}</ul>
     <img class="abs" src="${image}" style="left:704px; top:80px; width:525px; height:${imageHeight}px; border-radius:12px">`,
  );
}

/** Small promo tile 440 x 280. */
export function promoTile({ icon, name, claim }) {
  return page(
    440,
    280,
    PRIMARY,
    `<img class="abs" src="${icon}" style="left:176px; top:28px; width:88px; height:88px">
     <p class="abs line" style="left:0; top:132px; width:440px; text-align:center; font-size:30px; line-height:36px; font-weight:700; color:${WHITE}">${escapeHtml(name)}</p>
     <p class="abs" style="left:32px; top:180px; width:376px; text-align:center; font-size:20px; line-height:26px; color:${WHITE}">${escapeHtml(claim)}</p>`,
  );
}

/** Marquee 1400 x 560 with a viewer cut-out running off the right and bottom edges. */
export function marquee({ icon, name, claim, image }) {
  return page(
    1400,
    560,
    PRIMARY,
    `<img class="abs" src="${icon}" style="left:96px; top:96px; width:128px; height:128px">
     <p class="abs line" style="left:112px; top:248px; width:620px; font-size:56px; line-height:68px; font-weight:700; color:${WHITE}">${escapeHtml(name)}</p>
     <p class="abs" style="left:112px; top:332px; width:560px; font-size:30px; line-height:40px; color:${WHITE}">${escapeHtml(claim)}</p>
     <img class="abs" src="${image}" style="left:760px; top:72px; width:640px; height:488px; border-radius:12px 0 0 0">`,
  );
}
