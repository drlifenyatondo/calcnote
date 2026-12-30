const DECISION_TREES = {
  adherence: {
    title: 'ART / PrEP Fatigue',
    badge: 'EAC Flow',
    start: 'step1',
    steps: {
      step1: {
        prompt: 'A young person shares that they skipped doses this week because they feel tired of taking pills every day. What is your first step?',
        options: [
          { label: 'Validate their feelings without judgment & explore the trigger', next: 'step2_barrier' },
          { label: 'Warn them strictly about viral rebound right away', next: 'step1_reframe' }
        ]
      },
      step1_reframe: {
        prompt: 'Peer Tip: Lecturing often triggers guilt and silence. Lead with empathy first so they open up about what is making dosing hard.',
        options: [{ label: 'Switch to active listening & ask what gets in the way', next: 'step2_barrier' }]
      },
      step2_barrier: {
        prompt: 'They mention two main barriers. Which one fits their situation right now?',
        options: [
          { label: 'Fear of being seen taking pills at school / home', next: 'step3_privacy' },
          { label: 'Forgetting doses due to routine changes or low mood', next: 'step3_habit' }
        ]
      },
      step3_privacy: {
        prompt: 'Action Plan: Identify a private time/place (e.g., morning routine before leaving) or discreet pill holder. Check if a clinic nurse can adjust dosing times.',
        options: [{ label: '✓ Complete & Reset Scenario', next: 'start' }]
      },
      step3_habit: {
        prompt: 'Action Plan: Pair dosing with an unmissable daily cue (like brushing teeth) and check in on their mental wellbeing.',
        options: [{ label: '✓ Complete & Reset Scenario', next: 'start' }]
      }
    }
  },
  blood_donation: {
    title: 'Blood Donation & U=U',
    badge: 'Myth-Busting',
    start: 'step1',
    steps: {
      step1: {
        prompt: 'A peer living with HIV says: "Since I am Undetectable (U=U), can I donate blood at the school blood drive tomorrow?" How do you explain this clearly without causing shame?',
        options: [
          { label: 'Affirm their U=U success & explain why blood transfusions differ from sexual transmission', next: 'step2_explain' },
          { label: 'Tell them to donate anyway without telling the nurses', next: 'step1_reframe' }
        ]
      },
      step1_reframe: {
        prompt: 'Peer Tip: Blood donation screening protects transfusion recipients. Always be honest and explain the science respectfully so your peer feels valued, not rejected.',
        options: [{ label: 'Explain the science behind blood transfusion safety', next: 'step2_explain' }]
      },
      step2_explain: {
        prompt: 'Action Plan: Explain that U=U means zero sexual transmission, but a blood transfusion transfers a large volume of blood directly into someone else’s veins where tiny amounts of latent HIV could still exist. Encourage them to champion the blood drive by mobilizing eligible peers!',
        options: [{ label: '✓ Complete & Reset Scenario', next: 'start' }]
      }
    }
  },
  disclosure: {
    title: 'Disclosure & Safety',
    badge: 'SRHR & Rights',
    start: 'step1',
    steps: {
      step1: {
        prompt: 'A peer asks if they are forced to disclose their HIV status to a new partner or friend immediately. How do you guide them?',
        options: [
          { label: 'Assess safety first & remind them disclosure is their choice', next: 'step2_safe' },
          { label: 'Tell them to disclose immediately via text message', next: 'step1_reframe' }
        ]
      },
      step1_reframe: {
        prompt: 'Peer Tip: Unplanned disclosure can expose young people to stigma or partner violence. Always assess physical and emotional safety first.',
        options: [{ label: 'Assess safety & support plan first', next: 'step2_safe' }]
      },
      step2_safe: {
        prompt: 'When they feel ready and safe to share with a trusted person or partner, what helps most?',
        options: [
          { label: 'Role-play what to say & share U=U science facts', next: 'step3_roleplay' },
          { label: 'Invite them to a youth-friendly clinic for assisted couples counseling', next: 'step3_clinic' }
        ]
      },
      step3_roleplay: {
        prompt: 'Action Plan: Practice calm, clear phrasing together ("I take daily treatment that keeps me healthy and undetectable, so I cannot pass HIV on"). Ensure they have a supportive friend on standby.',
        options: [{ label: '✓ Complete & Reset Scenario', next: 'start' }]
      },
      step3_clinic: {
        prompt: 'Action Plan: Warm-refer them to a youth-friendly nurse or counselor who can facilitate supported disclosure in a safe, neutral space.',
        options: [{ label: '✓ Complete & Reset Scenario', next: 'start' }]
      }
    }
  },
  mental_health: {
    title: 'Mental Health Triage',
    badge: 'Psychosocial',
    start: 'step1',
    steps: {
      step1: {
        prompt: 'A young person seems withdrawn, overwhelmed, and says "Nothing matters anymore." What is your immediate priority?',
        options: [
          { label: 'Stay calm, listen actively & check for immediate self-harm risk', next: 'step2_safety' },
          { label: 'Tell them to cheer up and move on to adherence questions', next: 'step1_reframe' }
        ]
      },
      step1_reframe: {
        prompt: 'Peer Tip: Expressions of hopelessness require immediate, compassionate attention before discussing routine health tasks.',
        options: [{ label: 'Pause routine topics & check immediate safety gently', next: 'step2_safety' }]
      },
      step2_safety: {
        prompt: 'How do you proceed after listening with empathy?',
        options: [
          { label: 'They are safe right now, just deeply stressed', next: 'step3_support' },
          { label: 'They express thoughts of self-harm or immediate danger', next: 'step3_escalate' }
        ]
      },
      step3_support: {
        prompt: 'Action Plan: Guide them through the 60-Second Calm Breathing tool in this app, link them to Friendship Bench WhatsApp talk therapy, and notify your supervisor/mentor.',
        options: [{ label: '✓ Complete & Reset Scenario', next: 'start' }]
      },
      step3_escalate: {
        prompt: 'Urgent Escalation: Do NOT leave them alone if in person. Immediately connect them to Childline (116), Youth Helpline (393), or your clinical supervisor for urgent professional care.',
        options: [{ label: '✓ Complete & Reset Scenario', next: 'start' }]
      }
    }
  },
  gbv_affirming: {
    title: 'GBV & LGBTQIA+ Care',
    badge: 'Protection',
    start: 'step1',
    steps: {
      step1: {
        prompt: 'A young LGBTQIA+ peer faces family rejection or partner violence after their identity or health status was exposed. How do you respond?',
        options: [
          { label: 'Affirm their worth, prioritize physical safety & offer confidential referrals', next: 'step2_plan' },
          { label: 'Advise them to confront the abusive person alone', next: 'step1_reframe' }
        ]
      },
      step1_reframe: {
        prompt: 'Peer Tip: Safety always comes first. Never encourage direct confrontation with someone who is violent or threatening.',
        options: [{ label: 'Focus on immediate safety & trusted support', next: 'step2_plan' }]
      },
      step2_plan: {
        prompt: 'What immediate practical steps can you offer right now?',
        options: [
          { label: 'Connect to FACT Zimbabwe (08080483) / Childline (116) & check PEP need if assaulted', next: 'step3_done' }
        ]
      },
      step3_done: {
        prompt: 'Action Plan: Ensure they have a safe place to stay tonight, link them to GBV/legal protection services, and remind them PEP is available within 72 hours if sexual violence occurred.',
        options: [{ label: '✓ Complete & Reset Scenario', next: 'start' }]
      }
    }
  }
};

