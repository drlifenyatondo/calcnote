import { getGameStats, saveGameStats } from './db.js';

const STORAGE_KEY = 'stealth_reframe_journal_v1';

const PROMPTS = {
  en: {
    badge: 'Self-Inquiry Tool • +25 XP',
    title: 'Thought Check-In & Stigma Reframer',
    sub: 'When a heavy worry or self-critical thought weighs on you, walk through these 4 calm questions to separate fear from fact.',
    presetLabel: 'Quick-fill a common thought (or type your own below):',
    presets: [
      'People will judge or reject me if they know my health status.',
      'I feel like a burden to the people around me.',
      'I am tired of taking medication every single day.',
      'I will never have a normal, loving relationship.'
    ],
    q1: '1. What is the stressful thought on your mind right now?',
    q1Placeholder: 'Write the exact worry here...',
    q2: '2. Pause & Reality-Check: Is this 100% a proven fact, or is fear/stigma speaking?',
    q2Options: [
      'It is fear or stigma—not a proven fact',
      'I am guessing what others think without proof',
      'Partly real, but I am overlooking my strengths'
    ],
    q3: '3. How does believing this thought make your body & mood feel right now?',
    q3Placeholder: 'e.g. Heavy chest, isolated, anxious, exhausted...',
    q4: '4. Grounded Reframe: What is a kinder, truer statement you can hold onto instead?',
    q4Placeholder: 'e.g. My health status does not define my worth. Science and U=U keep me strong...',
    saveBtn: 'Save Private Reflection (+25 XP)',
    savedTitle: 'Your Private Reframed Truths (Stored Locally)',
    clearBtn: 'Clear'
  },
  sn: {
    badge: 'Kuzvibvunza & Kuzvisimbisa • +25 XP',
    title: 'Kuongorora Pfungwa Dzinosuwisa (Thought Reframer)',
    sub: 'Kana pfungwa dzekuzvishora kana kutya dzakuremera, famba nemibvunzo mina iyi kuti uone chokwadi.',
    presetLabel: 'Sarudza pfungwa inowanzo netsa (kana nyora yako):',
    presets: [
      'Vanhu vachandisema kana vakaziva nezvehutano hwangu.',
      'Ndinonzwa sekuti ndiri mutoro kuvanhu vandigere navo.',
      'Ndaneta nekunwa mapiritsi zuva rega rega.',
      'Handimbofi ndakava nehukama hune rudo nerufaro.'
    ],
    q1: '1. Ndeipi pfungwa iri kukushungurudza izvozvi?',
    q1Placeholder: 'Nyora pfungwa yacho pano...',
    q2: '2. Tarisa Chokwadi: Ichi ichokwadi chakazara here, kana kuti kutya nekushorwa?',
    q2Options: [
      'Kutya kana manyepo—handicho chokwadi',
      'Ndiri kungofungidzira zvinofungwa nevamwe',
      'Pane chidimbu chechokwadi, asi ndiri kukanganwa simba rangu'
    ],
    q3: '3. Kutenda pfungwa iyi kunoita kuti muviri nemoyo wako unzwe sei?',
    q3Placeholder: 'Semuenzaniso: Kuremerwa, kusurukirwa, kutya...',
    q4: '4. Chokwadi Chitsva: Ndeapi mashoko ane tsitsi nechokwadi aungatora panzvimbo payo?',
    q4Placeholder: 'Semuenzaniso: Hutano hwangu hahuderedze kukosha kwangu...',
    saveBtn: 'Chengetedza Pfungwa Yatsva (+25 XP)',
    savedTitle: 'Pfungwa Dzako Dzakavandudzwa (Chakavanzika)',
    clearBtn: 'Bvisa'
  },
  nd: {
    badge: 'Ukuzibuza Lokuziqinisa • +25 XP',
    title: 'Ukuhlola Imicabango Ecindezelayo (Thought Reframer)',
    sub: 'Nxa umcabango wokwesaba kumbe wokuzisola ukusinda, landela lemi buzo emine ukuze uhlukanise ukwesaba leqiniso.',
    presetLabel: 'Khetha umcabango ojwayelekileyo (kumbe ubhale owakho):',
    presets: [
      'Abantu bazangibandlulula nxa bangazi ngesimo sami sempilo.',
      'Ngizizwa ngingumthwalo ebantwini engihlala labo.',
      'Ngidiniwe ngokunatha amaphilisi nsuku zonke.',
      'Angisoze ngibe lobudlelwano obulothando lenjabulo.'
    ],
    q1: '1. Yiwuphi umcabango okukhathazayo khathesi?',
    q1Placeholder: 'Bhala umcabango wakho lapha...',
    q2: '2. Hlola Iqiniso: Lokhu kuliqiniso elipheleleyo na, kumbe ngukwesaba lebandlululo?',
    q2Options: [
      'Ngukwesaba kumbe amanga—akusilo qiniso',
      'Ngicabanga nje okucatshangwa ngabanye ngaphandle kobufakazi',
      'Kukhona okuncane, kodwa ngikhohlwa amandla ami'
    ],
    q3: '3. Ukukholwa lumcabango kwenza umzimba lenhliziyo yakho kuzwe njani?',
    q3Placeholder: 'Isibonelo: Ukukhathazeka, isizungu, ukudinwa...',
    q4: '4. Iqiniso Elitsha: Ngawaphi amazwi alomusa leqiniso ongawabamba esikhundleni sawo?',
    q4Placeholder: 'Isibonelo: Isimo sami sempilo asinciphisi isithunzi sami...',
    saveBtn: 'Gcina Umcabango Omtsha (+25 XP)',
    savedTitle: 'Amaqiniso Akho Amasha (Imfihlo Yakho)',
    clearBtn: 'Susa'
  }
};

