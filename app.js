(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const data = window.BENCH_DATA;
  const config = window.SITE_CONFIG;
  const text = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = (value) => { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : null; } catch { return null; } };
  $$('[data-dataset]').forEach(a => a.href = safeUrl(config.datasetUrl) || 'https://huggingface.co/datasets/susu0521/M3_Bench');
  if (safeUrl(config.arxivUrl)) $$('[data-arxiv]').forEach(a => { a.href = safeUrl(config.arxivUrl); a.target = '_blank'; a.rel = 'noopener'; a.classList.remove('unavailable'); a.removeAttribute('aria-disabled'); a.removeAttribute('tabindex'); a.innerHTML = '<span class="paper-icon" aria-hidden="true">▤</span> Read the paper <span aria-hidden="true">↗</span>'; });
  $('.menu-toggle').addEventListener('click', () => { const opened = $('.site-header nav').classList.toggle('open'); $('.menu-toggle').setAttribute('aria-expanded', String(opened)); $('.menu-toggle').setAttribute('aria-label', opened ? 'Close navigation' : 'Open navigation'); });
  $$('.site-header nav a').forEach(a => a.addEventListener('click', () => { $('.site-header nav').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded','false'); }));
  for (const domain of ['IKEA','LEGO','Industrial']) { const ex = data.examples.find(x => x.field === domain && x.kind === 'main'); $('#hero-' + domain.toLowerCase()).src = ex.images[0]; }

  const dialog = $('#image-dialog');
  function zoom(src, alt) { const image = $('#dialog-image'); image.src = src; image.alt = alt; image.className = 'fit'; dialog.showModal(); document.body.classList.add('image-dialog-open'); }
  $$('[data-lightbox]').forEach(b => b.addEventListener('click', () => zoom(b.dataset.lightbox, b.querySelector('img')?.alt || 'Figure')));
  $('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.remove('image-dialog-open'));
  dialog.addEventListener('click', e => { if(e.target === dialog) { const r = dialog.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  $('#dialog-image').addEventListener('click', e => e.target.classList.toggle('fit'));

  const sampleState = { domain: 'IKEA', kind: 'main', image: 0, turn: 0, selected: null, revealed: false };
  const currentExample = () => data.examples.find(x => x.field === sampleState.domain && x.kind === sampleState.kind);
  function renderImages() {
    const ex = currentExample();
    $('#sample-image').src = ex.images[sampleState.image];
    $('#sample-image').alt = `${ex.field} manual, image ${sampleState.image + 1} of ${ex.images.length}`;
    $('#image-position').textContent = `${String(sampleState.image + 1).padStart(2,'0')} / ${String(ex.images.length).padStart(2,'0')}`;
    $('#image-thumbnails').innerHTML = ex.images.map((img, i) => `<button class="thumb" data-image="${i}" aria-label="View image ${i + 1}" aria-pressed="${i === sampleState.image}"><img src="${text(img)}" alt="" loading="lazy"><span>${i+1}</span></button>`).join('');
    $$('.thumb').forEach(b => b.addEventListener('click', () => { sampleState.image = Number(b.dataset.image); renderImages(); }));
  }
  function renderQuestion() {
    const ex = currentExample(), isMT = ex.kind === 'mt', q = isMT ? ex.turns[sampleState.turn] : ex;
    const level = (q.level || '').replace('_',' · ');
    $('#example-tags').innerHTML = `<span class="tag orange">${text(ex.field)}</span><span class="tag">${text(q.dimension)}</span><span class="tag">${text(level)}</span>`;
    $('#question-text').textContent = q.question;
    $('#turn-controls').hidden = !isMT;
    if (isMT) { $('#turn-count').textContent = `Turn ${sampleState.turn+1} of ${ex.turns.length} · Chained`; $('#prev-turn').disabled = sampleState.turn === 0; $('#next-turn').disabled = sampleState.turn === ex.turns.length-1; }
    const options = isMT ? [] : q.options || [];
    $('#answer-options').innerHTML = options.map(o => `<button class="option ${sampleState.selected === o.label ? 'selected' : ''} ${sampleState.revealed && o.label === q.answer_label ? 'correct' : ''} ${sampleState.revealed && sampleState.selected === o.label && o.label !== q.answer_label ? 'wrong' : ''}" data-option="${text(o.label)}" aria-pressed="${sampleState.selected === o.label}" ${sampleState.revealed ? 'disabled' : ''}><span class="option-letter">${text(o.label)}</span><span>${text(o.value)}</span></button>`).join('');
    $$('.option').forEach(b => b.addEventListener('click', () => { sampleState.selected = b.dataset.option; renderQuestion(); }));
    $('#example-hint').textContent = isMT ? (sampleState.turn ? 'This question builds on earlier turns. Use the arrows to review the reference conversation.' : 'Follow the conversation one turn at a time. Reveal each reference answer before continuing.') : ex.kind === 'ua' ? 'Is there enough evidence to answer? Abstention is one of the available choices.' : 'Select an answer, or reveal the reference directly.';
    $('#reveal-answer').hidden = sampleState.revealed;
    $('#answer-reveal').hidden = !sampleState.revealed;
    if (sampleState.revealed) {
      const answer = isMT ? q.answer_text : `${q.answer_label}. ${q.options.find(o => o.label === q.answer_label)?.value || q.answer_text || ''}`;
      const heading = sampleState.selected ? (sampleState.selected === q.answer_label ? 'Correct — reference answer' : 'Reference answer') : 'Reference answer';
      $('#answer-reveal').innerHTML = `<strong>${heading}</strong>${text(answer)}${q.answer_explanation ? `<p class="answer-evidence">${text(q.answer_explanation)}</p>` : ''}`;
    }
    $('#sample-id').textContent = `${ex.website_adaptation ? 'Reviewed adaptation of session' : isMT ? 'Session' : 'Sample'}: ${ex.id || ex.conversation_id}`;
  }
  function renderExample() { renderImages(); renderQuestion(); }
  function focusTurnImage() { const ex = currentExample(); if (ex.kind === 'mt') sampleState.image = ex.turns[sampleState.turn].image_index ?? 0; }
  function resetExample() { Object.assign(sampleState, { image:0, turn:0, selected:null, revealed:false }); focusTurnImage(); renderExample(); }
  $$('[data-domain]').forEach(b => b.addEventListener('click', () => { sampleState.domain = b.dataset.domain; $$('[data-domain]').forEach(x => x.setAttribute('aria-pressed',String(x === b))); resetExample(); }));
  $('#example-kind').addEventListener('change', e => { sampleState.kind = e.target.value; resetExample(); });
  $('#reveal-answer').addEventListener('click', () => { sampleState.revealed = true; renderQuestion(); });
  $('#sample-image-button').addEventListener('click', () => zoom($('#sample-image').src, $('#sample-image').alt));
  for (const [selector, delta] of [['#prev-turn',-1],['#next-turn',1]]) $(selector).addEventListener('click', () => { sampleState.turn += delta; sampleState.selected = null; sampleState.revealed = false; focusTurnImage(); renderExample(); });
  renderExample();

  const comparisons = [
    ['MathVista','6.1K','1.0 (1–1)','5','MC+OE (T)',false,false,false],
    ['MMMU','11.5K','1.1 (1–7)','30','MC+OE (T+I)',false,false,false],
    ['SEED-Bench','24K','2.7 (1–13)','27','MC (T+I)',true,false,false],
    ['MileBench','6.4K','15.2 (2–109) †','12','MC+OE (T)',false,false,false],
    ['MMIU','11.7K','6.6 (2–32) †','52','MC (T)',false,true,false],
    ['MUIRBench','2.6K','4.3 (2–9)','12','MC (T+I)',false,true,false],
    ['LEGO-Puzzles','1.1K','4.8 (1–8)','11','MC (T+I)',true,false,false],
    ['VisChainBench','1.5K','14.0 (5–27)','8','MC (T+I)',false,false,true],
    ['M³-Bench (Ours)','23.4K','4.0 (1–20)','73','MC+OE (T+I)',true,true,true],
  ];
  $('#comparison-body').innerHTML = comparisons.map((r,i) => `<tr ${i === comparisons.length-1 ? 'class="ours"' : ''}>${r.map(v => typeof v === 'boolean' ? `<td><span class="${v ? 'yes' : 'no'}" aria-label="${v ? 'Supported' : 'Not supported'}">${v ? '✓' : '—'}</span></td>` : `<td>${text(v)}</td>`).join('')}</tr>`).join('');

  const specs = {
    main: { name:'Main QA',columns:[['Overall',0],['MC Acc.',1],['MC Strict',2],['Open-ended',3],['L1',4],['L2',5],['L3',6]], defaultSort:0,note:'All scores are percentages. Overall combines MC-Strict and open-ended scores, weighted by their shares of the main set (82.7% MC / 17.3% OE). L1, L2, and L3 are MC-Strict scores for Perception, Comparison, and Reasoning; they do not decompose Overall across all formats. Task type and visual context also vary across levels.' },
    ua: { name:'Unanswerable',columns:[['MC Acc.',0],['MC Strict',1],['OE Refusal',12]],defaultSort:1,note:'All scores are percentages. MC Acc. is single-pass accuracy on unanswerable multiple-choice questions. MC Strict requires the correct abstention content across all five option rotations. OE Refusal is the refusal rate on unanswerable open-ended questions. These columns report different evaluation protocols.' },
    mt: { name:'Multi-turn',columns:[['CA · All',0],['CA · Indep.',1],['CA · Chained',2],['TC',3],['CR',4]],defaultSort:0,note:'All scores are percentages. CA: mean turn score; TC: proportion of sessions with every turn fully correct; CR: correctness following a correct preceding turn in chained sessions. Only a score of 1 counts as correct for TC and CR. Chained evaluation uses model-generated histories.' },
  };
  const resultsState = { kind:'main',sort:0,descending:true,all:false,query:'' };
  function resultRows() { return data.results[resultsState.kind].filter(r => r.model.toLowerCase().includes(resultsState.query.toLowerCase())).slice().sort((a,b) => (resultsState.sort === -1 ? a.model.localeCompare(b.model) : a.values[resultsState.sort] - b.values[resultsState.sort]) * (resultsState.descending ? -1 : 1)); }
  function renderResults() {
    const spec = specs[resultsState.kind], rows = resultRows(), visible = resultsState.all ? rows : rows.slice(0,8);
    $('#results-caption').textContent = `${spec.name} results from our paper, ${data.results[resultsState.kind].length} models`;
    $('#result-content').setAttribute('aria-labelledby','tab-'+resultsState.kind);
    $('#results-head').innerHTML = `<tr><th scope="col">#</th>${[['Model',-1],...spec.columns].map(([label,index]) => `<th scope="col" ${resultsState.sort === index ? `aria-sort="${resultsState.descending ? 'descending' : 'ascending'}"` : ''}><button data-sort="${index}" aria-label="Sort by ${label}">${label} ${resultsState.sort === index ? (resultsState.descending ? '↓' : '↑') : '↕'}</button></th>`).join('')}</tr>`;
    $('#results-body').innerHTML = visible.length ? visible.map((r,i) => `<tr><td>${String(i+1).padStart(2,'0')}</td><td>${text(r.model)}</td>${spec.columns.map(([,index]) => `<td ${index === resultsState.sort ? 'class="score-highlight"' : ''}>${r.values[index].toFixed(index === 12 ? 2 : 1)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${spec.columns.length+2}" style="padding:28px;text-align:center">No models match your search.</td></tr>`;
    $$('[data-sort]').forEach(b => b.addEventListener('click', () => { const s = Number(b.dataset.sort); resultsState.descending = resultsState.sort === s ? !resultsState.descending : s !== -1; resultsState.sort = s; renderResults(); }));
    $('#result-count').textContent = `${visible.length} of ${rows.length} models · Scores from our paper`;
    $('#show-all').hidden = rows.length <= 8;
    $('#show-all').textContent = resultsState.all ? 'Show top 8 ↑' : `Show all ${rows.length} models ↓`;
    $('#metric-note').textContent = spec.note;
  }
  function selectResult(button) { resultsState.kind = button.dataset.result; resultsState.sort = specs[resultsState.kind].defaultSort; resultsState.descending = true; resultsState.all = false; $$('[data-result]').forEach(b => { b.setAttribute('aria-selected',String(b === button)); b.tabIndex = b === button ? 0 : -1; }); renderResults(); }
  $$('[data-result]').forEach(b => { b.addEventListener('click', () => selectResult(b)); b.addEventListener('keydown', e => { const tabs = $$('[data-result]'), i = tabs.indexOf(b); let next; if(e.key === 'ArrowRight') next = (i+1)%tabs.length; if(e.key === 'ArrowLeft') next = (i-1+tabs.length)%tabs.length; if(e.key === 'Home') next = 0; if(e.key === 'End') next = tabs.length-1; if(next !== undefined) { e.preventDefault(); tabs[next].focus(); selectResult(tabs[next]); } }); });
  $('#model-search').addEventListener('input', e => { resultsState.query = e.target.value; renderResults(); });
  $('#show-all').addEventListener('click', () => { resultsState.all = !resultsState.all; renderResults(); });
  $('#download-results').addEventListener('click', () => { const spec = specs[resultsState.kind]; const quote = v => '"' + String(v).replace(/"/g,'""') + '"'; const lines = [['Model',...spec.columns.map(c => c[0])],...resultRows().map(r => [r.model,...spec.columns.map(c => r.values[c[1]])])]; const blob = new Blob([lines.map(r => r.map(quote).join(',')).join('\r\n')], {type:'text/csv;charset=utf-8'}); const a = document.createElement('a'); const url = URL.createObjectURL(blob); a.href = url; a.download = `m3bench-${resultsState.kind}-results.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000); });
  renderResults();

  let toastTimer;
  function toast(message) { $('#toast').textContent = message; $('#toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('show'),2500); }
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent); const prior = b.textContent; b.textContent = 'Copied ✓'; setTimeout(() => b.textContent = prior,1800); toast('Copied to clipboard'); } catch { toast('Select the code and copy it with Ctrl+C or ⌘C.'); const range = document.createRange(); range.selectNodeContents(document.getElementById(b.dataset.copy)); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range); } }));
})();
