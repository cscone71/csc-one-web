const GOOGLE_CLIENT_ID = '651704711060-3hrvviapgofad5glf89ja14hmtdqh9j0q.apps.googleusercontent.com';
const ADMIN_EMAIL = 'cscone71@gmail.com';

const state = {
  user: null,
  activeTool: 'reduce-kb',
  loadedImg: null,
  mergePhoto: null,
  mergeSign: null
};

try {
  const saved = localStorage.getItem('csc_one_google_user');
  if (saved) state.user = JSON.parse(saved);
} catch (e) {}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 3200);
}

function showView(viewId) {
  ['viewHome', 'viewTool', 'viewStatus', 'viewAdmin'].forEach((id) => {
    document.getElementById(id).classList.toggle('hidden', id !== viewId);
  });
}

function openTool(toolId) {
  state.activeTool = toolId;
  showView('viewTool');
  ['wsImage', 'wsMerge', 'wsImgToPdf', 'wsPdfToJpg'].forEach((id) => {
    document.getElementById(id).classList.add('hidden');
  });

  const titles = {
    'reduce-kb': 'Reduce Image Size (KB / MB)',
    'resize-px': 'Resize Image Pixel',
    'passport-a4': 'Passport Photo Maker (A4 Sheet)',
    'crop': 'Crop Image (Zoom & Size)',
    'name-dob': 'Add Name & DOB on Photo',
    'sign-resize': 'Signature Resize (10–20 KB)',
    'merge-ps': 'Merge Photo & Signature',
    'img-to-pdf': 'Image to PDF Converter',
    'pdf-to-jpg': 'PDF to JPG Converter'
  };
  document.getElementById('activeToolTitle').textContent = titles[toolId] || 'CSC ONE Tool';

  if (toolId === 'merge-ps') {
    document.getElementById('wsMerge').classList.remove('hidden');
  } else if (toolId === 'img-to-pdf') {
    document.getElementById('wsImgToPdf').classList.remove('hidden');
  } else if (toolId === 'pdf-to-jpg') {
    document.getElementById('wsPdfToJpg').classList.remove('hidden');
  } else {
    document.getElementById('wsImage').classList.remove('hidden');
    document.getElementById('nameDobFields').classList.toggle('hidden', toolId !== 'name-dob');
    document.getElementById('sheetFields').classList.toggle('hidden', toolId !== 'passport-a4');
    if (toolId === 'sign-resize') {
      document.getElementById('inW').value = 280;
      document.getElementById('inH').value = 120;
      document.getElementById('inSize').value = 15;
    } else {
      document.getElementById('inW').value = 200;
      document.getElementById('inH').value = 230;
      document.getElementById('inSize').value = 20;
    }
  }
}

function syncAuthUI() {
  const isLogged = !!state.user;
  const isAdmin = isLogged && state.user.email.toLowerCase() === ADMIN_EMAIL;
  document.getElementById('googleAuthText').textContent = isLogged ? 'Logout (' + state.user.email.split('@')[0] + ')' : 'Continue with Google';
  document.getElementById('userStatusPill').textContent = isLogged ? (isAdmin ? 'Admin: ' + state.user.email : state.user.email) : 'Guest Mode (Free)';
  document.getElementById('navAdmin').classList.toggle('hidden', !isAdmin);
}

// Real Google OAuth Login
document.getElementById('googleAuthBtn').addEventListener('click', () => {
  if (state.user) {
    state.user = null;
    try { localStorage.removeItem('csc_one_google_user'); } catch (e) {}
    syncAuthUI();
    showView('viewHome');
    showToast('लॉगआउट हो गया।');
    return;
  }
  if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
    showToast('Google Login केवल लाइव होस्टिंग (GitHub Pages) पर काम करेगा।');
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
        state.user = { email: info.email, name: info.name, picture: info.picture };
        try { localStorage.setItem('csc_one_google_user', JSON.stringify(state.user)); } catch (e) {}
        syncAuthUI();
        showToast('लॉगिन सफल: ' + info.email);
      }
    }
  });
  client.requestAccessToken({ prompt: 'consent' });
});