let lang = 'en';
let draft = { thought: '', realityCheck: '', feeling: '', reframe: '' };

function loadReflections() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveReflections(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderReframer(mountElement) {
  if (!mountElement) return;
  mountElement.innerHTML = '';

  const t = PROMPTS[lang];
  const card = el('div', 'vault-card highlight-card');

  // Header + Language Switcher
  const meta = el('div', 'guide-meta');
  meta.appendChild(el('span', 'guide-cat-tag', t.badge));

  const langSelect = el('select', 'lang-toggle-btn');
  [
    { val: 'en', label: '🌐 English' },
    { val: 'sn', label: '🌐 ChiShona' },
    { val: 'nd', label: '🌐 IsiNdebele' }
  ].forEach(opt => {
    const o = document.createElement('option');
    o.value = opt.val;
    o.textContent = opt.label;
    if (lang === opt.val) o.selected = true;
    langSelect.appendChild(o);
  });
  langSelect.addEventListener('change', (e) => {
    lang = e.target.value;
    renderReframer(mountElement);
  });
  meta.appendChild(langSelect);
  card.appendChild(meta);

  card.appendChild(el('h3', '', t.title));
  card.appendChild(el('p', 'card-sub', t.sub));

  // Common Stigma / Worry Presets
  const presetLabel = el('p', 'card-sub', t.presetLabel);
  presetLabel.style.marginBottom = '6px';
  card.appendChild(presetLabel);

  const chipWrap = el('div', 'chip-group');
  chipWrap.style.marginBottom = '14px';
  t.presets.forEach(pText => {
    const chip = el('button', `srhr-chip ${draft.thought === pText ? 'selected' : ''}`, pText);
    chip.type = 'button';
    chip.style.textAlign = 'left';
    chip.style.borderRadius = '10px';
    chip.addEventListener('click', () => {
      draft.thought = pText;
      renderReframer(mountElement);
    });
    chipWrap.appendChild(chip);
  });
  card.appendChild(chipWrap);

  // Form
  const form = el('form', 'onboarding-form');

  // Step 1
  const l1 = el('label');
  l1.appendChild(el('span', '', t.q1));
  const i1 = el('input');
  i1.type = 'text';
  i1.required = true;
  i1.placeholder = t.q1Placeholder;
  i1.value = draft.thought;
  i1.addEventListener('input', (e) => { draft.thought = e.target.value; });
  l1.appendChild(i1);
  form.appendChild(l1);

  // Step 2
  const l2 = el('label');
  l2.appendChild(el('span', '', t.q2));
  const s2 = el('select');
  t.q2Options.forEach(optText => {
    const o = document.createElement('option');
    o.value = optText;
    o.textContent = optText;
    if (draft.realityCheck === optText) o.selected = true;
    s2.appendChild(o);
  });
  if (!draft.realityCheck) draft.realityCheck = t.q2Options[0];
  s2.addEventListener('change', (e) => { draft.realityCheck = e.target.value; });
  l2.appendChild(s2);
  form.appendChild(l2);

  // Step 3
  const l3 = el('label');
  l3.appendChild(el('span', '', t.q3));
  const i3 = el('input');
  i3.type = 'text';
  i3.placeholder = t.q3Placeholder;
  i3.value = draft.feeling;
  i3.addEventListener('input', (e) => { draft.feeling = e.target.value; });
  l3.appendChild(i3);
  form.appendChild(l3);

  // Step 4
  const l4 = el('label');
  l4.appendChild(el('span', '', t.q4));
  const i4 = el('input');
  i4.type = 'text';
  i4.required = true;
  i4.placeholder = t.q4Placeholder;
  i4.value = draft.reframe;
  i4.addEventListener('input', (e) => { draft.reframe = e.target.value; });
  l4.appendChild(i4);
  form.appendChild(l4);

  const submitBtn = el('button', 'primary-btn', t.saveBtn);
  submitBtn.type = 'submit';
  form.appendChild(submitBtn);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!draft.thought.trim() || !draft.reframe.trim()) return;

    const entries = loadReflections();
    entries.unshift({
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      thought: draft.thought.trim(),
      realityCheck: draft.realityCheck,
      feeling: draft.feeling.trim(),
      reframe: draft.reframe.trim()
    });
    saveReflections(entries.slice(0, 20));

    const stats = await getGameStats();
    stats.xp += 25;
    await saveGameStats(stats);

    draft = { thought: '', realityCheck: '', feeling: '', reframe: '' };
    renderReframer(mountElement);
  });

  card.appendChild(form);

  // Saved Private Reframes List
  const saved = loadReflections();
  if (saved.length > 0) {
    const savedHeader = el('div', 'guide-meta');
    savedHeader.style.marginTop = '16px';
    savedHeader.appendChild(el('span', 'guide-cat-tag', t.savedTitle));

    const clearBtn = el('button', 'lang-toggle-btn', t.clearBtn);
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', () => {
      saveReflections([]);
      renderReframer(mountElement);
    });
    savedHeader.appendChild(clearBtn);
    card.appendChild(savedHeader);

    const list = el('div', 'referral-list');
    list.style.marginTop = '8px';
    saved.slice(0, 5).forEach(item => {
      const box = el('div', 'guide-action-box');
      const oldThought = el('p', '', `"${item.thought}"`);
      oldThought.style.textDecoration = 'line-through';
      oldThought.style.opacity = '0.75';
      oldThought.style.fontSize = '0.76rem';
      oldThought.style.marginBottom = '4px';

      const newTruth = el('strong', '', `✓ ${item.reframe}`);
      box.appendChild(oldThought);
      box.appendChild(newTruth);
      list.appendChild(box);
    });
    card.appendChild(list);
  }
  mountElement.appendChild(card);
}