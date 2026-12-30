import { saveUserProfile } from './db.js';

export function renderOnboarding({ onComplete }) {
  const container = document.getElementById('onboarding-container');
  const currentYear = new Date().getFullYear();

  container.innerHTML = `
    <div class="onboarding-card">
      <h2>Welcome to Stealth Setup</h2>
      <p class="subtitle">Your answers stay 100% private on this device to tailor age-appropriate HIV, SRHR &amp; Mental Health support.</p>

      <form id="onboarding-form" class="onboarding-form">
        <label>
          <span>Year of Birth (Must be 15 or older)</span>
          <input type="number" id="ob-birth-year" min="1940" max="${currentYear}" placeholder="e.g. 2004" required />
        </label>

        <div id="underage-warning" class="warning-box hidden">
          This app is designed for individuals aged 15 and above. Please speak with a trusted caregiver, school counselor, or youth clinic nurse for support.
        </div>

        <label>
          <span>Gender Identity (LGBTQIA+ Inclusive)</span>
          <select id="ob-sex" required>
            <option value="">Select...</option>
            <option value="female">Woman / Female (Cisgender)</option>
            <option value="male">Man / Male (Cisgender)</option>
            <option value="trans_woman">Transgender Woman</option>
            <option value="trans_man">Transgender Man</option>
            <option value="non_binary">Non-Binary</option>
            <option value="genderqueer">Genderqueer / Gender Non-Conforming</option>
            <option value="genderfluid">Genderfluid</option>
            <option value="agender">Agender</option>
            <option value="intersex">Intersex</option>
            <option value="two_spirit">Two-Spirit / Indigenous Queer Identity</option>
            <option value="questioning">Questioning / Exploring</option>
            <option value="prefer_not">Prefer not to say</option>
          </select>
        </label>

        <label>
          <span>Your Role / Field</span>
          <select id="ob-role" required>
            <option value="">Select...</option>
            <option value="youth_general">Young Person / General Self-Care</option>
            <option value="peer_supporter">Peer Supporter / CATS / Community Advocate</option>
          </select>
        </label>

        <label>
          <span>HIV Status / Prevention Focus</span>
          <select id="ob-status" required>
            <option value="">Select...</option>
            <option value="living_with_hiv">Living with HIV (ART &amp; U=U tracking)</option>
            <option value="hiv_negative">HIV-Negative (PrEP, PEP &amp; Testing)</option>
            <option value="prefer_not">Prefer not to say</option>
          </select>
        </label>

        <label>
          <span>Default Disguise Screen</span>
          <select id="ob-decoy" required>
            <option value="calc">Calculator (Type PIN + = to unlock)</option>
            <option value="notes">Quick Notes (Type PIN as title + Save to unlock)</option>
          </select>
        </label>

        <label>
          <span>Create a 4-Digit Secret Unlock PIN</span>
          <input type="password" id="ob-pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="e.g. 2580" required />
        </label>

        <button type="submit" class="primary-btn">Save &amp; Activate Stealth Cover</button>
      </form>
    </div>
  `;

  const form = document.getElementById('onboarding-form');
  const warningBox = document.getElementById('underage-warning');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const birthYear = parseInt(document.getElementById('ob-birth-year').value, 10);
    const age = currentYear - birthYear;

    if (isNaN(age) || age < 15) {
      warningBox.classList.remove('hidden');
      return;
    }
    warningBox.classList.add('hidden');

    const ageGroup = age <= 17 ? '15-17' : age <= 24 ? '18-24' : '25+';

    const profile = {
      birthYear,
      age,
      ageGroup,
      sex: document.getElementById('ob-sex').value,
      role: document.getElementById('ob-role').value,
      hivStatus: document.getElementById('ob-status').value,
      defaultDecoy: document.getElementById('ob-decoy').value,
      pin: document.getElementById('ob-pin').value.trim(),
      createdAt: new Date().toISOString()
    };

    await saveUserProfile(profile);
    onComplete(profile);
  });
}
