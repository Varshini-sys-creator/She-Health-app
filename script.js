// ===== SHE HEALTH SYSTEM - script.js =====

// ===== NAVIGATION =====
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (page) {
    page.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // Close mobile nav
  document.getElementById('navLinks').classList.remove('open');
  // Load dynamic content
  if (id === 'diet') loadDiet();
  if (id === 'shop') renderProducts('all');
  if (id === 'period') loadCycleHistory();
  if (id === 'profile') loadProfile();
}

function toggleNav() {
  document.getElementById('navLinks').classList.toggle('open');
}

// ===== PROFILE MODULE =====
function saveProfile() {
  const profile = {
    name: document.getElementById('p-name').value.trim(),
    age: document.getElementById('p-age').value,
    weight: document.getElementById('p-weight').value,
    height: document.getElementById('p-height').value,
    lifestyle: document.getElementById('p-lifestyle').value,
    stress: document.getElementById('p-stress').value,
    health: document.getElementById('p-health').value.trim(),
    allergies: document.getElementById('p-allergies').value.trim(),
    pregnancy: document.getElementById('p-pregnancy').value
  };
  if (!profile.name) { alert('Please enter your name.'); return; }
  localStorage.setItem('sheHealth_profile', JSON.stringify(profile));
  document.getElementById('profile-msg').classList.remove('hidden');
  setTimeout(() => document.getElementById('profile-msg').classList.add('hidden'), 3000);
  displayProfile(profile);
}

function loadProfile() {
  const data = localStorage.getItem('sheHealth_profile');
  if (!data) return;
  const p = JSON.parse(data);
  document.getElementById('p-name').value = p.name || '';
  document.getElementById('p-age').value = p.age || '';
  document.getElementById('p-weight').value = p.weight || '';
  document.getElementById('p-height').value = p.height || '';
  document.getElementById('p-lifestyle').value = p.lifestyle || '';
  document.getElementById('p-stress').value = p.stress || 5;
  document.getElementById('stressVal').textContent = p.stress || 5;
  document.getElementById('p-health').value = p.health || '';
  document.getElementById('p-allergies').value = p.allergies || '';
  document.getElementById('p-pregnancy').value = p.pregnancy || 'no';
  displayProfile(p);
}

function displayProfile(p) {
  const labels = {
    name: 'Name', age: 'Age', weight: 'Weight (kg)', height: 'Height (cm)',
    lifestyle: 'Lifestyle', stress: 'Stress Level', health: 'Health Issues',
    allergies: 'Allergies', pregnancy: 'Pregnancy Status'
  };
  let html = '';
  for (const key in labels) {
    if (p[key]) {
      html += `<div class="profile-item"><div class="key">${labels[key]}</div><div class="val">${p[key]}</div></div>`;
    }
  }
  document.getElementById('profile-summary').innerHTML = html;
  document.getElementById('profile-display').classList.remove('hidden');
}

// ===== PERIOD TRACKER =====
function savePeriod() {
  const dateVal = document.getElementById('period-date').value;
  const cycleLen = parseInt(document.getElementById('cycle-length').value) || 28;
  if (!dateVal) { alert('Please enter your last period date.'); return; }

  const lastDate = new Date(dateVal);
  const nextDate = new Date(lastDate);
  nextDate.setDate(nextDate.getDate() + cycleLen);

  const ovulationDate = new Date(lastDate);
  ovulationDate.setDate(ovulationDate.getDate() + Math.round(cycleLen / 2) - 2);

  const fertileStart = new Date(ovulationDate);
  fertileStart.setDate(fertileStart.getDate() - 2);
  const fertileEnd = new Date(ovulationDate);
  fertileEnd.setDate(fertileEnd.getDate() + 2);

  const today = new Date();
  const daysUntil = Math.ceil((nextDate - today) / (1000 * 60 * 60 * 24));

  const symptoms = [...document.querySelectorAll('#page-period .checkbox-group input:checked')]
    .map(cb => cb.value).join(', ');
  const notes = document.getElementById('period-notes').value.trim();

  // Save to history
  const history = JSON.parse(localStorage.getItem('sheHealth_cycles') || '[]');
  history.unshift({ date: dateVal, cycleLen, symptoms, notes, savedOn: today.toISOString().split('T')[0] });
  if (history.length > 12) history.pop();
  localStorage.setItem('sheHealth_cycles', JSON.stringify(history));

  // Display result
  document.getElementById('period-result').innerHTML = `
    <div class="period-info-item"><span class="label">Last Period</span><span class="value">${formatDate(lastDate)}</span></div>
    <div class="period-info-item"><span class="label">Next Expected Period</span><span class="value">${formatDate(nextDate)}</span></div>
    <div class="period-info-item"><span class="label">Ovulation Day</span><span class="value">${formatDate(ovulationDate)}</span></div>
    <div class="period-info-item"><span class="label">Fertile Window</span><span class="value">${formatDate(fertileStart)} – ${formatDate(fertileEnd)}</span></div>
    <div class="period-info-item"><span class="label">Days Until Next Period</span><span class="value">${daysUntil > 0 ? daysUntil + ' days' : 'Period may have started'}</span></div>
  `;

  const reminderBox = document.getElementById('period-reminder');
  reminderBox.classList.remove('hidden', 'reminder-soon', 'reminder-today', 'reminder-ok');
  if (daysUntil <= 0) {
    reminderBox.className = 'reminder-box reminder-today';
    reminderBox.textContent = '🔴 Your period may have started or is overdue. Track your symptoms.';
  } else if (daysUntil <= 3) {
    reminderBox.className = 'reminder-box reminder-soon';
    reminderBox.textContent = `⚠️ Your period is expected in ${daysUntil} day(s). Be prepared!`;
  } else {
    reminderBox.className = 'reminder-box reminder-ok';
    reminderBox.textContent = `✅ You have ${daysUntil} days until your next period. Stay healthy!`;
  }

  loadCycleHistory();
}

