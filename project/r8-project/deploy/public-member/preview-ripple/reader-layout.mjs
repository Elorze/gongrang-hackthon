// Only decorates the anonymous read-only preview; leave workspace data and scripts intact.
export function editorialReader(html) {
  const start = html.indexOf('<aside class="v2-pane v2-pane--rail">');
  const main = html.indexOf('<main class="v2-pane v2-pane--main">', start);
  if (start < 0 || main < start) throw Error('Reader shell changed');
  html = html.slice(0,start) + html.slice(main);
  const header = /<header class="room-head">(<details id="semi-login">[\s\S]*?<\/details>)<small>([^<]*)<\/small><h1>([^<]*)<\/h1><span>([^<]*)<\/span><\/header>/;
  if (!header.test(html)) throw Error('Expected guest header');
  return html.replace('class="v2-root room"','class="v2-root room" data-reader-layout="gongrang-folio-1"')
    .replace(header, (_,notice,kicker,title,meta) => `<div class="reader-top"><strong>共壤</strong><a class="reader-return" href="/journey/"><span aria-hidden="true">←</span> 返回菌丝网络</a></div><header class="room-head"><small>${kicker}</small><h1>${title}</h1><span>${meta}</span></header>${notice}`)
    .replace('aria-label="空间视图">','aria-label="空间视图"><strong class="reader-index">阅读目录</strong>');
}
