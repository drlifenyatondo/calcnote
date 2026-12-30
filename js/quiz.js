import { getGameStats, saveGameStats, getAllLogs } from './db.js';

const QUIZ_QUESTIONS = [
  {
    category: 'ABCs of HIV',
    q: 'In the classic ABCs of HIV prevention, what does "C" stand for?',
    options: [
      'Casual contact only',
      'Correct and consistent use of condoms',
      'Checking symptoms once a year'
    ],
    answer: 1,
    fact: 'A = Abstinence/delaying sex, B = Being faithful to one mutually faithful partner, C = Correct and consistent condom use.'
  },
  {
    category: 'EMTCT / PMTCT',
    q: 'How can a pregnant parent living with HIV prevent passing HIV to their baby during pregnancy, birth, and breastfeeding (EMTCT)?',
    options: [
      'By starting ART early, taking it daily, and giving the baby prescribed infant prophylaxis',
      'By avoiding all clinics until delivery'
    ],
    answer: 0,
    fact: 'Elimination of Mother-to-Child Transmission (EMTCT) works: consistent maternal ART and infant care reduce transmission risk to near zero.'
  },
  {
    category: 'HIV & U=U',
    q: 'If someone living with HIV takes ART daily and maintains an undetectable viral load, what is their risk of transmitting HIV sexually?',
    options: [
      'Zero risk (Undetectable = Untransmittable)',
      'About 25% risk',
      'Only zero if they stop taking pills'
    ],
    answer: 0,
    fact: 'U=U (and Treatment as Prevention / TasP) means sustained viral suppression completely prevents sexual transmission of HIV.'
  },
  {
    category: 'HIV Self-Testing',
    q: 'Why should someone re-test 6 to 12 weeks after a potential HIV exposure even if an early self-test (HIVST) was negative?',
    options: [
      'Because the body takes 3–12 weeks (the window period) to produce enough antibodies for a test to detect',
      'Because self-test kits expire after 10 minutes'
    ],
    answer: 0,
    fact: 'During the window period right after exposure, antibodies may still be too low to detect—re-testing confirms your true status.'
  },
  {
    category: 'TB & HIV Co-Infection',
    q: 'What is TPT (Tuberculosis Preventive Therapy) offered at HIV clinics?',
    options: [
      'A preventive course of medicine that stops latent TB bacteria from turning into active TB disease',
      'A painkiller for headaches'
    ],
    answer: 0,
    fact: 'TB is the leading serious infection for people living with HIV, and TPT dramatically reduces your risk of developing active TB.'
  },
  {
    category: 'Treatment Safety',
    q: 'Can certain herbal remedies, weight-loss teas, or activated charcoal interfere with HIV treatment (ART)?',
    options: [
      'No, herbs never interact with prescription pills',
      'Yes—some herbs and charcoal can block ART absorption or lower drug levels in the blood'
    ],
    answer: 1,
    fact: 'Always tell your nurse or pharmacist about any traditional herbs or supplements you take so they can check for interactions.'
  },
  {
    category: 'Blood Donation & HIV',
    q: 'Can a person living with HIV donate blood if their viral load is undetectable?',
    options: [
      'Yes, because U=U applies to blood transfusions too',
      'No—blood transfusions transfer a large volume of blood directly into a recipient, where tiny traces of latent HIV could still exist'
    ],
    answer: 1,
    fact: 'U=U applies strictly to sexual transmission. Blood services (like NBSZ) defer donors living with HIV to keep transfusions 100% safe.'
  },
  {
    category: 'VMMC Prevention',
    q: 'By approximately how much does Voluntary Medical Male Circumcision (VMMC) reduce a man’s risk of acquiring HIV through vaginal sex?',
    options: [
      'About 60% (when combined with condoms and testing)',
      '100%—no other protection is ever needed',
      '0%—it has no health benefit'
    ],
    answer: 0,
    fact: 'VMMC reduces female-to-male HIV acquisition risk by ~60% and should always be paired with condoms and regular testing.'
  },
  {
    category: 'The 3Ps',
    q: 'What are the "3Ps" of biomedical HIV prevention?',
    options: [
      'PrEP, PEP, and PMTCT',
      'Pills, Patches, and Painkillers',
      'Privacy, Patience, and Peer pressure'
    ],
    answer: 0,
    fact: 'PrEP (before exposure, oral or injectable), PEP (within 72 hours after exposure), and PMTCT (preventing mother-to-child transmission) are the 3Ps.'
  },
  {
    category: '95-95-95 Targets',
    q: 'What do the global UNAIDS 95-95-95 HIV targets stand for?',
    options: [
      '95% of people living with HIV know their status, 95% of those diagnosed are on ART, and 95% on ART achieve viral suppression',
      'Testing 95 people every 95 days'
    ],
    answer: 0,
    fact: 'Reaching 95-95-95 stops new HIV transmissions and ensures long, healthy lives across communities.'
  },
  {
    category: 'Contraception & SRHR',
    q: 'Within how many hours after unprotected sex or a broken condom can Emergency Contraceptive Pills ("Morning-After Pill") prevent pregnancy?',
    options: [
      'Within 72 to 120 hours (3 to 5 days, the sooner the better)',
      'Only within 15 minutes'
    ],
    answer: 0,
    fact: 'Emergency contraception works best the sooner you take it (ideally within 72 hours) and prevents pregnancy—not STIs or HIV.'
  },
  {
    category: 'Cervical Cancer & HPV',
    q: 'Why is routine cervical cancer screening (such as VIAC) and HPV vaccination especially important for people with a cervix living with HIV?',
    options: [
      'HIV weakens immune clearance of HPV, increasing cervical cancer risk—yet early VIAC screening catches changes before cancer develops',
      'Cervical cancer only affects people over age 70'
    ],
    answer: 0,
    fact: 'HPV vaccination prevents infection, and quick, painless VIAC screening at local clinics prevents cervical cancer when done routinely.'
  },
  {
    category: 'Post-GBV Care',
    q: 'What three urgent medical protections should be provided within 72 hours after sexual assault or rape?',
    options: [
      'Emergency PEP (for HIV), emergency contraception (for pregnancy), and presumptive STI treatment + trauma counseling',
      'Only a tetanus shot'
    ],
    answer: 0,
    fact: 'Seeking care within 72 hours at a clinic or One-Stop Centre protects against HIV, unintended pregnancy, and STIs.'
  },
  {
    category: 'Stigma & Myths',
    q: 'Can HIV be transmitted through sharing food, hugging, shaking hands, or mosquito bites?',
    options: [
      'Yes, through mosquito bites',
      'Yes, if sharing cups',
      'No—never through casual contact or mosquitoes'
    ],
    answer: 2,
    fact: 'HIV cannot survive outside the human body or in mosquitoes, and it is never spread through everyday social contact.'
  },
  {
    category: 'SRHR Dual Protection',
    q: 'True or False: Someone who is HIV-negative and takes PrEP consistently still needs condoms if they want protection against other STIs and unintended pregnancy.',
    options: [
      'True—PrEP prevents HIV, not other STIs or pregnancy',
      'False—PrEP blocks all STIs and pregnancy'
    ],
    answer: 0,
    fact: 'Dual protection (combining PrEP or ART with condoms/contraception) gives complete protection across HIV, STIs, and family planning.'
  },
  {
    category: 'Mental Health & Grounding',
    q: 'In the 5-4-3-2-1 grounding technique for acute anxiety or panic, what are you naming?',
    options: [
      '5 things you see, 4 you touch, 3 you hear, 2 you smell, and 1 slow deep breath',
      '5 reasons to worry about tomorrow'
    ],
    answer: 0,
    fact: 'Engaging your five physical senses pulls your brain out of panic and anchors you safely in the present moment.'
  },
  {
    category: 'Self-Stigma',
    q: 'What is "self-stigma" (internalized stigma)?',
    options: [
      'Absorbing unfair societal myths and blaming or shaming yourself for a health condition or identity',
      'Taking medicine on time every day'
    ],
    answer: 0,
    fact: 'Challenging self-stigma with facts and peer support improves self-esteem, mental wellbeing, and treatment consistency.'
  },
  {
    category: 'Substances & Adherence',
    q: 'If someone living with HIV drinks alcohol at a party, what should they do about their scheduled ART dose?',
    options: [
      'Skip their ART pills for 3 days',
      'Still take their ART dose on time—alcohol does not cancel out HIV medication, whereas skipping doses causes viral rebound'
    ],
    answer: 1,
    fact: 'Never skip ART because of alcohol. Keep your daily schedule steady and moderate drinking to protect your liver and mood.'
  },
  {
    category: 'SRHR & Safer Sex',
    q: 'Which type of lubricant is safe to use with latex condoms without causing them to weaken or break?',
    options: [
      'Petroleum jelly (Vaseline) or body lotion',
      'Water-based or silicone-based lubricant',
      'Cooking oil or baby oil'
    ],
    answer: 1,
    fact: 'Oil-based products break down latex within seconds. Always pair latex condoms with water-based or silicone-based lubricant.'
  },
  {
    category: 'Consent & Boundaries',
    q: 'If someone agrees to intimacy at first, can they change their mind and ask to stop halfway through?',
    options: [
      'Yes—consent must be ongoing and can be withdrawn at any moment',
      'No—once you say yes, you cannot stop'
    ],
    answer: 0,
    fact: 'Consent is enthusiastic, freely given, and reversible at any time in every relationship.'
  }
];