// Nav & Search
document.querySelectorAll('[data-tool]').forEach((el) => {
  el.addEventListener('click', () => openTool(el.dataset.tool));
});
document.querySelectorAll('[data-view]').forEach((el) => {
  el.addEventListener('click', () => {
    const v = el.dataset.view;
    if (v === 'home') showView('viewHome');
    else if (v === 'status') showView('viewStatus');
    else if (v === 'admin') showView('viewAdmin');
  });
});
document.getElementById('backHomeBtn').addEventListener('click', () => showView('viewHome'));
document.getElementById('backFromStatus').addEventListener('click', () => showView('viewHome'));
document.getElementById('backFromAdmin').addEventListener('click', () => showView('viewHome'));

document.getElementById('toolSearch').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase();
  document.querySelectorAll('#mostUsedGrid .tool-card').forEach((card) => {
    card.classList.toggle('hidden', !card.textContent.toLowerCase().includes(q));
  });
});

// Image Processing
document.getElementById('imgFileInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  document.getElementById('imgFileName').textContent = file.name;
  const r = new FileReader();
  r.onload = (ev) => {
    const img = new Image();
    img.onload = () => { state.loadedImg = img; runImageTool(); };
    img.src = ev.target.result;
  };
  r.readAsDataURL(file);
});

document.getElementById('inZoom').addEventListener('input', (e) => {
  document.getElementById('zoomLabel').textContent = e.target.value + '%';
  if (state.loadedImg) runImageTool();
});

function runImageTool() {
  if (!state.loadedImg) { showToast('पहले फोटो चुनें।'); return; }
  const c = document.getElementById('outCanvas');
  const ctx = c.getContext('2d');
  const zoom = Number(document.getElementById('inZoom').value) / 100;
  const fmt = document.getElementById('inFmt').value;

  if (state.activeTool === 'passport-a4') {
    const count = Number(document.getElementById('inSheetCount').value) || 6;
    c.width = 1240;
    c.height = Math.ceil(count / 6) * 260 + 60;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < count; i++) {
      const x = 30 + (i % 6) * 200;
      const y = 30 + Math.floor(i / 6) * 250;
      ctx.drawImage(state.loadedImg, x, y, 180, 220);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(x, y, 180, 220);
    }
    const url = c.toDataURL('image/jpeg', 0.92);
    c.classList.remove('hidden');
    document.getElementById('previewEmpty').classList.add('hidden');
    document.getElementById('downloadBtn').href = url;
    document.getElementById('downloadBtn').download = 'passport_a4_sheet.jpg';
    document.getElementById('downloadBtn').classList.remove('hidden');
    return;
  }

  const w = Math.max(30, Number(document.getElementById('inW').value) || 200);
  const h = Math.max(30, Number(document.getElementById('inH').value) || 230);
  const targetVal = Math.max(1, Number(document.getElementById('inSize').value) || 20);
  const targetKb = document.getElementById('inUnit').value === 'MB' ? targetVal * 1024 : targetVal;

  c.width = w;
  c.height = h;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  const sw = state.loadedImg.width / zoom;
  const sh = state.loadedImg.height / zoom;
  ctx.drawImage(state.loadedImg, (state.loadedImg.width - sw) / 2, (state.loadedImg.height - sh) / 2, sw, sh, 0, 0, w, h);

  if (state.activeTool === 'name-dob') {
    const nm = document.getElementById('inPhotoName').value.trim();
    const dt = document.getElementById('inPhotoDob').value.trim();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h - 44, w, 44);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    if (nm) ctx.fillText(nm, w / 2, h - 25);
    if (dt) ctx.fillText('DOP: ' + dt, w / 2, h - 8);
  }

  let q = 0.94;
  let dataUrl = c.toDataURL(fmt, q);
  while ((dataUrl.length * 0.75) / 1024 > targetKb && q > 0.12 && fmt === 'image/jpeg') {
    q -= 0.05;
    dataUrl = c.toDataURL(fmt, q);
  }
  const kb = (dataUrl.length * 0.75) / 1024;
  c.classList.remove('hidden');
  document.getElementById('previewEmpty').classList.add('hidden');
  const meta = document.getElementById('outMeta');
  meta.textContent = `${w}×${h} px • ${kb >= 1024 ? (kb / 1024).toFixed(2) + ' MB' : kb.toFixed(1) + ' KB'}`;
  meta.classList.remove('hidden');
  const dl = document.getElementById('downloadBtn');
  dl.href = dataUrl;
  dl.download = fmt === 'image/png' ? 'csc_one_output.png' : 'csc_one_output.jpg';
  dl.classList.remove('hidden');
}
document.getElementById('runImageToolBtn').addEventListener('click', runImageTool);