function loadCycleHistory() {
  const history = JSON.parse(localStorage.getItem('sheHealth_cycles') || '[]');
  const el = document.getElementById('cycle-history');
  if (!history.length) { el.innerHTML = '<p class="muted">No cycle history yet.</p>'; return; }
  el.innerHTML = history.map(h => `
    <div class="history-item">
      <div>
        <div class="date">📅 ${h.date} &nbsp;|&nbsp; Cycle: ${h.cycleLen} days</div>
        <div class="symptoms">${h.symptoms ? '🩺 ' + h.symptoms : 'No symptoms logged'}</div>
        ${h.notes ? `<div class="symptoms">📝 ${h.notes}</div>` : ''}
      </div>
      <div class="symptoms">Saved: ${h.savedOn}</div>
    </div>
  `).join('');
}

function formatDate(d) {
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ===== MOOD TRACKER =====
let selectedMood = null;

function selectMood(btn) {
  document.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedMood = btn.dataset.mood;
}

function checkStress() {
  const q1 = document.querySelector('input[name="q1"]:checked');
  const q2 = document.querySelector('input[name="q2"]:checked');
  const q3 = document.querySelector('input[name="q3"]:checked');

  if (!selectedMood) { alert('Please select your mood first.'); return; }
  if (!q1 || !q2 || !q3) { alert('Please answer all 3 questions.'); return; }

  const score = parseInt(q1.value) + parseInt(q2.value) + parseInt(q3.value);
  const stressLevel = score <= 6 ? 'high' : score <= 10 ? 'moderate' : 'low';

  const moodData = {
    happy:    { foods: ['Dark chocolate 🍫', 'Berries 🍓', 'Nuts 🥜', 'Bananas 🍌'], tips: ['Go for a walk 🚶‍♀️', 'Call a friend 📞', 'Journal your joy 📓'], breathing: 'Box breathing: 4s in, 4s hold, 4s out, 4s hold', meditation: 'Gratitude meditation — list 5 things you are thankful for' },
    calm:     { foods: ['Green tea 🍵', 'Oats 🌾', 'Avocado 🥑', 'Chamomile tea'], tips: ['Maintain your routine', 'Light yoga 🧘‍♀️', 'Read a book 📚'], breathing: '4-7-8 breathing: inhale 4s, hold 7s, exhale 8s', meditation: 'Body scan meditation for 10 minutes' },
    anxious:  { foods: ['Magnesium-rich foods 🥦', 'Warm milk 🥛', 'Almonds 🌰', 'Turmeric tea'], tips: ['Limit caffeine ☕', 'Ground yourself (5-4-3-2-1 technique)', 'Take a warm bath 🛁'], breathing: 'Diaphragmatic breathing: slow deep belly breaths for 5 min', meditation: 'Guided anxiety relief meditation — focus on breath' },
    sad:      { foods: ['Omega-3 rich fish 🐟', 'Walnuts 🌰', 'Spinach 🥬', 'Dark chocolate 🍫'], tips: ['Get sunlight ☀️', 'Light exercise 🏃‍♀️', 'Talk to someone you trust 💬'], breathing: 'Alternate nostril breathing for 5 minutes', meditation: 'Loving-kindness meditation — send love to yourself first' },
    angry:    { foods: ['Chamomile tea 🍵', 'Blueberries 🫐', 'Cucumber 🥒', 'Cold water 💧'], tips: ['Count to 10 before reacting', 'Take a brisk walk 🚶‍♀️', 'Write down your feelings 📝'], breathing: 'Extended exhale: inhale 4s, exhale 8s — repeat 10 times', meditation: 'Cooling breath (Sheetali pranayama) for 5 minutes' },
    tired:    { foods: ['Iron-rich foods 🥩', 'Dates 🌴', 'Eggs 🥚', 'Lentils 🫘', 'Vitamin C fruits 🍊'], tips: ['Take a 20-min power nap 😴', 'Hydrate well 💧', 'Reduce screen time 📵'], breathing: 'Energizing breath: quick inhales through nose, slow exhale', meditation: 'Yoga nidra (yogic sleep) for energy restoration' },
    stressed: { foods: ['Ashwagandha tea 🌿', 'Dark leafy greens 🥬', 'Pumpkin seeds 🎃', 'Oats 🌾'], tips: ['Prioritize your tasks 📋', 'Say no when needed 🙅‍♀️', 'Take 5-min breaks every hour ⏰'], breathing: '4-7-8 breathing technique — 4 cycles', meditation: 'Progressive muscle relaxation for 15 minutes' },
    grateful: { foods: ['Seasonal fruits 🍎', 'Herbal tea 🍵', 'Nuts & seeds 🌻', 'Yogurt 🥛'], tips: ['Write a gratitude journal 📓', 'Share kindness today 💝', 'Celebrate small wins 🎉'], breathing: 'Coherent breathing: 5s in, 5s out for 10 minutes', meditation: 'Gratitude visualization — imagine your blessings' }
  };

  const d = moodData[selectedMood];
  let html = `
    <div class="suggestion-section">
      <h4>🍽️ Foods to Improve Your Mood</h4>
      <ul class="suggestion-list">${d.foods.map(f => `<li>${f}</li>`).join('')}</ul>
    </div>
    <div class="suggestion-section">
      <h4>💆‍♀️ Relaxation Tips</h4>
      <ul class="suggestion-list">${d.tips.map(t => `<li>${t}</li>`).join('')}</ul>
    </div>
    <div class="suggestion-section">
      <h4>🌬️ Breathing Exercise</h4>
      <ul class="suggestion-list"><li>${d.breathing}</li></ul>
    </div>
    <div class="suggestion-section">
      <h4>🧘‍♀️ Meditation Suggestion</h4>
      <ul class="suggestion-list"><li>${d.meditation}</li></ul>
    </div>
  `;

  if (stressLevel === 'high') {
    html += `<div class="counselling-alert">⚠️ Your stress level appears high. We strongly recommend speaking with a mental health counsellor or therapist. You deserve support. 💜</div>`;
  } else if (stressLevel === 'moderate') {
    html += `<div class="counselling-alert" style="background:#fef3c7;border-color:#fcd34d;color:#92400e;">💛 Moderate stress detected. Consider talking to a trusted friend or a wellness coach.</div>`;
  }

  document.getElementById('mood-content').innerHTML = html;
  document.getElementById('mood-suggestions').classList.remove('hidden');
  document.getElementById('mood-suggestions').scrollIntoView({ behavior: 'smooth' });
}

// ===== SYMPTOMS CHECKER =====
const selectedSymptoms = new Set();

function toggleSymptom(btn) {
  const s = btn.dataset.s;
  if (selectedSymptoms.has(s)) {
    selectedSymptoms.delete(s);
    btn.classList.remove('active');
  } else {
    selectedSymptoms.add(s);
    btn.classList.add('active');
  }
}

const symptomDB = {
  heavy_flow: {
    title: '🩸 Heavy Period Flow',
    remedies: ['Use a heating pad on lower abdomen', 'Stay hydrated — drink 8+ glasses of water', 'Iron-rich foods: spinach, lentils, red meat', 'Avoid caffeine and alcohol during period'],
    otc: ['Ibuprofen (Brufen) for pain and flow reduction', 'Iron supplements if feeling weak'],
    doctor: true
  },
  cramps: {
    title: '😣 Menstrual Cramps',
    remedies: ['Apply warm compress to lower abdomen', 'Gentle yoga poses: child\'s pose, cat-cow', 'Ginger tea with honey', 'Light walking helps reduce cramps'],
    otc: ['Mefenamic acid (Meftal-Spas) — OTC pain relief', 'Ibuprofen 400mg with food'],
    doctor: false
  },
  headache: {
    title: '🤕 Headache',
    remedies: ['Rest in a dark, quiet room', 'Cold or warm compress on forehead', 'Stay hydrated — dehydration causes headaches', 'Peppermint oil on temples'],
    otc: ['Paracetamol 500mg', 'Aspirin (avoid if under 16)'],
    doctor: false
  },
  fatigue: {
    title: '😴 Fatigue',
    remedies: ['Ensure 7–9 hours of sleep', 'Eat iron and B12 rich foods', 'Short 20-min power naps', 'Reduce sugar intake — causes energy crashes'],
    otc: ['Iron + Folic acid supplements', 'Vitamin B12 supplements'],
    doctor: false
  },
  stress: {
    title: '😤 Stress',
    remedies: ['Practice deep breathing for 5 minutes', 'Limit news and social media', 'Exercise for 30 minutes daily', 'Talk to a trusted person'],
    otc: ['Ashwagandha supplements (adaptogen)', 'Magnesium glycinate for relaxation'],
    doctor: false
  },
  pcos: {
    title: '🔴 PCOS Symptoms',
    remedies: ['Low-glycemic diet: avoid refined sugar', 'Regular exercise — even 30 min walks help', 'Spearmint tea may reduce androgens', 'Manage stress — cortisol worsens PCOS'],
    otc: ['Inositol supplements (Myo-inositol)', 'Vitamin D3 + Omega-3'],
    doctor: true
  },
  thyroid: {
    title: '🦋 Thyroid Symptoms',
    remedies: ['Eat iodine-rich foods: seaweed, fish, dairy', 'Avoid raw cruciferous vegetables in excess', 'Selenium-rich foods: Brazil nuts, eggs', 'Regular sleep schedule is crucial'],
    otc: ['Selenium supplements', 'Vitamin D3'],
    doctor: true
  },
  bloating: {
    title: '🫃 Bloating',
    remedies: ['Avoid carbonated drinks', 'Eat slowly and chew thoroughly', 'Fennel seeds tea after meals', 'Avoid salt-heavy foods'],
    otc: ['Simethicone (Gas-O-Fast)', 'Probiotics for gut health'],
    doctor: false
  },
  nausea: {
    title: '🤢 Nausea',
    remedies: ['Ginger tea or ginger candy', 'Eat small, frequent meals', 'Avoid strong smells', 'Stay hydrated with sips of water'],
    otc: ['Domperidone (Domstal) — OTC antiemetic', 'ORS if vomiting occurs'],
    doctor: false
  },
  back_pain: {
    title: '🔙 Back Pain',
    remedies: ['Warm compress on affected area', 'Gentle stretching and yoga', 'Avoid sitting for long periods', 'Maintain good posture'],
    otc: ['Diclofenac gel (topical)', 'Ibuprofen 400mg with food'],
    doctor: false
  },
  insomnia: {
    title: '🌙 Insomnia',
    remedies: ['Maintain consistent sleep schedule', 'Avoid screens 1 hour before bed', 'Chamomile or lavender tea at night', 'Keep bedroom cool and dark'],
    otc: ['Melatonin 0.5–3mg (low dose)', 'Magnesium glycinate before bed'],
    doctor: false
  },
  mood_swings: {
    title: '🎭 Mood Swings',
    remedies: ['Track triggers in a journal', 'Regular exercise stabilizes hormones', 'Omega-3 rich diet', 'Limit caffeine and alcohol'],
    otc: ['Evening primrose oil supplements', 'Vitamin B6 supplements'],
    doctor: false
  }
};

function checkSymptoms() {
  const custom = document.getElementById('custom-symptom').value.trim();
  if (selectedSymptoms.size === 0 && !custom) {
    alert('Please select at least one symptom.');
    return;
  }

  let html = '';
  let needsDoctor = false;

  selectedSymptoms.forEach(s => {
    const data = symptomDB[s];
    if (!data) return;
    if (data.doctor) needsDoctor = true;
    html += `
      <div class="symptom-block">
        <h4>${data.title}</h4>
        <p><strong>Home Remedies:</strong></p>
        <ul>${data.remedies.map(r => `<li>${r}</li>`).join('')}</ul>
        <p style="margin-top:0.5rem"><strong>OTC Suggestions:</strong></p>
        <ul>${data.otc.map(o => `<li>${o}</li>`).join('')}</ul>
      </div>
    `;
  });

  if (custom) {
    html += `<div class="symptom-block"><h4>📝 Custom: ${custom}</h4><ul><li>Please consult a healthcare professional for accurate diagnosis.</li><li>Keep track of when symptoms occur and their severity.</li></ul></div>`;
    needsDoctor = true;
  }

  if (needsDoctor) {
    html += `<div class="doctor-alert">⚕️ Based on your symptoms, we recommend consulting a doctor or gynecologist for proper diagnosis and treatment.</div>`;
  }

  html += `<div class="doctor-alert" style="background:#f0fdf4;border-color:#86efac;color:#166534;margin-top:0.75rem">⚠️ Disclaimer: This is general information only and not a medical diagnosis. Always consult a qualified healthcare provider.</div>`;

  document.getElementById('symptom-content').innerHTML = html;
  document.getElementById('symptom-results').classList.remove('hidden');
  document.getElementById('symptom-results').scrollIntoView({ behavior: 'smooth' });
}

// ===== DIET & ROUTINE =====

// Track selected preferences
const dietPrefs = { goal: null, food: null, meals: null };

function selectPref(btn) {
  const group = btn.dataset.group;
  const val   = btn.dataset.val;
  // deselect others in same group
  document.querySelectorAll(`.pref-btn[data-group="${group}"]`).forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  dietPrefs[group] = val;
}

function resetDietPref() {
  dietPrefs.goal = null; dietPrefs.food = null; dietPrefs.meals = null;
  document.querySelectorAll('.pref-btn').forEach(b => b.classList.remove('selected'));
  document.getElementById('diet-pref-form').classList.remove('hidden');
  document.getElementById('diet-content').classList.add('hidden');
}

function generateDietPlan() {
  if (!dietPrefs.goal) { alert('Please select your goal.'); return; }
  if (!dietPrefs.food) { alert('Please select your food preference.'); return; }
  if (!dietPrefs.meals) { alert('Please select meals per day.'); return; }

  const profileData = localStorage.getItem('sheHealth_profile');
  const p = profileData ? JSON.parse(profileData) : {};
  const lifestyle = p.lifestyle || 'moderate';
  const pregnancy = p.pregnancy || 'no';
  const health    = (p.health || '').toLowerCase();
  const stress    = parseInt(p.stress) || 5;
  const age       = parseInt(p.age) || 25;

  if (!profileData) {
    document.getElementById('diet-no-profile').classList.remove('hidden');
  }

  const { goal, food, meals } = dietPrefs;

  // ---- GOAL-BASED DIET ----
  const goalDiets = {
    lose_weight: {
      icon: '⚖️', title: 'Weight Loss Diet Plan',
      items: [
        'Calorie deficit of 300–500 kcal/day',
        'High protein: eggs, chicken, lentils, tofu, paneer',
        'Fill half your plate with non-starchy vegetables',
        'Avoid refined carbs: white rice, maida, sugar',
        'Eat slowly — it takes 20 min to feel full',
        'No eating after 8 PM',
        'Green tea or black coffee (no sugar) boosts metabolism'
      ]
    },
    gain_weight: {
      icon: '�', title: 'Healthy Weight Gain Plan',
      items: [
        'Calorie surplus of 300–500 kcal/day',
        'Eat every 3 hours — never skip meals',
        'Calorie-dense foods: nuts, avocado, banana, sweet potato',
        'Protein at every meal: 1.5–2g per kg body weight',
        'Whole milk, peanut butter, cheese, ghee in moderation',
        'Strength training 3–4x/week to build muscle, not fat',
        'Smoothies with oats, banana, milk, peanut butter'
      ]
    },
    maintain: {
      icon: '🎯', title: 'Weight Maintenance Plan',
      items: [
        'Eat at maintenance calories (TDEE)',
        'Balanced macros: 40% carbs, 30% protein, 30% fat',
        'Eat 3 balanced meals + 1–2 healthy snacks',
        'Whole grains, lean protein, healthy fats daily',
        'Mindful eating — no distractions while eating',
        'Weekly weigh-in to stay on track',
        'Treat meals allowed 1–2x/week'
      ]
    },
    muscle: {
      icon: '🏋️', title: 'Muscle Building Plan',
      items: [
        'High protein: 1.8–2.2g per kg body weight daily',
        'Pre-workout: banana + peanut butter 30 min before',
        'Post-workout: protein shake or eggs within 30 min',
        'Complex carbs: oats, brown rice, sweet potato',
        'Creatine monohydrate (3–5g/day) — safe & effective',
        'Sleep 8 hours — muscles grow during rest',
        'Progressive overload in workouts every week'
      ]
    },
    energy: {
      icon: '⚡', title: 'Energy Boost Plan',
      items: [
        'Iron-rich foods: spinach, lentils, dates, red meat',
        'B12 sources: eggs, dairy, fortified cereals',
        'Complex carbs for sustained energy: oats, quinoa',
        'Avoid sugar spikes — choose low-GI foods',
        'Ashwagandha supplement for adrenal support',
        'Hydrate well — even mild dehydration causes fatigue',
        'Short 10-min walk after lunch boosts afternoon energy'
      ]
    },
    hormonal: {
      icon: '🌸', title: 'Hormonal Balance Plan',
      items: [
        'Omega-3 rich foods: flaxseed, walnuts, fatty fish',
        'Cruciferous vegetables: broccoli, cauliflower, kale',
        'Reduce sugar and refined carbs — spikes insulin',
        'Spearmint tea 2x/day may reduce androgens (PCOS)',
        'Magnesium-rich foods: dark chocolate, pumpkin seeds',
        'Avoid plastics for food storage — xenoestrogens',
        'Consistent sleep schedule regulates cortisol & estrogen'
      ]
    }
  };

  // ---- FOOD PREFERENCE DIET ----
  const foodDiets = {
    vegan: {
      icon: '🌿', title: 'Vegan Meal Ideas',
      items: [
        'Breakfast: Oats with almond milk, chia seeds, berries',
        'Lunch: Lentil dal, brown rice, roasted vegetables',
        'Snack: Hummus with carrot sticks or apple + peanut butter',
        'Dinner: Tofu stir-fry with quinoa and greens',
        'Supplement: B12, Vitamin D3, Omega-3 (algae-based)',
        'Protein sources: lentils, chickpeas, tofu, tempeh, edamame',
        'Calcium: fortified plant milk, sesame seeds, kale'
      ]
    },
    vegetarian: {
      icon: '🥦', title: 'Vegetarian Meal Ideas',
      items: [
        'Breakfast: Poha / upma / idli with sambar',
        'Lunch: Paneer sabzi, dal, roti, salad',
        'Snack: Sprouts chaat or yogurt with fruits',
        'Dinner: Vegetable khichdi or pasta with veggies',
        'Protein: paneer, dal, rajma, chole, milk, curd',
        'Include ghee in moderation for fat-soluble vitamins',
        'Supplement: B12 and Vitamin D3 recommended'
      ]
    },
    eggetarian: {
      icon: '🥚', title: 'Eggetarian Meal Ideas',
      items: [
        'Breakfast: 2–3 eggs (boiled/scrambled) + whole grain toast',
        'Lunch: Egg curry / omelette with dal and rice',
        'Snack: Boiled egg + fruit or egg salad',
        'Dinner: Egg bhurji with roti and vegetables',
        'Eggs provide complete protein — all 9 essential amino acids',
        'Egg whites for low-fat protein; yolk for vitamins A, D, B12',
        'Up to 2 whole eggs/day is safe for most women'
      ]
    },
    non_veg: {
      icon: '🍗', title: 'Non-Vegetarian Meal Ideas',
      items: [
        'Breakfast: Eggs + whole grain toast or chicken sandwich',
        'Lunch: Grilled chicken / fish curry with brown rice',
        'Snack: Boiled eggs or tuna salad',
        'Dinner: Baked salmon / chicken with roasted vegetables',
        'Choose lean meats: chicken breast, turkey, fish',
        'Fatty fish 2x/week: salmon, mackerel for Omega-3',
        'Limit red meat to 1–2x/week; avoid processed meats'
      ]
    },
    keto: {
      icon: '🥑', title: 'Keto Diet Plan',
      items: [
        'Macros: 70% fat, 25% protein, 5% carbs (<50g carbs/day)',
        'Breakfast: Eggs with avocado and cheese',
        'Lunch: Grilled chicken salad with olive oil dressing',
        'Snack: Nuts, cheese, or boiled eggs',
        'Dinner: Salmon with buttered broccoli',
        'Avoid: bread, rice, pasta, sugar, fruits (except berries)',
        'Electrolytes important: sodium, potassium, magnesium'
      ]
    },
    gluten_free: {
      icon: '🌾', title: 'Gluten-Free Meal Plan',
      items: [
        'Safe grains: rice, quinoa, millet, buckwheat, corn',
        'Breakfast: Rice poha / quinoa porridge / gluten-free oats',
        'Lunch: Rice with dal and vegetables',
        'Snack: Fruits, nuts, rice cakes with peanut butter',
        'Dinner: Grilled protein with roasted vegetables and rice',
        'Read labels — gluten hides in sauces, soups, processed foods',
        'Naturally gluten-free: all fruits, vegetables, meat, eggs, dairy'
      ]
    }
  };

  // ---- MEAL FREQUENCY ----
  const mealPlans = {
    '2': {
      icon: '🍽️', title: '2-Meal Plan (OMAD-style)',
      items: [
        'Meal 1 (12 PM): Large, nutrient-dense meal — protein + carbs + veggies',
        'Meal 2 (7 PM): Balanced dinner — protein + healthy fats + veggies',
        'Stay hydrated between meals: water, herbal tea, black coffee',
        'Not recommended during pregnancy or for very active women',
        'Break fast gently — avoid heavy food immediately'
      ]
    },
    '3': {
      icon: '🍽️', title: '3-Meal Plan (Classic)',
      items: [
        'Breakfast (7–9 AM): Protein + complex carbs + fruit',
        'Lunch (12–2 PM): Largest meal — protein + carbs + veggies',
        'Dinner (7–8 PM): Light meal — protein + vegetables',
        'No snacking needed if meals are balanced',
        'Eat at consistent times daily for hormonal rhythm'
      ]
    },
    '5': {
      icon: '🍽️', title: '5 Small Meals Plan',
      items: [
        'Meal 1 (7 AM): Oats / eggs / smoothie',
        'Meal 2 (10 AM): Fruit + nuts or yogurt',
        'Meal 3 (1 PM): Balanced lunch — protein + carbs',
        'Meal 4 (4 PM): Protein snack — boiled egg / sprouts / paneer',
        'Meal 5 (7 PM): Light dinner — soup + salad + protein',
        'Keeps metabolism active and prevents overeating',
        'Ideal for weight loss and blood sugar control'
      ]
    },
    'if': {
      icon: '⏱️', title: 'Intermittent Fasting Plan',
      items: [
        '16:8 method: Fast 16 hours, eat within 8-hour window',
        'Eating window example: 12 PM – 8 PM',
        'Break fast with protein + healthy fats (not sugar)',
        'During fasting: water, black coffee, plain herbal tea only',
        'Not recommended during pregnancy or if underweight',
        'Benefits: insulin sensitivity, fat burning, mental clarity',
        'Start with 12:12 and gradually extend fasting window'
      ]
    }
  };

  // ---- HYDRATION (lifestyle-based) ----
  const water = lifestyle === 'active' ? '3–3.5 litres' : lifestyle === 'moderate' ? '2.5–3 litres' : '2–2.5 litres';
  const hydration = {
    icon: '💧', title: 'Hydration Plan',
    items: [
      `Drink ${water} of water daily`,
      'Start morning with 1 glass warm water + lemon',
      'Drink 1 glass before each meal (aids digestion)',
      'Coconut water post-workout for electrolytes',
      'Herbal teas count — chamomile, ginger, spearmint',
      'Reduce sugary drinks, sodas, packaged juices',
      'Urine should be pale yellow — dark = dehydrated'
    ]
  };

  // ---- EXERCISE ----
  let exItems = [];
  if (pregnancy === 'yes') {
    exItems = ['Prenatal yoga 🧘‍♀️ 3x/week', 'Gentle walking 20–30 min daily', 'Pelvic floor exercises (Kegels)', 'Swimming — low impact, great for pregnancy', 'Avoid lying flat on back after 1st trimester'];
  } else if (goal === 'lose_weight') {
    exItems = ['Cardio 5x/week: brisk walk, cycling, Zumba', 'HIIT 2x/week for fat burning', 'Strength training 3x/week to preserve muscle', 'Daily step goal: 8,000–10,000 steps', 'Active rest: yoga or stretching on off days'];
  } else if (goal === 'gain_weight' || goal === 'muscle') {
    exItems = ['Strength training 4–5x/week (progressive overload)', 'Compound lifts: squats, deadlifts, bench press', 'Limit cardio to 2x/week (20 min)', 'Rest 48 hours between same muscle groups', 'Track weights — increase by 2.5–5% weekly'];
  } else {
    exItems = ['30-min moderate exercise 5x/week', 'Mix cardio + strength for best results', 'Yoga or Pilates 2x/week for flexibility', 'Daily 7,000+ steps', 'Rest day is essential — don\'t skip it'];
  }
  const exercise = { icon: '🏃‍♀️', title: 'Exercise Plan', items: exItems };

  // ---- SLEEP ----
  let sleepItems = ['Aim for 7–9 hours of quality sleep', 'Consistent sleep & wake time daily', 'Avoid screens 1 hour before bed 📵', 'Keep bedroom cool (18–22°C) and dark', 'No caffeine after 3 PM'];
  if (stress >= 7) sleepItems.push('Progressive muscle relaxation before bed', 'Journaling 5 min before sleep reduces anxiety');
  const sleep = { icon: '😴', title: 'Sleep Plan', items: sleepItems };

  // ---- SPECIAL CONDITIONS ----
  const extras = [];
  if (health.includes('pcos')) extras.push({ icon: '🔴', title: 'PCOS-Specific Tips', items: ['Low-GI diet: avoid white rice, sugar, maida', 'Spearmint tea 2x/day reduces androgens', 'Inositol supplement (Myo-inositol 2g/day)', 'Anti-inflammatory foods: turmeric, ginger, berries', 'Manage stress — cortisol worsens PCOS'] });
  if (health.includes('thyroid')) extras.push({ icon: '🦋', title: 'Thyroid-Specific Tips', items: ['Iodine-rich foods: fish, dairy, iodized salt', 'Selenium: Brazil nuts, eggs, sunflower seeds', 'Avoid raw cruciferous vegetables in excess', 'Take thyroid meds on empty stomach', 'Consistent sleep schedule regulates thyroid hormones'] });
  if (pregnancy === 'yes') extras.push({ icon: '🤰', title: 'Pregnancy Nutrition', items: ['Folic acid 400–800mcg daily (prevents neural tube defects)', 'Iron 27mg/day — spinach, lentils, red meat', 'Calcium 1000mg/day — dairy, fortified foods', 'Avoid: raw fish, unpasteurized dairy, excess vitamin A', 'Small frequent meals to manage nausea'] });
  if (age > 40) extras.push({ icon: '🌟', title: 'Women 40+ Tips', items: ['Calcium 1200mg + Vitamin D3 for bone health', 'Increase protein to preserve muscle mass', 'Phytoestrogens: soy, flaxseed for hormonal support', 'Antioxidant-rich foods for cellular health', 'Regular bone density check recommended'] });

  const allCards = [goalDiets[goal], foodDiets[food], mealPlans[meals], hydration, exercise, sleep, ...extras];

  // Summary tags
  const goalLabels = { lose_weight:'⚖️ Lose Weight', gain_weight:'💪 Gain Weight', maintain:'🎯 Maintain', muscle:'🏋️ Build Muscle', energy:'⚡ Boost Energy', hormonal:'🌸 Hormonal Balance' };
  const foodLabels = { vegan:'🌿 Vegan', vegetarian:'🥦 Vegetarian', eggetarian:'🥚 Eggetarian', non_veg:'🍗 Non-Veg', keto:'🥑 Keto', gluten_free:'🌾 Gluten-Free' };
  const mealLabels = { '2':'2 Meals', '3':'3 Meals', '5':'5 Small Meals', 'if':'⏱️ Intermittent Fasting' };

  document.getElementById('diet-pref-summary').innerHTML = `
    <span class="diet-pref-tag tag-goal">${goalLabels[goal]}</span>
    <span class="diet-pref-tag tag-food">${foodLabels[food]}</span>
    <span class="diet-pref-tag tag-meals">${mealLabels[meals]}</span>
  `;

  document.getElementById('diet-cards').innerHTML = allCards.map(c => `
    <div class="diet-card">
      <h3>${c.icon} ${c.title}</h3>
      <ul>${c.items.map(i => `<li>${i}</li>`).join('')}</ul>
    </div>
  `).join('');

  document.getElementById('diet-pref-form').classList.add('hidden');
  document.getElementById('diet-content').classList.remove('hidden');
  document.getElementById('diet-content').scrollIntoView({ behavior: 'smooth' });
}

// Keep loadDiet for backward compat (called on page show)
function loadDiet() {
  // Just show the preference form — don't auto-generate
  document.getElementById('diet-pref-form').classList.remove('hidden');
  document.getElementById('diet-content').classList.add('hidden');
  document.getElementById('diet-no-profile').classList.add('hidden');
}

// ===== SHOP MODULE =====
const products = [
  { id: 1,  name: 'Organic Cotton Pads',    price: 120, category: 'hygiene',   badge:'New', desc: 'Soft, rash-free, chemical-free protection',    img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&q=70' },
  { id: 2,  name: 'Menstrual Cup',           price: 350, category: 'hygiene',   badge:'Eco', desc: 'Eco-friendly, 12-hr leak-proof comfort',        img: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&q=70' },
  { id: 3,  name: 'Intimate Wash',           price: 180, category: 'hygiene',   badge:'',    desc: 'pH-balanced, gentle daily feminine wash',       img: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&q=70' },
  { id: 4,  name: 'Period Panties',          price: 499, category: 'hygiene',   badge:'Hot', desc: 'Leak-proof, washable, ultra-comfortable',       img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&q=70' },
  { id: 5,  name: 'Prenatal Vitamins',       price: 450, category: 'maternity', badge:'',    desc: 'Folic acid, iron & DHA for mother & baby',      img: 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=300&q=70' },
  { id: 6,  name: 'Maternity Belt',          price: 699, category: 'maternity', badge:'',    desc: 'Belly support, reduces back pain in pregnancy',  img: 'https://images.unsplash.com/photo-1493894473891-10fc1e5dbd22?w=300&q=70' },
  { id: 7,  name: 'Nursing Bra',             price: 599, category: 'maternity', badge:'',    desc: 'Easy-clip, breathable, all-day comfort',         img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&q=70' },
  { id: 8,  name: 'Stretch Mark Cream',      price: 380, category: 'maternity', badge:'',    desc: 'Shea butter & vitamin E for skin elasticity',    img: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&q=70' },
  { id: 9,  name: 'Iron + Folic Acid',       price: 220, category: 'nutrition', badge:'',    desc: 'Combats anaemia, supports energy & immunity',    img: 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=300&q=70' },
  { id: 10, name: 'Omega-3 Capsules',        price: 380, category: 'nutrition', badge:'',    desc: 'Heart, brain & hormonal balance support',        img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&q=70' },
  { id: 11, name: 'Vitamin D3 + K2',         price: 290, category: 'nutrition', badge:'',    desc: 'Bone strength & immune system booster',          img: 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=300&q=70' },
  { id: 12, name: "Women's Protein Powder",  price: 899, category: 'nutrition', badge:'Top', desc: 'Collagen + whey blend for lean muscle & glow',   img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&q=70' },
  { id: 13, name: 'Baby Diapers (Pack)',      price: 550, category: 'baby',      badge:'',    desc: 'Ultra-soft, 12-hr dry protection for newborns',  img: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=300&q=70' },
  { id: 14, name: 'Baby Wipes',              price: 150, category: 'baby',      badge:'',    desc: 'Fragrance-free, 99% water, gentle on skin',      img: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=300&q=70' },
  { id: 15, name: 'Baby Lotion',             price: 180, category: 'baby',      badge:'',    desc: 'Hypoallergenic, moisturising, tear-free',        img: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&q=70' },
  { id: 16, name: 'Baby Shampoo',            price: 160, category: 'baby',      badge:'',    desc: 'No-tears formula, natural ingredients',          img: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&q=70' },
  { id: 17, name: 'Kids Multivitamin',       price: 320, category: 'child',     badge:'',    desc: 'Gummy vitamins A, C, D & zinc for kids',        img: 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=300&q=70' },
  { id: 18, name: 'Digital Thermometer',     price: 250, category: 'child',     badge:'',    desc: 'Fast 10-sec reading, fever alert beep',          img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300&q=70' },
  { id: 19, name: 'Kids Sunscreen SPF50',    price: 280, category: 'child',     badge:'',    desc: 'Water-resistant, mineral, safe for kids',        img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&q=70' },
  { id: 20, name: 'First Aid Kit (Kids)',    price: 450, category: 'child',     badge:'Must', desc: 'Bandages, antiseptic, thermometer & more',      img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300&q=70' }
];

let cart = JSON.parse(localStorage.getItem('sheHealth_cart') || '[]');

function renderProducts(category) {
  const filtered = category === 'all' ? products : products.filter(p => p.category === category);
  document.getElementById('productsGrid').innerHTML = filtered.map(p => `
    <div class="product-card" data-category="${p.category}">
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.display='none'"/>
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      </div>
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-price">₹${p.price}</div>
        <button class="add-cart-btn" onclick="addToCart(${p.id})">🛒 Add to Cart</button>
      </div>
    </div>
  `).join('');
  renderCart();
}

function filterProducts(category, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(category);
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  localStorage.setItem('sheHealth_cart', JSON.stringify(cart));
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  localStorage.setItem('sheHealth_cart', JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const countEl = document.getElementById('cart-count');
  const itemsEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const totalAmtEl = document.getElementById('total-amount');

  const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
  countEl.textContent = totalItems;

  if (!cart.length) {
    itemsEl.innerHTML = '<p class="muted">Your cart is empty.</p>';
    totalEl.classList.add('hidden');
    return;
  }

  itemsEl.innerHTML = cart.map(c => `
    <div class="cart-item">
      <span>${c.emoji} ${c.name} × ${c.qty}</span>
      <span>₹${c.price * c.qty} <button class="remove-btn" onclick="removeFromCart(${c.id})">✕</button></span>
    </div>
  `).join('');

  const total = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  totalAmtEl.textContent = total;
  totalEl.classList.remove('hidden');
}

function checkout() {
  if (!cart.length) return;
  alert('🎉 Order placed successfully! Thank you for shopping with She Health System. 💜');
  cart = [];
  localStorage.setItem('sheHealth_cart', JSON.stringify(cart));
  renderCart();
}

// ===== CHILD CARE MODULE =====
const childCareDB = {
  fever: {
    title: '🌡️ Fever in Children',
    firstAid: [
      'Keep the child comfortable and lightly dressed',
      'Give plenty of fluids — water, ORS, coconut water',
      'Use a damp cloth on forehead, armpits, and neck',
      'Ensure good ventilation in the room',
      'Monitor temperature every 2–4 hours'
    ],
    otc: ['Paracetamol syrup (Calpol/Crocin) — dose by weight', 'Ibuprofen syrup for children above 6 months'],
    precautions: ['Do NOT give aspirin to children under 16', 'Do NOT over-bundle the child', 'Avoid cold baths — use lukewarm water only'],
    doctor: 'Consult a doctor if fever is above 39°C (102.2°F), lasts more than 2 days, or child is under 3 months old.'
  },
  cough: {
    title: '😮‍💨 Cough in Children',
    firstAid: [
      'Keep the child upright, especially during sleep',
      'Honey + warm water for children above 1 year',
      'Steam inhalation (supervised) for congestion',
      'Keep the child hydrated',
      'Humidifier in the room helps'
    ],
    otc: ['Saline nasal drops for congestion', 'Honey-based cough syrup (above 1 year)'],
    precautions: ['Never give honey to infants under 1 year', 'Avoid OTC cough suppressants for children under 6', 'Keep away from smoke and dust'],
    doctor: 'See a doctor if cough persists more than 2 weeks, child has difficulty breathing, or cough is accompanied by high fever.'
  },
  cold: {
    title: '🤧 Cold in Children',
    firstAid: [
      'Saline nasal drops to clear congestion',
      'Warm fluids: soups, warm water, herbal tea',
      'Elevate head slightly during sleep',
      'Ensure adequate rest',
      'Warm compress on nose and forehead'
    ],
    otc: ['Saline nasal spray', 'Paracetamol if fever present'],
    precautions: ['Avoid antihistamines in children under 2 without doctor advice', 'Keep child away from other children to prevent spread', 'Wash hands frequently'],
    doctor: 'Consult a doctor if cold lasts more than 10 days, child has ear pain, or breathing is labored.'
  },
  injury: {
    title: '🩹 Minor Injury / Wound',
    firstAid: [
      'Rinse wound with clean running water for 5 minutes',
      'Apply gentle pressure with clean cloth to stop bleeding',
      'Apply antiseptic cream (Betadine/Savlon)',
      'Cover with sterile bandage',
      'Keep the wound clean and dry'
    ],
    otc: ['Betadine antiseptic solution', 'Antibiotic cream (Neosporin)', 'Sterile bandages and gauze'],
    precautions: ['Do NOT remove embedded objects — go to ER', 'Do NOT blow on wounds', 'Change dressing daily', 'Watch for signs of infection: redness, swelling, pus'],
    doctor: 'Go to emergency if wound is deep, won\'t stop bleeding after 10 min, or child has not had tetanus vaccine.'
  },
  vomiting: {
    title: '🤮 Vomiting in Children',
    firstAid: [
      'Keep child upright or on their side to prevent choking',
      'Give small sips of ORS every 5–10 minutes',
      'Avoid solid food for 1–2 hours after vomiting',
      'Gradually reintroduce bland foods: rice, banana, toast',
      'Keep the child calm and comfortable'
    ],
    otc: ['ORS (Electral/Pedialyte) to prevent dehydration', 'Domperidone syrup (doctor-recommended dose)'],
    precautions: ['Do NOT give anti-vomiting medicine without doctor advice for infants', 'Avoid dairy, fatty, or spicy foods', 'Watch for signs of dehydration'],
    doctor: 'Seek immediate care if vomiting is projectile, contains blood, lasts more than 24 hours, or child shows signs of dehydration.'
  },
  dehydration: {
    title: '💧 Dehydration in Children',
    firstAid: [
      'Give ORS (Oral Rehydration Solution) immediately',
      'Small sips every 5 minutes — do not force large amounts',
      'Coconut water is a natural electrolyte source',
      'Breastfeed more frequently for infants',
      'Monitor urine output — should urinate every 6–8 hours'
    ],
    otc: ['ORS sachets (Electral, Pedialyte)', 'Zinc supplements (reduces diarrhea duration)'],
    precautions: ['Avoid sugary drinks and juices — worsen dehydration', 'Do NOT give plain water alone to infants under 6 months', 'Watch for sunken eyes, dry mouth, no tears when crying'],
    doctor: 'Go to emergency immediately if child has no urine for 8+ hours, is very lethargic, has sunken eyes/fontanelle, or cannot keep fluids down.'
  }
};

function showChildCare(condition) {
  const data = childCareDB[condition];
  if (!data) return;

  document.getElementById('childcare-content').innerHTML = `
    <div class="childcare-block">
      <h3>${data.title}</h3>
      <h4>🩹 First Aid Steps</h4>
      <ul>${data.firstAid.map(s => `<li>${s}</li>`).join('')}</ul>
      <h4>💊 OTC Suggestions</h4>
      <ul>${data.otc.map(s => `<li>${s}</li>`).join('')}</ul>
      <h4>⚠️ Safety Precautions</h4>
      <ul>${data.precautions.map(s => `<li>${s}</li>`).join('')}</ul>
      <div class="doctor-alert" style="margin-top:1rem">⚕️ ${data.doctor}</div>
      <div class="doctor-alert" style="background:#f0fdf4;border-color:#86efac;color:#166534;margin-top:0.5rem">
        ⚠️ This is general first-aid guidance only. Always consult a qualified pediatrician for proper diagnosis and treatment.
      </div>
    </div>
  `;

  document.getElementById('childcare-result').classList.remove('hidden');
  document.getElementById('childcare-result').scrollIntoView({ behavior: 'smooth' });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  showPage('home');
});