const ACHIEVEMENTS = [
  { id: 'first_quiz', icon: '🎓', title: 'Trivia Rookie', desc: 'Complete your first Trivia challenge', check: (s) => s.quizzesCompleted >= 1 },
  { id: 'high_scorer', icon: '🏆', title: 'Encyclopedia Scholar', desc: 'Score 16/20 or higher on Trivia', check: (s) => s.perfectQuizzes >= 1 },
  { id: 'calm_mind', icon: '🧘', title: 'Mindful Grounder', desc: 'Complete a 60-Second Breathing session', check: (s) => s.breathingSessions >= 1 },
  { id: 'consistent_3', icon: '🔥', title: '3-Day Consistency', desc: 'Log 3 or more days in your Tracker', check: (s, logs) => logs.filter(l => l.adherenceTaken).length >= 3 },
  { id: 'xp_200', icon: '⚡', title: 'Level 3 Advocate', desc: 'Reach 200 Wellness XP', check: (s) => s.xp >= 200 }
];
let currentIndex = 0;
let score = 0;
let selectedOption = null;
let quizFinished = false;
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
export async function renderQuiz() {
  const container = document.getElementById('tab-quiz');
  const stats = await getGameStats();
  const logs = await getAllLogs();

  if (quizFinished) {
    renderScoreScreen(container, stats, logs);
    return;
  }

  container.innerHTML = '';
  const stack = el('div', 'tracker-stack');
  const item = QUIZ_QUESTIONS[currentIndex];
  const progressPct = Math.round(((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100);

  const card = el('div', 'vault-card highlight-card');
  const meta = el('div', 'guide-meta');
  meta.appendChild(el('span', 'guide-cat-tag', `${item.category} • Q${currentIndex + 1}/${QUIZ_QUESTIONS.length}`));
  meta.appendChild(el('span', 'guide-badge', `Score: ${score} • ${stats.xp} XP`));
  card.appendChild(meta);

  const bar = el('div', 'quiz-progress-bar');
  const fill = el('div', 'quiz-progress-fill');
  fill.style.width = `${progressPct}%`;
  bar.appendChild(fill);
  card.appendChild(bar);

  const qRow = el('div');
  qRow.style.display = 'flex';
  qRow.style.alignItems = 'center';
  qRow.style.gap = '10px';
  qRow.style.marginBottom = '12px';
  qRow.innerHTML = `
    <svg width="36" height="36" viewBox="0 0 48 48" fill="none" class="svg-float" style="flex-shrink: 0;">
      <path d="M14 10H34V20C34 25.5 29.5 30 24 30C18.5 30 14 25.5 14 20V10Z" fill="rgba(245, 158, 11, 0.25)" stroke="#fbbf24" stroke-width="2.5"/>
      <path d="M24 30V38M17 38H31" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `;
  const qTitle = el('h3', 'quiz-question', item.q);
  qTitle.style.marginBottom = '0';
  qRow.appendChild(qTitle);
  card.appendChild(qRow);

  const optWrap = el('div', 'decision-options');
  item.options.forEach((opt, idx) => {
    let stateClass = '';
    if (selectedOption !== null) {
      if (idx === item.answer) stateClass = 'quiz-correct';
      else if (idx === selectedOption) stateClass = 'quiz-wrong';
    }
    const btn = el('button', `decision-opt-btn quiz-opt-btn ${stateClass}`, opt);
    if (selectedOption !== null) btn.disabled = true;
    btn.addEventListener('click', async () => {
      if (selectedOption !== null) return;
      selectedOption = idx;
      if (selectedOption === item.answer) {
        score++;
        stats.xp += 10;
        await saveGameStats(stats);
      }
      renderQuiz();
    });
    optWrap.appendChild(btn);
  });
  card.appendChild(optWrap);

  if (selectedOption !== null) {
    const factBox = el('div', 'guide-action-box');
    factBox.style.marginTop = '12px';
    factBox.appendChild(el('strong', '', selectedOption === item.answer ? '✓ Spot On! (+10 XP) ' : '💡 Good to Know: '));
    factBox.appendChild(el('span', '', item.fact));
    card.appendChild(factBox);

    const nextBtn = el(
      'button',
      'primary-btn',
      currentIndex + 1 < QUIZ_QUESTIONS.length ? 'Next Question →' : 'See Results & Achievements'
    );
    nextBtn.style.width = '100%';
    nextBtn.style.marginTop = '12px';
    nextBtn.addEventListener('click', async () => {
      if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
        currentIndex++;
        selectedOption = null;
      } else {
        stats.quizzesCompleted = (stats.quizzesCompleted || 0) + 1;
        if (score >= 16) stats.perfectQuizzes = (stats.perfectQuizzes || 0) + 1;
        stats.xp += 30;
        await saveGameStats(stats);
        quizFinished = true;
      }
      renderQuiz();
    });
    card.appendChild(nextBtn);
  }

  stack.appendChild(card);
  stack.appendChild(buildAchievementsCard(stats, logs));
  container.appendChild(stack);
}

function renderScoreScreen(container, stats, logs) {
  container.innerHTML = '';
  const stack = el('div', 'tracker-stack');
  const total = QUIZ_QUESTIONS.length;
  const rank = score >= 16 ? 'U=U & Wellness Champion' : score >= 10 ? 'Health Literacy Ally' : 'Wellness Explorer';
  const shareText = encodeURIComponent(
    `I just scored ${score}/${total} on the HIV, EMTCT, SRHR & Mental Health Trivia Challenge! 💡\n\nFact check: Undetectable = Untransmittable (U=U) means zero sexual transmission of HIV when on effective treatment. End stigma—spread facts! #UequalsU #YouthWellness`
  );
  const card = el('div', 'vault-card highlight-card');
  card.style.textAlign = 'center';
  card.appendChild(el('span', 'guide-cat-tag', 'Challenge Complete • +30 Bonus XP'));
  const scoreHeading = el('h3', '', `${score}/${total} Correct`);
  scoreHeading.style.fontSize = '1.3rem';
  scoreHeading.style.margin = '6px 0';
  card.appendChild(scoreHeading);
  card.appendChild(el('p', 'card-sub', `Rank Earned: ${rank} • Total XP: ${stats.xp} XP`));
  const canvas = document.createElement('canvas');
  canvas.id = 'share-badge-canvas';
  canvas.width = 540;
  canvas.height = 300;
  canvas.className = 'share-canvas';
  card.appendChild(canvas);
  const actions = el('div', 'referral-actions');
  actions.style.marginTop = '12px';
  const waLink = el('a', 'ref-btn wa-btn', '💬 Share Fact on WhatsApp');
  waLink.href = `https://wa.me/?text=${shareText}`;
  waLink.target = '_blank';
  waLink.rel = 'noopener noreferrer';
  actions.appendChild(waLink);
  const dlBtn = el('button', 'ref-btn call-btn', '⬇ Save Badge Image');
  dlBtn.style.border = 'none';
  dlBtn.style.cursor = 'pointer';
  dlBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'Wellness-Champion-Badge.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
  actions.appendChild(dlBtn);
  card.appendChild(actions);
  const restartBtn = el('button', 'secondary-btn', 'Play Again Tomorrow');
  restartBtn.style.marginTop = '12px';
  restartBtn.addEventListener('click', () => {
    currentIndex = 0;
    score = 0;
    selectedOption = null;
    quizFinished = false;
    renderQuiz();
  });
  card.appendChild(restartBtn);
  stack.appendChild(card);
  stack.appendChild(buildAchievementsCard(stats, logs));
  container.appendChild(stack);
  drawShareBadge(canvas, score, total, rank);
}
function buildAchievementsCard(stats, logs) {
  const achCard = el('div', 'vault-card');
  achCard.appendChild(el('h3', '', 'In-App Achievements'));
  achCard.appendChild(el('p', 'card-sub', 'Earn XP daily by logging check-ins, 60s breathing & Trivia:'));
  const grid = el('div', 'achievements-grid');
  ACHIEVEMENTS.forEach(ach => {
    const unlocked = ach.check(stats, logs);
    const tile = el('div', `achievement-tile ${unlocked ? 'unlocked' : 'locked'}`);
    tile.appendChild(el('span', 'ach-icon', unlocked ? ach.icon : '🔒'));
    const info = el('div');
    info.appendChild(el('h4', '', ach.title));
    info.appendChild(el('p', '', ach.desc));
    tile.appendChild(info);
    grid.appendChild(tile);
  });
  achCard.appendChild(grid);
  return achCard;
}
function drawShareBadge(canvas, score, total, rank) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 540, 300);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#0369a1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 540, 300);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 512, 272);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIV, EMTCT, SRHR & MENTAL HEALTH TRIVIA', 270, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText(rank, 270, 118);
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`Score: ${score}/${total}`, 270, 162);
  ctx.fillStyle = 'rgba(20, 184, 166, 0.25)';
  ctx.fillRect(70, 192, 400, 46);
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('U=U • Undetectable = Untransmittable', 270, 221);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px sans-serif';
  ctx.fillText('Facts Over Stigma • Youth Health & Wellbeing', 270, 266);
}