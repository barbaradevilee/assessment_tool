/* AI-Robuust Toetsen — Interactive App */
(function () {
  'use strict';

  /* ─── DARK MODE TOGGLE ─── */
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  let currentTheme = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', currentTheme);
  updateToggleIcon();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', currentTheme);
      updateToggleIcon();
    });
  }

  function updateToggleIcon() {
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-label', `Schakel naar ${currentTheme === 'dark' ? 'lichte' : 'donkere'} modus`);
    themeToggle.innerHTML = currentTheme === 'dark'
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  /* ─── NAV TABS ─── */
  const navTabs = document.querySelectorAll('.nav-tab');
  const sections = document.querySelectorAll('.content-section');

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.section;
      navTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      sections.forEach(s => s.classList.remove('active'));
      const targetSection = document.getElementById(`section-${target}`);
      if (targetSection) {
        targetSection.classList.add('active');
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  window.scrollToSection = function(sectionId) {
    const tab = document.querySelector(`[data-section="${sectionId}"]`);
    if (tab) tab.click();
  };

  /* ─── CHECKLIST LOGIC ─── */
  const checkboxes = document.querySelectorAll('.check-item input[type="checkbox"]');
  const totalItems = checkboxes.length; // 28
  const progressFill = document.getElementById('progress-fill');
  const checklistCount = document.getElementById('checklist-count');
  const checklistScore = document.getElementById('checklist-score');
  const resultPanel = document.getElementById('result-panel');
  const resultIcon = document.getElementById('result-icon');
  const resultTitle = document.getElementById('result-title');
  const resultText = document.getElementById('result-text');

  // Dimension score counters
  const dimensionTotals = { 1: 7, 2: 7, 3: 7, 4: 7 };
  const dimensionCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };

  function updateChecklist() {
    let total = 0;
    dimensionCounts[1] = 0;
    dimensionCounts[2] = 0;
    dimensionCounts[3] = 0;
    dimensionCounts[4] = 0;

    checkboxes.forEach(cb => {
      if (cb.checked) {
        total++;
        const dim = parseInt(cb.dataset.dim);
        if (dim) dimensionCounts[dim]++;
      }
    });

    const pct = Math.round((total / totalItems) * 100);
    progressFill.style.width = pct + '%';
    checklistCount.textContent = `${total} van ${totalItems} criteria afgevinkt`;
    checklistScore.textContent = pct + '%';

    // Update dimension scores
    for (let d = 1; d <= 4; d++) {
      const scoreEl = document.getElementById(`d${d}-score`);
      if (scoreEl) scoreEl.textContent = `${dimensionCounts[d]}/${dimensionTotals[d]}`;
    }

    // Result panel
    updateResultPanel(total, pct);
  }

  function updateResultPanel(total, pct) {
    resultPanel.classList.remove('level-low', 'level-medium', 'level-high');

    if (total === 0) {
      resultIcon.textContent = '📋';
      resultTitle.textContent = 'Vink criteria aan om je score te zien';
      resultText.textContent = 'Loop de vier dimensies door en vink aan welke criteria van toepassing zijn op jouw toets.';
      return;
    }

    if (pct < 40) {
      resultPanel.classList.add('level-low');
      resultIcon.textContent = '⚠️';
      resultTitle.textContent = `${pct}% — Aanzienlijk herontwerp nodig`;
      resultText.textContent = generateRecommendations(pct);
    } else if (pct < 70) {
      resultPanel.classList.add('level-medium');
      resultIcon.textContent = '🔧';
      resultTitle.textContent = `${pct}% — Toets kan worden versterkt`;
      resultText.textContent = generateRecommendations(pct);
    } else {
      resultPanel.classList.add('level-high');
      resultIcon.textContent = '✅';
      resultTitle.textContent = `${pct}% — Goed AI-robuust ontwerp`;
      resultText.textContent = generateRecommendations(pct);
    }
  }

  function generateRecommendations(pct) {
    const weakDims = [];
    for (let d = 1; d <= 4; d++) {
      const ratio = dimensionCounts[d] / dimensionTotals[d];
      if (ratio < 0.5) {
        const names = {
          1: 'Van kennis naar vaardigheid',
          2: 'Procesgerichte opdrachten',
          3: 'Mondelinge reflectiemomenten',
          4: 'Toetsontwerp & beleid'
        };
        weakDims.push(names[d]);
      }
    }

    if (pct < 40) {
      if (weakDims.length > 0) {
        return `Prioriteer verbeteringen in: ${weakDims.join(', ')}. Raadpleeg de Beslissingsboom voor concrete aanpakken en de Toetsvormen sectie voor voorbeelden.`;
      }
      return 'De toets scoort laag op meerdere dimensies. Gebruik de Beslissingsboom om het toetsontwerp stap voor stap te heroverwegen.';
    } else if (pct < 70) {
      if (weakDims.length > 0) {
        return `Versterk de volgende dimensies: ${weakDims.join(', ')}. Voeg minimaal één mondeling reflectiemoment toe en beschrijf het AI-gebruik expliciet in de studiehandleiding.`;
      }
      return 'De toets is al gedeeltelijk AI-robuust. Voeg een mondeling reflectiemoment toe en zorg voor transparante AI-afspraken in de studiehandleiding.';
    } else {
      return 'Uitstekend! De toets voldoet aan de meeste criteria voor AI-robuust toetsontwerp conform Npuls 2025 en HvA-richtlijnen. Bespreek het ontwerp met collega\'s voor een tweede blik.';
    }
  }

  checkboxes.forEach(cb => cb.addEventListener('change', updateChecklist));

  window.resetChecklist = function () {
    checkboxes.forEach(cb => { cb.checked = false; });
    updateChecklist();
    resultPanel.classList.remove('level-low', 'level-medium', 'level-high');
    resultIcon.textContent = '📋';
    resultTitle.textContent = 'Vink criteria aan om je score te zien';
    resultText.textContent = 'Loop de vier dimensies door en vink aan welke criteria van toepassing zijn op jouw toets.';
  };

  /* ─── BESLISSINGSBOOM ─── */
  const treeSteps = {};
  document.querySelectorAll('.tree-step').forEach(step => {
    treeSteps[step.id] = step;
  });

  function showTreeStep(id) {
    Object.values(treeSteps).forEach(s => s.classList.remove('active'));
    const target = treeSteps[`tree-step-${id}`];
    if (target) target.classList.add('active');
  }

  window.treeNavigate = function (from, to) {
    if (from === 1 || from === 'root') {
      showTreeStep(to);
    } else if (from === 'summatief') {
      showTreeStep(to);
    } else if (from === 'versterken') {
      showTreeStep(to);
    } else {
      showTreeStep(to);
    }
  };

  window.treeBack = function (targetId) {
    const id = targetId.replace('tree-step-', '');
    showTreeStep(id);
  };

  // Advice content definitions
  const adviceContent = {
    mondeling: `
      <h3 style="margin-bottom:1rem">💬 Mondeling examen / verdediging</h3>
      <p style="color:var(--color-text-muted);margin-bottom:1rem">Een mondeling examen of verdediging is de meest effectieve manier om AI-robuustheid te borgen, omdat studenten live moeten aantonen dat ze de stof begrijpen.</p>
      <h4 style="margin-bottom:0.5rem">Praktische aanpak</h4>
      <ul style="color:var(--color-text-muted);font-size:0.875rem;margin-bottom:1rem;padding-left:1.25rem">
        <li style="margin-bottom:0.5rem">Voeg 15–20 minuten mondeling toe na inlevering van het schriftelijke werk</li>
        <li style="margin-bottom:0.5rem">Bereid 6–8 open doorvraagvragen voor per opdracht</li>
        <li style="margin-bottom:0.5rem">Selecteer 2–3 vragen willekeurig per student (niet te voorspellen)</li>
        <li style="margin-bottom:0.5rem">Laat de student een specifieke passage of keuze in het eigen werk toelichten</li>
      </ul>
      <div style="padding:0.75rem 1rem;background:var(--color-primary-highlight);border-radius:0.5rem;font-size:0.8125rem;color:var(--color-primary)">
        <strong>HvA OER 2024/25:</strong> Docenten hebben de bevoegdheid 'aanvullend onderzoek' te doen. Dit kan worden ingebouwd als standaard toetsonderdeel — niet alleen bij verdenking.
      </div>
    `,
    casus: `
      <h3 style="margin-bottom:1rem">📊 Unieke casus met actuele data</h3>
      <p style="color:var(--color-text-muted);margin-bottom:1rem">Gebruik data of situaties die te recent zijn voor AI-trainingsdata (< 4 weken oud) of zo specifiek en lokaal dat AI ze niet kan kennen.</p>
      <h4 style="margin-bottom:0.5rem">Bronnen voor actuele data</h4>
      <ul style="color:var(--color-text-muted);font-size:0.875rem;margin-bottom:1rem;padding-left:1.25rem">
        <li style="margin-bottom:0.5rem">Geanonimiseerde bedrijfsdata van regionale partners of Living Lab</li>
        <li style="margin-bottom:0.5rem">Recente jurisprudentie of beleidsdocumenten (< 4 weken)</li>
        <li style="margin-bottom:0.5rem">Data van de eigen stageorganisatie (intern, niet openbaar)</li>
        <li style="margin-bottom:0.5rem">Lokale statistieken (CBS recent, gemeente open data)</li>
      </ul>
      <div style="padding:0.75rem 1rem;background:var(--color-accent-highlight);border-radius:0.5rem;font-size:0.8125rem;color:var(--color-accent)">
        <strong>Let op:</strong> Controleer zelf of de casus via een zoekopdracht vindbaar is. Als dat zo is, kan AI er ook bij.
      </div>
    `,
    portfolio: `
      <h3 style="margin-bottom:1rem">📁 Portfolio / Proceslogboek</h3>
      <p style="color:var(--color-text-muted);margin-bottom:1rem">Maak het leerproces zelf beoordelbaar in plaats van alleen het eindproduct.</p>
      <h4 style="margin-bottom:0.5rem">Verplichte elementen</h4>
      <ul style="color:var(--color-text-muted);font-size:0.875rem;margin-bottom:1rem;padding-left:1.25rem">
        <li style="margin-bottom:0.5rem">Minimaal 4 tussentijdse versies met datumstempel</li>
        <li style="margin-bottom:0.5rem">Reflectie op ontvangen feedback en hoe dit is verwerkt</li>
        <li style="margin-bottom:0.5rem">Verantwoording van AI-gebruik (welke tool, welk doel, welke prompts)</li>
        <li style="margin-bottom:0.5rem">Zelfbeoordeling op de rubric aan het eind</li>
      </ul>
      <div style="padding:0.75rem 1rem;background:var(--color-success-bg);border-radius:0.5rem;font-size:0.8125rem;color:var(--color-success)">
        Dit sluit aan bij programmatisch toetsen: meer datapunten, minder afhankelijkheid van één eindproduct.
      </div>
    `,
    veldwerk: `
      <h3 style="margin-bottom:1rem">🔬 Veldwerk / Primaire data</h3>
      <p style="color:var(--color-text-muted);margin-bottom:1rem">Verplicht eigen dataverzameling die AI simpelweg niet kan produceren.</p>
      <h4 style="margin-bottom:0.5rem">Voorbeelden</h4>
      <ul style="color:var(--color-text-muted);font-size:0.875rem;margin-bottom:1rem;padding-left:1.25rem">
        <li style="margin-bottom:0.5rem">Semigestructureerde interviews (minimaal 3) met transcriptie of audio</li>
        <li style="margin-bottom:0.5rem">Observaties met velddagboek (gedateerd, handgeschreven of met tijdstempel)</li>
        <li style="margin-bottom:0.5rem">Enquête met eigen vragenlijst én ruwe data als bijlage</li>
        <li style="margin-bottom:0.5rem">Experiment of meting met eigen dataset</li>
      </ul>
      <div style="padding:0.75rem 1rem;background:var(--color-primary-highlight);border-radius:0.5rem;font-size:0.8125rem;color:var(--color-primary)">
        Vereis de ruwe data als bijlage. Studenten kunnen AI-output niet aantonen als primair veldwerkmateriaal.
      </div>
    `,
    'reflectie-form': `
      <h3 style="margin-bottom:1rem">🌱 Formatief: Conceptueel begrip toetsen</h3>
      <p style="color:var(--color-text-muted);margin-bottom:1rem">Bij formatief toetsen van begrip mag AI bewust worden ingezet als leerpartner — de focus ligt op het monitoren van groei.</p>
      <h4 style="margin-bottom:0.5rem">Aanpak</h4>
      <ul style="color:var(--color-text-muted);font-size:0.875rem;margin-bottom:1rem;padding-left:1.25rem">
        <li style="margin-bottom:0.5rem">Muddiest point: student schrijft wekelijks 'wat begrijp ik nog niet?'</li>
        <li style="margin-bottom:0.5rem">Concept mapping: student maakt een schema van conceptverbindingen</li>
        <li style="margin-bottom:0.5rem">Student vraagt AI uit over een concept en beoordeelt of het antwoord klopt</li>
        <li style="margin-bottom:0.5rem">Vergelijk: pre-toets vs. post-toets begrip (portfolio-moment)</li>
      </ul>
    `,
    'schrijf-form': `
      <h3 style="margin-bottom:1rem">✍️ Formatief: Schrijf- en redeneervaardigheid</h3>
      <p style="color:var(--color-text-muted);margin-bottom:1rem">Volg de ontwikkeling van argumentatie en stijl via meerdere iteraties.</p>
      <h4 style="margin-bottom:0.5rem">Aanpak</h4>
      <ul style="color:var(--color-text-muted);font-size:0.875rem;margin-bottom:1rem;padding-left:1.25rem">
        <li style="margin-bottom:0.5rem">Drie-versie methode: concept → peer feedback → revisie → docent</li>
        <li style="margin-bottom:0.5rem">Peer review met specifieke rubric op argumentatieopbouw</li>
        <li style="margin-bottom:0.5rem">AI-geassisteerde schrijftraining: student vraagt AI om feedback en reageert kritisch</li>
        <li style="margin-bottom:0.5rem">Schrijflogboek: student legt elke sessie vast wat en waarom</li>
      </ul>
    `,
    'ai-form': `
      <h3 style="margin-bottom:1rem">🤖 Formatief: AI-geletterdheid ontwikkelen</h3>
      <p style="color:var(--color-text-muted);margin-bottom:1rem">AI-geletterdheid is zelf een leerdoel in het hoger onderwijs van de toekomst (Npuls AI-GO raamwerk 2025).</p>
      <h4 style="margin-bottom:0.5rem">Aanpak</h4>
      <ul style="color:var(--color-text-muted);font-size:0.875rem;margin-bottom:1rem;padding-left:1.25rem">
        <li style="margin-bottom:0.5rem">Promptdagboek: studenten documenteren prompts, reflecteren op kwaliteit van output</li>
        <li style="margin-bottom:0.5rem">AI-kritische analyse: student beoordeelt AI-output op fouten, bias en beperkingen</li>
        <li style="margin-bottom:0.5rem">Vergelijkende test: zelfde taak zonder vs. met AI — wat voegt AI toe?</li>
        <li style="margin-bottom:0.5rem">Ethisch dilemma rondetafel: wanneer is AI-gebruik passend in het beroep?</li>
      </ul>
      <div style="padding:0.75rem 1rem;background:var(--color-primary-highlight);border-radius:0.5rem;font-size:0.8125rem;color:var(--color-primary)">
        Sluit aan bij UNESCO AI Competency Framework for Teachers (2024) en het Npuls AI-GO raamwerk.
      </div>
    `
  };

  window.showAdvice = function (key) {
    const panel = document.getElementById('advice-panel');
    const content = document.getElementById('advice-content');
    if (adviceContent[key]) {
      content.innerHTML = adviceContent[key];
      panel.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeAdvice = function () {
    document.getElementById('advice-panel').style.display = 'none';
    document.body.style.overflow = '';
  };

  document.getElementById('advice-panel').addEventListener('click', function (e) {
    if (e.target === this) closeAdvice();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAdvice();
  });

  /* ─── VAKGEBIED FILTER ─── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const toetsCards = document.querySelectorAll('.toets-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      toetsCards.forEach(card => {
        if (filter === 'all' || card.dataset.vakgebied === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  /* ─── EXAMENCOMMISSIE TEMPLATES ─── */
  const tmplTabs = document.querySelectorAll('.tmpl-tab');
  const tmplBoxes = document.querySelectorAll('.template-box');

  tmplTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tmplTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tmpl;
      tmplBoxes.forEach(box => {
        box.classList.toggle('hidden', box.id !== `tmpl-${target}`);
      });
    });
  });

})();