const REFERRALS = [
  {
    name: 'ZNNP+ Kutabila (People Living with HIV Network)',
    tags: 'znnp kutabila hiv stigma adherence advocacy support group peer',
    desc: 'Peer-led HIV support groups, stigma response, treatment literacy & community advocacy across Zimbabwe.',
    call: '+263242741824',
    whatsapp: '',
    web: 'https://znnp.org'
  },
  {
    name: 'Youth Helpline Zimbabwe',
    tags: 'hiv srhr counseling youth 393',
    desc: '24/7 free youth counseling, HIV/SRHR info & mental health referrals.',
    call: '393',
    whatsapp: '263777469107',
    web: ''
  },
  {
    name: 'Childline Zimbabwe (Youth & Children)',
    tags: 'crisis abuse gbv suicide 116 emergency',
    desc: '24/7 toll-free crisis helpline across all networks in English, Shona & Ndebele.',
    call: '116',
    whatsapp: '263719116116',
    web: ''
  },
  {
    name: 'Friendship Bench Zimbabwe',
    tags: 'mental health depression anxiety stress talk therapy',
    desc: 'Free, confidential WhatsApp talk therapy & problem-solving support.',
    call: '',
    whatsapp: '263784845294',
    web: ''
  },
  {
    name: 'FACT Zimbabwe (Health & GBV Support)',
    tags: 'gbv violence hiv support 08080483',
    desc: '24/7 toll-free confidential support for health, wellbeing & GBV.',
    call: '08080483',
    whatsapp: '',
    web: ''
  },
  {
    name: 'Population Services Zimbabwe (SRHR)',
    tags: 'srhr contraception family planning prep sti 08080020',
    desc: 'SRHR, family planning & youth-friendly clinic support (Econet toll-free).',
    call: '08080020',
    whatsapp: '263772145222',
    web: ''
  },
  {
    name: 'GALZ (LGBTI+ Health & Wellbeing Support)',
    tags: 'lgbtqia lgbti queer trans affirming counseling legal',
    desc: 'Confidential peer support, affirming health referrals & psychosocial wellbeing for LGBTI+ people in Zimbabwe.',
    call: '+263242741736',
    whatsapp: '',
    web: ''
  }
];

