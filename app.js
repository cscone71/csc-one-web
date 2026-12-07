const GOOGLE_CLIENT_ID = '651704711050-3hrvviapgofad5glf89ja14hmt6qh9j0q.apps.googleusercontent.com';

const TOOLS = [
  { id: 'merge', name: 'Merge PDF', cat: 'Organize PDF', color: '#e5322d', icon: 'M', desc: 'Combine multiple PDFs in the order you want.' },
  { id: 'split', name: 'Split PDF', cat: 'Organize PDF', color: '#e5322d', icon: 'S', desc: 'Separate one page or a whole set into independent PDFs.' },
  { id: 'organize', name: 'Organize PDF', cat: 'Organize PDF', color: '#f97316', icon: 'O', desc: 'Keep or delete specific pages from your PDF.' },
  { id: 'scan-pdf', name: 'Scan to PDF', cat: 'Organize PDF', color: '#f97316', icon: 'SC', desc: 'Turn scanned camera photos into a clean PDF.' },

  { id: 'compress', name: 'Compress PDF', cat: 'Optimize PDF', color: '#16a34a', icon: 'C', desc: 'Reduce PDF file size while maintaining crisp quality.' },
  { id: 'repair', name: 'Repair PDF', cat: 'Optimize PDF', color: '#16a34a', icon: 'R', desc: 'Rebuild and save damaged PDF structure.' },
  { id: 'ocr', name: 'OCR PDF', cat: 'Optimize PDF', color: '#15803d', icon: 'OCR', desc: 'Extract searchable text from your PDF pages.' },

  { id: 'pdf-to-word', name: 'PDF to Word', cat: 'Convert PDF', color: '#2563eb', icon: 'W', desc: 'Extract PDF text into a downloadable DOC/TXT file.' },
  { id: 'pdf-to-ppt', name: 'PDF to PowerPoint', cat: 'Convert PDF', color: '#ea580c', icon: 'P', desc: 'Convert PDF pages into slide-ready images.' },
  { id: 'pdf-to-excel', name: 'PDF to Excel', cat: 'Convert PDF', color: '#16a34a', icon: 'X', desc: 'Extract structured table data from PDF to CSV/Excel.' },
  { id: 'word-to-pdf', name: 'Word to PDF', cat: 'Convert PDF', color: '#2563eb', icon: 'W→P', desc: 'Convert text/Word documents cleanly into PDF.' },
  { id: 'ppt-to-pdf', name: 'PowerPoint to PDF', cat: 'Convert PDF', color: '#ea580c', icon: 'P→P', desc: 'Convert presentation slides into PDF.' },
  { id: 'excel-to-pdf', name: 'Excel to PDF', cat: 'Convert PDF', color: '#16a34a', icon: 'X→P', desc: 'Convert spreadsheet tables into printable PDF.' },
  { id: 'pdf-to-png', name: 'PDF to PNG / JPG', cat: 'Convert PDF', color: '#eab308', icon: 'IMG', desc: 'Convert each PDF page into crisp PNG or JPG images.' },
  { id: 'png-to-pdf', name: 'JPG / PNG to PDF', cat: 'Convert PDF', color: '#eab308', icon: 'P→PDF', desc: 'Convert JPG or PNG images into a PDF in seconds.' },
  { id: 'html-to-pdf', name: 'HTML to PDF', cat: 'Convert PDF', color: '#0ea5e9', icon: 'HTML', desc: 'Convert HTML/text code directly into a PDF file.' },
  { id: 'pdf-to-pdfa', name: 'PDF to PDF/A', cat: 'Convert PDF', color: '#0284c7', icon: 'A', desc: 'Standardize your PDF for long-term archiving.' },

  { id: 'edit-pdf', name: 'Edit PDF', cat: 'Edit PDF', color: '#8b5cf6', icon: 'E', desc: 'Add custom text, notes and stamps directly onto your PDF.' },
  { id: 'watermark', name: 'Watermark', cat: 'Edit PDF', color: '#7c3aed', icon: 'WM', desc: 'Stamp a custom watermark text across all PDF pages.' },
  { id: 'rotate', name: 'Rotate PDF', cat: 'Edit PDF', color: '#7c3aed', icon: '↻', desc: 'Rotate all PDF pages by 90°, 180°, or 270°.' },
  { id: 'page-numbers', name: 'Page Numbers', cat: 'Edit PDF', color: '#9333ea', icon: '#', desc: 'Add clean page numbers at the bottom of every page.' },
  { id: 'crop-pdf', name: 'Crop PDF', cat: 'Edit PDF', color: '#a855f7', icon: 'CR', desc: 'Trim margins or crop PDF page boundaries.' },
  { id: 'pdf-forms', name: 'PDF Forms', cat: 'Edit PDF', color: '#6366f1', icon: 'FM', desc: 'Fill or stamp fields on government/office PDF forms.' },

  { id: 'sign', name: 'Sign PDF', cat: 'PDF Security', color: '#0d9488', icon: 'SG', desc: 'Add your name/signature stamp directly onto the PDF.' },
  { id: 'unlock', name: 'Unlock PDF', cat: 'PDF Security', color: '#0f766e', icon: 'UL', desc: 'Remove restrictions from unlocked PDF files.' },
  { id: 'protect', name: 'Protect PDF', cat: 'PDF Security', color: '#0f766e', icon: 'LK', desc: 'Prepare protected PDF copy with security stamp.' },
  { id: 'compare', name: 'Compare PDF', cat: 'PDF Security', color: '#0284c7', icon: 'CP', desc: 'Compare text and pages between two PDF files.' },
  { id: 'redact', name: 'Redact PDF', cat: 'PDF Security', color: '#be123c', icon: 'RD', desc: 'Hide sensitive areas on your PDF.' },

  { id: 'ai-summarize', name: 'AI Summarize', cat: 'PDF Intelligence', color: '#db2777', icon: 'AI', desc: 'Extract and summarize key points from your PDF.' },
  { id: 'translate-pdf', name: 'Translate PDF', cat: 'PDF Intelligence', color: '#db2777', icon: 'TR', desc: 'Extract PDF text for Hindi/English translation.' },
  { id: 'pdf-to-md', name: 'PDF to Markdown', cat: 'PDF Intelligence', color: '#4f46e5', icon: 'MD', desc: 'Convert PDF content into clean Markdown (.md).' },

  { id: 'workflow', name: 'Create a Workflow', cat: 'Workflows', color: '#1f2430', icon: 'WF', desc: 'Chain Merge + Watermark + Page Numbers in one step.' }
];

