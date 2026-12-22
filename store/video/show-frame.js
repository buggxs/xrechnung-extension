// Runs in the stage page and sets it to a state from timeline.mjs.
// state.page: 0 = XML, 1 = invoice view, 2 = extension settings; fractions are cross-fades.
window.showFrame = (state) => {
  const style = (id) => document.getElementById(id).style;
  const show = (id, opacity) => (style(id).opacity = opacity);
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const viewer = clamp(state.page);
  const settings = clamp(state.page - 1);

  document.getElementById('caption').textContent = state.caption;
  show('caption', state.captionOpacity);
  style('content').height = `${state.contentHeight}px`;
  show('viewer', viewer);
  show('viewer-hover', state.hover * viewer);
  show('settings-off', settings);
  show('settings-on', settings * state.toggle);
  for (const id of ['viewer', 'viewer-hover'])
    style(id).transform = `translateY(${-state.scroll}px)`;
  const opacity = { xml: 1 - viewer, viewer: viewer - settings, settings };
  for (const [id, value] of Object.entries(opacity)) {
    show(`tab-${id}-active`, value);
    show(`address-${id}`, value);
  }
  for (const [id, value] of [
    ['tab-viewer', viewer],
    ['tab-settings', settings],
  ]) {
    show(id, value);
    style(id).transform = `translateX(${(value - 1) * 60}px)`;
  }
  show('marker', state.marker);
  show('dim', state.sheet * 0.55);
  show('sheet', clamp(state.sheet * 2.5));
  style('sheet').transform = `translateY(${(1 - state.sheet) * 80}px)`;
  show('cursor', state.cursorOpacity);
  style('cursor').transform =
    `translate(${state.cursorX}px, ${state.cursorY}px) scale(${1 - state.press * 0.15})`;
  show('ring', state.press);
  style('ring').transform =
    `translate(${state.cursorX}px, ${state.cursorY}px) scale(${1.4 - state.press * 0.4})`;
  show('end', state.end);
  show('end-content', state.endContent);

  return new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
  );
};