let selectedTopic = 'adherence';
let currentStepKey = 'step1';
let toolkitSearch = '';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderToolkit() {
  const container = document.getElementById('tab-toolkit');
  if (!container) return;

  container.innerHTML = '';
  const stack = el('div', 'tracker-stack');

  // 1. INTERACTIVE SCENARIO CARD
  const tree = DECISION_TREES[selectedTopic];
  const step = tree.steps[currentStepKey];
  const scenarioCard = el('div', 'vault-card highlight-card');
  const meta = el('div', 'guide-meta');
  meta.appendChild(el('span', 'guide-cat-tag', 'Peer Counseling Flow'));
  meta.appendChild(el('span', 'guide-badge', tree.badge));
  scenarioCard.appendChild(meta);
  scenarioCard.appendChild(el('h3', '', 'Interactive Scenario Guide'));
  scenarioCard.appendChild(el('p', 'card-sub', 'Select a scenario to step through youth-friendly peer counseling prompts:'));

  const chipGroup = el('div', 'chip-group');
  chipGroup.style.marginBottom = '14px';
  Object.entries(DECISION_TREES).forEach(([key, item]) => {
    const btn = el(
      'button',
      `srhr-chip ${selectedTopic === key ? 'selected' : ''}`,
      item.title
    );
    btn.addEventListener('click', () => {
      selectedTopic = key;
      currentStepKey = DECISION_TREES[selectedTopic].start;
      renderToolkit();
    });
    chipGroup.appendChild(btn);
  });
  scenarioCard.appendChild(chipGroup);

  const decisionBox = el('div', 'decision-box');
  decisionBox.appendChild(el('p', 'decision-prompt', step.prompt));
  const optionsWrap = el('div', 'decision-options');
  step.options.forEach((opt) => {
    const optBtn = el('button', 'decision-opt-btn', opt.label);
    optBtn.addEventListener('click', () => {
      currentStepKey = opt.next === 'start'
        ? DECISION_TREES[selectedTopic].start
        : opt.next;
      renderToolkit();
    });
    optionsWrap.appendChild(optBtn);
  });
  decisionBox.appendChild(optionsWrap);
  scenarioCard.appendChild(decisionBox);
  stack.appendChild(scenarioCard);

  // 2. ONE-TAP REFERRAL DIRECTORY CARD
  const dirCard = el('div', 'vault-card');
  dirCard.appendChild(el('h3', '', 'One-Tap Referral Directory (Zimbabwe)'));
  dirCard.appendChild(el(
    'p',
    'card-sub',
    'Search by service (Kutabila, GBV, Mental Health, LGBTQIA+, SRHR) or tap to connect:'
  ));

  const searchInput = el('input', 'vault-search-input');
  searchInput.type = 'search';
  searchInput.id = 'toolkit-search-input';
  searchInput.style.marginBottom = '12px';
  searchInput.placeholder = '🔍 Search Kutabila, GBV, Mental Health, LGBTQIA+...';
  searchInput.value = toolkitSearch;
  searchInput.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    toolkitSearch = e.target.value;
    renderToolkit();
    const updatedInput = document.getElementById('toolkit-search-input');
    if (updatedInput) {
      updatedInput.focus();
      updatedInput.setSelectionRange(pos, pos);
    }
  });
  dirCard.appendChild(searchInput);

  const q = toolkitSearch.trim().toLowerCase();
  const filteredReferrals = REFERRALS.filter((r) =>
    !q ||
    r.name.toLowerCase().includes(q) ||
    r.desc.toLowerCase().includes(q) ||
    r.tags.includes(q)
  );

  const listWrap = el('div', 'referral-list');
  if (filteredReferrals.length === 0) {
    listWrap.appendChild(el(
      'p',
      'card-sub',
      `No matching helplines found for "${toolkitSearch}".`
    ));
  } else {
    filteredReferrals.forEach((ref) => {
      const itemBox = el('div', 'referral-item');
      itemBox.appendChild(el('h4', '', ref.name));
      itemBox.appendChild(el('p', '', ref.desc));
      const actions = el('div', 'referral-actions');

      if (ref.call) {
        const callLink = el('a', 'ref-btn call-btn', `📞 Call ${ref.call}`);
        callLink.href = `tel:${ref.call}`;
        actions.appendChild(callLink);
      }
      if (ref.whatsapp) {
        const waLink = el('a', 'ref-btn wa-btn', '💬 WhatsApp');
        waLink.href = `https://wa.me/${encodeURIComponent(ref.whatsapp)}`;
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        actions.appendChild(waLink);
      }
      if (ref.web) {
        const webLink = el('a', 'ref-btn call-btn', '🌐 Website');
        webLink.href = ref.web;
        webLink.target = '_blank';
        webLink.rel = 'noopener noreferrer';
        actions.appendChild(webLink);
      }

      itemBox.appendChild(actions);
      listWrap.appendChild(itemBox);
    });
  }

  dirCard.appendChild(listWrap);
  stack.appendChild(dirCard);
  container.appendChild(stack);
}