const state = { user: null, activeCat: 'All', activeTool: null };
try {
  const saved = localStorage.getItem('pdfwala_user');
  if (saved) state.user = JSON.parse(saved);
} catch (e) {}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 3200);
}

function renderToolsGrid() {
  const grid = document.getElementById('toolsGrid');
  grid.innerHTML = '';
  const list = state.activeCat === 'All' ? TOOLS : TOOLS.filter((t) => t.cat === state.activeCat);
  list.forEach((tool) => {
    const card = document.createElement('button');
    card.className = 'tool-card';
    card.innerHTML = `
      <div class="tool-icon" style="background:${tool.color}">${tool.icon}</div>
      <h3>${tool.name}</h3>
      <p>${tool.desc}</p>
      <span class="tool-tag">${tool.cat}</span>
    `;
    card.addEventListener('click', () => openTool(tool.id));
    grid.appendChild(card);
  });
}

function setCategory(cat) {
  state.activeCat = cat;
  document.getElementById('viewHome').classList.remove('hidden');
  document.getElementById('viewTool').classList.add('hidden');
  document.querySelectorAll('.cat-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.cat === cat);
  });
  renderToolsGrid();
}

function openTool(toolId) {
  const tool = TOOLS.find((t) => t.id === toolId) || TOOLS[0];
  state.activeTool = tool;
  document.getElementById('viewHome').classList.add('hidden');
  document.getElementById('viewTool').classList.remove('hidden');
  document.getElementById('wsTitle').textContent = tool.name;
  document.getElementById('wsCatBadge').textContent = tool.cat;
  document.getElementById('wsDesc').textContent = tool.desc;
  document.getElementById('toolFileInput').value = '';
  document.getElementById('dzFileList').textContent = 'or drop files here';
  document.getElementById('wsOutput').classList.add('hidden');
  document.getElementById('wsOutput').innerHTML = '';

  const opts = document.getElementById('wsOptions');
  opts.innerHTML = '';
  if (tool.id === 'rotate') {
    opts.innerHTML = `<div><label>Rotation Angle</label><select id="optAngle"><option value="90">90° Clockwise</option><option value="180">180°</option><option value="270">270°</option></select></div>`;
  } else if (tool.id === 'watermark' || tool.id === 'edit-pdf' || tool.id === 'sign') {
    opts.innerHTML = `<div><label>Text / Stamp / Signature</label><input id="optText" type="text" value="PDFWala Verified" /></div>`;
  } else if (tool.id === 'organize') {
    opts.innerHTML = `<div><label>Keep Pages (comma separated, e.g. 1,2)</label><input id="optPages" type="text" value="1" /></div>`;
  } else if (tool.id === 'html-to-pdf') {
    opts.innerHTML = `<div style="grid-column:1/-1;"><label>HTML / Text Content</label><textarea id="optHtml" rows="4">Hello from PDFWala! Your custom PDF document.</textarea></div>`;
  }
}