// Merge Photo & Signature
function loadToState(inputEl, key) {
  inputEl.addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => { const im = new Image(); im.onload = () => { state[key] = im; showToast('अपलोड हो गया!'); }; im.src = ev.target.result; };
    r.readAsDataURL(f);
  });
}
loadToState(document.getElementById('mergePhotoIn'), 'mergePhoto');
loadToState(document.getElementById('mergeSignIn'), 'mergeSign');
document.getElementById('runMergeBtn').addEventListener('click', () => {
  if (!state.mergePhoto || !state.mergeSign) { showToast('फोटो और सिग्नेचर दोनों चुनें।'); return; }
  const c = document.getElementById('mergeCanvas');
  c.width = 300;
  c.height = 420;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 300, 420);
  ctx.drawImage(state.mergePhoto, 15, 15, 270, 300);
  ctx.drawImage(state.mergeSign, 15, 325, 270, 80);
  c.classList.remove('hidden');
  const dl = document.getElementById('downloadMergeBtn');
  dl.href = c.toDataURL('image/jpeg', 0.92);
  dl.classList.remove('hidden');
});

// Image to PDF
document.getElementById('pdfImgsInput').addEventListener('change', (e) => {
  const n = (e.target.files || []).length;
  document.getElementById('pdfImgsCount').textContent = n ? `${n} फोटो चुनी गईं` : 'कोई फोटो नहीं चुनी गई';
});
document.getElementById('buildPdfBtn').addEventListener('click', async () => {
  const files = Array.from(document.getElementById('pdfImgsInput').files || []);
  if (!files.length) { showToast('पहले JPG/PNG फोटो चुनें।'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  for (let i = 0; i < files.length; i++) {
    const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(files[i]); });
    if (i > 0) doc.addPage();
    doc.addImage(dataUrl, 'JPEG', 15, 15, 180, 250);
  }
  doc.save('csc_one_images.pdf');
  showToast('PDF डाउनलोड हो गई!');
});

// PDF to JPG
document.getElementById('pdfToJpgInput').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f) document.getElementById('pdfToJpgName').textContent = f.name;
});
document.getElementById('convertPdfBtn').addEventListener('click', async () => {
  const f = document.getElementById('pdfToJpgInput').files[0];
  if (!f) { showToast('पहले PDF चुनें।'); return; }
  const out = document.getElementById('pdfPagesOut');
  out.innerHTML = '';
  const buf = await f.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const vp = page.getViewport({ scale: 1.5 });
    const cv = document.createElement('canvas');
    cv.width = vp.width;
    cv.height = vp.height;
    await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    const url = cv.toDataURL('image/jpeg', 0.92);
    const div = document.createElement('div');
    div.className = 'pdf-page-item';
    div.innerHTML = `<img src="${url}" /><a href="${url}" download="page_${p}.jpg" class="btn-success" style="display:inline-block;">Page ${p} JPG</a>`;
    out.appendChild(div);
  }
});

syncAuthUI();
