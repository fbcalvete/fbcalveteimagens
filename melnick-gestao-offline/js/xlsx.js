/* Leitura e escrita mínima de .xlsx (usa JSZip). Sem dependências externas. */
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const colL = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const colN = l => { let n = 0; for (const ch of l) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };

  /* sheets: [{ nome, cols:[largura], linhas:[[cel]], validacoes:[{ref, formula}], congelar:true, filtro:'A1:I10' }]
     cel: string | number | null | { f:'fórmula', s:estilo } | { v, s:estilo }  */
  async function build(sheets) {
    const z = new JSZip();
    z.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    z.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.nome)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`);
    z.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    // estilos: 0 padrão · 1 cabeçalho · 2 número 2 casas · 3 inteiro · 4 texto com quebra · 5 cabeçalho de lista (cinza)
    z.file('xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00"/><numFmt numFmtId="165" formatCode="#,##0"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F3A5F"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE7ECF2"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
    sheets.forEach((s, i) => {
      const rows = s.linhas.map((l, r) => {
        const cells = l.map((c, ci) => {
          if (c == null || c === '') return '';
          const ref = colL(ci) + (r + 1);
          if (typeof c === 'object' && c.f) return `<c r="${ref}"${c.s ? ` s="${c.s}"` : ''}><f>${esc(c.f)}</f></c>`;
          const v = typeof c === 'object' ? c.v : c, st = typeof c === 'object' && c.s ? ` s="${c.s}"` : '';
          if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}"${st}><v>${v}</v></c>`;
          return `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
        }).join('');
        return `<row r="${r + 1}"${r === 0 && s.cab ? ' ht="30" customHeight="1"' : ''}>${cells}</row>`;
      }).join('');
      const dv = (s.validacoes || []).length ? `<dataValidations count="${s.validacoes.length}">${s.validacoes.map(v => v.tipo === 'decimal'
        ? `<dataValidation type="decimal" operator="greaterThanOrEqual" allowBlank="1" showErrorMessage="1" errorTitle="Valor inválido" error="Informe um número maior ou igual a zero." sqref="${v.ref}"><formula1>0</formula1></dataValidation>`
        : `<dataValidation type="list" allowBlank="1" showErrorMessage="1"${v.aviso ? ' errorStyle="warning"' : ''} errorTitle="Valor inválido" error="${v.aviso ? 'Valor fora da lista. Pode manter se for um item novo.' : 'Escolha um item da lista.'}" sqref="${v.ref}"><formula1>${esc(v.formula)}</formula1></dataValidation>`).join('')}</dataValidations>` : '';
      z.file(`xl/worksheets/sheet${i + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${i === 0 ? ' tabSelected="1"' : ''}>${s.cab ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : ''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${(s.cols || []).map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData>${s.filtro ? `<autoFilter ref="${s.filtro}"/>` : ''}${dv}</worksheet>`);
    });
    return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', compression: 'DEFLATE' });
  }

  /* Lê a planilha pedida (ou a primeira). Devolve { nome, linhas:[[valor]] } com valores string|number|null. */
  async function read(file, preferida) {
    const z = await JSZip.loadAsync(file);
    const txt = async p => { const f = z.file(p); return f ? f.async('string') : null; };
    const dom = s => new DOMParser().parseFromString(s, 'application/xml');
    const wbX = await txt('xl/workbook.xml'); if (!wbX) throw new Error('Arquivo não parece ser um .xlsx válido.');
    const wb = dom(wbX), rels = dom((await txt('xl/_rels/workbook.xml.rels')) || '<Relationships/>');
    const relMap = {}; [...rels.getElementsByTagName('Relationship')].forEach(r => { relMap[r.getAttribute('Id')] = r.getAttribute('Target'); });
    const sh = [...wb.getElementsByTagName('sheet')].map(s => ({ nome: s.getAttribute('name'), rid: s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') }));
    if (!sh.length) throw new Error('A planilha não tem abas.');
    const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const alvo = sh.find(s => norm(s.nome) === norm(preferida)) || sh[0];
    let path = relMap[alvo.rid] || 'worksheets/sheet1.xml'; path = path.replace(/^\//, ''); if (!path.startsWith('xl/')) path = 'xl/' + path;
    const shX = await txt(path); if (!shX) throw new Error('Não encontrei os dados da aba "' + alvo.nome + '".');
    const ss = [];
    const ssX = await txt('xl/sharedStrings.xml');
    if (ssX) [...dom(ssX).getElementsByTagName('si')].forEach(si => { ss.push([...si.getElementsByTagName('t')].filter(t => t.parentNode.nodeName !== 'rPh').map(t => t.textContent).join('')); });
    const linhas = [];
    [...dom(shX).getElementsByTagName('row')].forEach(row => {
      const rn = parseInt(row.getAttribute('r'), 10) - 1, arr = [];
      [...row.getElementsByTagName('c')].forEach(c => {
        const m = /^([A-Z]+)/.exec(c.getAttribute('r') || ''); if (!m) return;
        const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], is = c.getElementsByTagName('is')[0];
        let val = null;
        if (t === 'inlineStr' && is) val = [...is.getElementsByTagName('t')].map(x => x.textContent).join('');
        else if (v) { const raw = v.textContent; if (t === 's') val = ss[+raw] ?? ''; else if (t === 'str' || t === 'e') val = t === 'e' ? null : raw; else if (t === 'b') val = raw === '1' ? 'sim' : 'não'; else { const n = parseFloat(raw); val = isNaN(n) ? raw : n; } }
        if (val !== null && val !== '') arr[colN(m[1])] = val;
      });
      if (arr.length) linhas[rn] = arr;
    });
    return { nome: alvo.nome, linhas: Array.from(linhas, l => l || []) };
  }
  window.Xlsx = { build, read, colL };
})();