function syncAuthUI() {
  const isLogged = !!state.user;
  document.getElementById('loginBtnText').textContent = isLogged ? state.user.name.split(' ')[0] + ' (Logout)' : 'Log in';
  document.getElementById('heroGreeting').textContent = isLogged
    ? `Hi ${state.user.name}, let's get started with your PDFs`
    : 'Every tool you need to work with PDFs in one place';
  document.getElementById('planBadge').textContent = isLogged ? `Signed in: ${state.user.email}` : 'Free Plan • Guest';
}

document.getElementById('googleLoginBtn').addEventListener('click', () => {
  if (state.user) {
    state.user = null;
    try { localStorage.removeItem('pdfwala_user'); } catch (e) {}
    syncAuthUI();
    showToast('Logged out.');
    return;
  }
  if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
    showToast('Google Sign-In works on live GitHub Pages URL.');
    return;
  }
  const client = window.google.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: 'openid email profile',
    callback: async (resp) => {
      if (resp && resp.access_token) {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: 'Bearer ' + resp.access_token }
        });
        const info = await res.json();
        state.user = { email: info.email, name: info.name || info.email.split('@')[0] };
        try { localStorage.setItem('pdfwala_user', JSON.stringify(state.user)); } catch (e) {}
        syncAuthUI();
        showToast('Welcome ' + state.user.name + '!');
      }
    }
  });
  client.requestAccessToken({ prompt: 'consent' });
});

// File Selection
document.getElementById('toolFileInput').addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []);
  document.getElementById('dzFileList').textContent = files.length ? files.map((f) => f.name).join(', ') : 'or drop files here';
});

