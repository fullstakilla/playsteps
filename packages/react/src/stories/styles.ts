// Low-specificity defaults. The whole sheet is absent when unstyled is set.
export const styles = `
:where(dialog[data-ps-styled]) {
  --ps-accent: #6442df;
  --ps-background: #fff;
  --ps-radius: 24px;
  color: #201d29;
  font: inherit;
  background: var(--ps-background);
  border: none;
  padding: 0;
  margin: auto;
  border-radius: var(--ps-radius);
  box-sizing: border-box;
  width: min(440px, 94vw);
  height: min(740px, 92dvh);
  max-width: none;
  max-height: none;
  overflow: hidden;
  box-shadow: 0 16px 70px #08051c42;
}
:where(dialog[data-ps-styled][open]) {display: flex; flex-direction: column}
:where(dialog[data-ps-styled])::backdrop {background: rgb(18 14 35 / 62%)}
:where([data-ps-styled] [data-ps-part="header"],[data-ps-styled] [data-ps-part="footer"]) {
  display:flex;
  align-items:center;
  gap:12px;
  padding:18px 22px;
  justify-content:space-between;
}
:where([data-ps-styled] [data-ps-part="header"]) {flex-wrap:wrap;justify-content:flex-end;touch-action:pinch-zoom}
:where([data-ps-styled] [data-ps-part="progress"]) {display:flex;gap:5px;width:100%}
:where([data-ps-styled] [data-ps-part="segment"]) {height:4px;flex:1;background:#8884;overflow:hidden;border-radius:20px}
:where([data-ps-styled] [data-ps-part="fill"]) {
  display:block;height:100%;background:var(--ps-accent);
  transform:scaleX(var(--ps-progress));transform-origin:left;
}
:where([data-ps-styled] [data-ps-part="segment"][data-state="past"]) {opacity:.55}
:where([data-ps-styled] [data-ps-part="slide"]) {
  padding:0 24px;
  flex:1;
  overflow:auto;
  overscroll-behavior:contain;
  touch-action:pan-y pinch-zoom;
  overflow-wrap:anywhere;
}
:where([data-ps-styled] [data-ps-part="slide"]:focus) {outline:none}
:where([data-ps-styled] button[data-ps-part]) {
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor:pointer;
  border:none;
  background:transparent;
  color:inherit;
  min-height:44px;
  padding: 0 12px;
  border-radius:999px;
}
:where([data-ps-styled] button[data-ps-part="next"]) {padding:0 24px;background:var(--ps-accent);color:white}
:where([data-ps-styled] button[data-ps-part]:disabled){opacity:.42;cursor:default}
:where([data-ps-styled] button[data-ps-part]:focus-visible){outline:3px solid var(--ps-accent);outline-offset:2px}
@media (max-width: 600px) {
  :where(dialog[data-ps-styled]) {
    width:100%;height:var(--ps-viewport-height,100dvh);border-radius:0;
    top:var(--ps-viewport-top,0px);bottom:auto;margin:0;

    padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  }
}
`