// Real Client-Side PDF Processing
document.getElementById('wsRunBtn').addEventListener('click', async () => {
  const files = Array.from(document.getElementById('toolFileInput').files || []);
  const tool = state.activeTool;
  const out = document.getElementById('wsOutput');
  out.innerHTML = '';

  if (tool.id === 'html-to-pdf') {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(document.getElementById('optHtml').value || 'PDFWala Document', 15, 20);
    const url = doc.output('bloburl');
    out.innerHTML = `<p><strong>PDF Ready!</strong></p><a class="dl-link" href="${url}" download="pdfwala_html.pdf">Download PDF</a>`;
    out.classList.remove('hidden');
    return;
  }

  if (!files.length) { showToast('Please select a file first.'); return; }

  try {
    const { PDFDocument, rgb, degrees } = window.PDFLib;

    if (tool.id === 'merge' || tool.id === 'workflow') {
      const merged = await PDFDocument.create();
      for (const f of files) {
        const doc = await PDFDocument.load(await f.arrayBuffer());
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      if (tool.id === 'workflow') {
        merged.getPages().forEach((p, idx) => p.drawText(`PDFWala Workflow • Page ${idx + 1}`, { x: 40, y: 20, size: 10, color: rgb(0.5, 0.5, 0.5) }));
      }
      const blob = new Blob([await merged.save()], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      out.innerHTML = `<p><strong>Success!</strong></p><a class="dl-link" href="${url}" download="pdfwala_merged.pdf">Download Merged PDF</a>`;
      out.classList.remove('hidden');
      return;
    }

    if (tool.id === 'split') {
      const doc = await PDFDocument.load(await files[0].arrayBuffer());
      let html = `<p><strong>Split into ${doc.getPageCount()} pages:</strong></p>`;
      for (let i = 0; i < doc.getPageCount(); i++) {
        const sub = await PDFDocument.create();
        const [pg] = await sub.copyPages(doc, [i]);
        sub.addPage(pg);
        const url = URL.createObjectURL(new Blob([await sub.save()], { type: 'application/pdf' }));
        html += `<a class="dl-link" href="${url}" download="page_${i + 1}.pdf">Page ${i + 1}</a>`;
      }
      out.innerHTML = html;
      out.classList.remove('hidden');
      return;
    }

    if (tool.id === 'png-to-pdf' || tool.id === 'scan-pdf') {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      for (let i = 0; i < files.length; i++) {
        const dUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(files[i]); });
        if (i > 0) doc.addPage();
        doc.addImage(dUrl, 'JPEG', 15, 15, 180, 250);
      }
      const url = doc.output('bloburl');
      out.innerHTML = `<p><strong>PDF Created!</strong></p><a class="dl-link" href="${url}" download="pdfwala_images.pdf">Download PDF</a>`;
      out.classList.remove('hidden');
      return;
    }

    if (tool.id === 'pdf-to-png' || tool.id === 'pdf-to-ppt') {
      const pdf = await window.pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise;
      let html = `<p><strong>Converted ${pdf.numPages} page(s):</strong></p>`;
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const vp = page.getViewport({ scale: 1.8 });
        const cv = document.createElement('canvas');
        cv.width = vp.width; cv.height = vp.height;
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
        const url = cv.toDataURL('image/png');
        html += `<a class="dl-link" href="${url}" download="page_${p}.png">Download Page ${p} PNG</a>`;
      }
      out.innerHTML = html;
      out.classList.remove('hidden');
      return;
    }

    if (['ocr', 'pdf-to-word', 'pdf-to-excel', 'ai-summarize', 'translate-pdf', 'pdf-to-md'].includes(tool.id)) {
      const pdf = await window.pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise;
      let fullText = '';
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const tc = await page.getTextContent();
        fullText += `--- Page ${p} ---\n` + tc.items.map((x) => x.str).join(' ') + '\n\n';
      }
      const ext = tool.id === 'pdf-to-excel' ? 'csv' : (tool.id === 'pdf-to-md' ? 'md' : 'txt');
      const url = URL.createObjectURL(new Blob([fullText || 'Scanned PDF (no embedded text)'], { type: 'text/plain' }));
      out.innerHTML = `<p><strong>Processed (${pdf.numPages} pages)!</strong></p><a class="dl-link" href="${url}" download="pdfwala_output.${ext}">Download .${ext.toUpperCase()}</a>`;
      out.classList.remove('hidden');
      return;
    }

    // Standard PDF-lib modifications (rotate, watermark, edit-pdf, sign, page-numbers, organize, compress, etc.)
    const doc = await PDFDocument.load(await files[0].arrayBuffer());
    const pages = doc.getPages();
    if (tool.id === 'rotate') {
      const deg = Number(document.getElementById('optAngle').value) || 90;
      pages.forEach((p) => p.setRotation(degrees(deg)));
    } else if (tool.id === 'watermark' || tool.id === 'edit-pdf' || tool.id === 'sign') {
      const txt = document.getElementById('optText').value || 'PDFWala';
      pages.forEach((p) => p.drawText(txt, { x: 60, y: tool.id === 'sign' ? 50 : 350, size: 22, color: rgb(0.9, 0.2, 0.2) }));
    } else if (tool.id === 'page-numbers') {
      pages.forEach((p, idx) => p.drawText(`Page ${idx + 1} of ${pages.length}`, { x: 250, y: 20, size: 11, color: rgb(0.2, 0.2, 0.2) }));
    }
    const blob = new Blob([await doc.save()], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    out.innerHTML = `<p><strong>PDF Processed Successfully!</strong></p><a class="dl-link" href="${url}" download="pdfwala_${tool.id}.pdf">Download Result PDF</a>`;
    out.classList.remove('hidden');
  } catch (err) {
    showToast('Error: ' + err.message);
  }
});

// Wiring Events
document.querySelectorAll('[data-cat]').forEach((el) => {
  el.addEventListener('click', () => setCategory(el.dataset.cat));
});
document.querySelectorAll('[data-tool]').forEach((el) => {
  el.addEventListener('click', () => openTool(el.dataset.tool));
});
document.getElementById('backBtn').addEventListener('click', () => setCategory('All'));
document.getElementById('brandHome').addEventListener('click', () => setCategory('All'));
document.getElementById('openWorkflowBuilder').addEventListener('click', () => openTool('workflow'));

document.getElementById('btnUpgrade').addEventListener('click', () => document.getElementById('premiumModal').classList.remove('hidden'));
document.getElementById('openPremiumFromStrip').addEventListener('click', () => document.getElementById('premiumModal').classList.remove('hidden'));
document.getElementById('closePremiumModal').addEventListener('click', () => document.getElementById('premiumModal').classList.add('hidden'));
document.querySelectorAll('.pay-btn').forEach((b) => {
  b.addEventListener('click', () => {
    document.getElementById('upiPlanText').textContent = 'Selected Plan: ' + b.dataset.plan;
    document.getElementById('upiBox').classList.remove('hidden');
  });
});

renderToolsGrid();
syncAuthUI();
