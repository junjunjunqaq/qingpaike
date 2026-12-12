(() => {
  'use strict';

  const STORAGE_KEY = 'pilates_scheduler_demo_v2';
  const TOUR_SEEN_KEY = 'pilates_scheduler_tour_seen_v2';
  const WEEKDAYS = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  // Completely anonymized sample WeChat Solitaire (#接龙)
  const SAMPLE_SOLITAIRE = `#接龙
@所有人 新一期的月卡小班开始统计时间啦，大家可以根据自己的空余时间接龙！

⬇️本期课程安排：
1️⃣周一晚19.00基础核心课
2️⃣周二晚20.00体态平衡课（侧重脊柱延展）
3️⃣周三晚19.00全身塑形课
4️⃣周四晚19.00拉伸舒缓课👉下周起开课
5️⃣周五晚19.30综合训练课
6️⃣周六10.00周末燃脂课（适合有基础学员）

例 学员A 1️⃣4️⃣

1. 学员A 1️⃣4️⃣
2. 学员B 2➕3
3. 学员C 3
4. 学员D 5
5. 学员E 3➕2
6. 学员F 4
7. 学员G 3➕5
8. 学员H 2️⃣
9. 学员I 2
10. 学员J 3.5
11. 学员K 1+2
12. 学员L 3+6
13. 学员F 2 但是这周上不了`;

  const TOPIC_SAMPLE_SOLITAIRE = `#接龙
@所有人 
下一期小班课主题征集（先定主题，再统计大家方便的时间）
主题1⃣基础核心训练
强化核心控制与呼吸配合

主题2⃣肩背体态舒展
改善肩颈紧张，建立胸廓稳定
欢迎接龙你的意向主题+方便的时间~

1. 学员A 基础核心训练 周一晚上7点
2. 学员B 周一晚上7点
3. 学员C 主题1 周一晚上7点
4. 学员D 1️⃣ 周一晚7
5. 学员E 周一晚上7
6. 学员F 2️⃣周四晚7点半 1️⃣周五晚8点也行
7. 学员G 周一晚上7点
8. 学员H 周一、二、三晚7点都可，主题1优先于2
9. 学员I 基础核心训练，周一晚7`;

  function createTourDemoState() {
    const slots = [
      { id: 's1', index: 1, weekday: 1, time: '19:30', title: '核心基础班', note: '', minCap: 3, maxCap: 5 },
      { id: 's2', index: 2, weekday: 2, time: '20:00', title: '体态塑形班', note: '侧重脊柱延展', minCap: 3, maxCap: 5 },
      { id: 's3', index: 3, weekday: 3, time: '19:30', title: '核心基础班', note: '', minCap: 3, maxCap: 5 },
      { id: 's4', index: 4, weekday: 4, time: '18:30', title: '流瑜伽拉伸班', note: '第二周开课', minCap: 3, maxCap: 5 },
      { id: 's5', index: 5, weekday: 4, time: '20:00', title: '肩颈舒缓专项', note: '', minCap: 3, maxCap: 5 },
      { id: 's6', index: 6, weekday: 5, time: '19:30', title: '综合提升班', note: '', minCap: 3, maxCap: 5 },
      { id: 's7', index: 7, weekday: 6, time: '09:30', title: '周末燃脂循环班', note: '适合有基础学员', minCap: 3, maxCap: 5 }
    ];

    const members = [
      { id: 'm1', nickname: '小鹿', pin: '1001', mustSlots: [], availSlots: ['s1', 's4'], targetMode: 'all', note: '' },
      { id: 'm2', nickname: '阿桃', pin: '1002', mustSlots: [], availSlots: ['s2', 's3'], targetMode: 'all', note: '' },
      { id: 'm3', nickname: '糯米', pin: '1003', mustSlots: [], availSlots: ['s3'], targetMode: 'all', note: '' },
      { id: 'm4', nickname: '可乐', pin: '1004', mustSlots: [], availSlots: ['s5'], targetMode: 'all', note: '' },
      { id: 'm5', nickname: '柚子', pin: '1005', mustSlots: [], availSlots: ['s2', 's3'], targetMode: 'all', note: '' },
      { id: 'm6', nickname: '奶糖', pin: '1006', mustSlots: ['s4'], availSlots: ['s2'], targetMode: 'exact:1', note: '周二这周上不了' },
      { id: 'm7', nickname: '橘子', pin: '1007', mustSlots: [], availSlots: ['s3', 's5'], targetMode: 'all', note: '' },
      { id: 'm8', nickname: '云朵〜', pin: '1008', mustSlots: [], availSlots: ['s2'], targetMode: 'all', note: '' },
      { id: 'm9', nickname: '麦芽', pin: '1009', mustSlots: [], availSlots: ['s2'], targetMode: 'all', note: '' },
      { id: 'm10', nickname: '豆沙🍃', pin: '1010', mustSlots: [], availSlots: ['s3', 's5'], targetMode: 'all', note: '' },
      { id: 'm11', nickname: '柠檬', pin: '1011', mustSlots: [], availSlots: ['s1', 's2'], targetMode: 'all', note: '' },
      { id: 'm12', nickname: '波波', pin: '1012', mustSlots: [], availSlots: ['s3', 's6'], targetMode: 'exact:1', note: '周三或周五任选一节' }
    ];

    const state = {
      title: '新一期团课 · 每周固定课表',
      defaultMinCap: 3,
      defaultMaxCap: 5,
      finalized: false,
      slots,
      members,
      assignments: []
    };
    state.assignments = solveSchedule(state, false);
    return state;
  }

  function createEmptyState() {
    return {
      title: '新一期团课 · 每周固定课表',
      mode: 'fixed',
      themes: [],
      defaultMinCap: 3,
      defaultMaxCap: 5,
      finalized: false,
      slots: [],
      members: [],
      assignments: []
    };
  }

  const IS_HTTP_SERVER = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const PUBLIC_SCHEDULE_ID = new URLSearchParams(window.location.search).get('s');

  let currentTeacher = null;
  let teacherSchedules = [];
  let appState = createEmptyState();
  let activeView = 'teacher';
  let poolOpen = true;
  let hiddenListOpen = false;
  let parsedDraft = null;
  let activeEditingMemberId = null;
  let syncTimer = null;
  let saveInFlight = Promise.resolve();
  let preTourScheduleId = null;

  // H5 Preview form transient state
  let h5Selection = {};
  let h5DesiredCount = 0;
  let h5TopicPrefs = [];
  let h5CustomTimes = [];
  let h5TopicDesiredCount = 1;
  let h5TopicWeekdayControl = null;
  let h5TopicWeekdayVal = 2;
  let h5TopicTimeControl = null;
  let h5TopicTimeVal = '20:00';

  // Drag transient state
  let dragState = null;

  // Custom Select state
  let activeCustomMenu = null;
  let slotWeekdayControl = null;

  // Export offscreen canvas
  let lastExportCanvas = null;

  // Tour state
  let tourActive = false;
  let tourStepIndex = 0;
  let tourPulseSuggestion = false;

  const TOUR_STEPS = [
    {
      badge: '第一步 · 导入',
      title: '一键导入微信接龙，或手动加课',
      desc: '点击左上角「＋ 导入微信接龙」，把群里的接龙消息整段粘贴进来，系统会自动识别课程与会员有空时间，并在确认表里供你核对修改。',
      mainTarget: '#btn-open-import',
      mainPad: 6,
      hasDemo: false
    },
    {
      badge: '第二步 · 统筹',
      title: '一键排课与成班进度',
      desc: '这里会实时显示已成班节数与满足人次。点击右侧「一键自动排课」，系统会优先凑满最低开班人数。',
      mainTarget: '#peace-bar-wrap',
      mainPad: 12,
      secondaryTarget: '#btn-auto-schedule',
      secondaryPad: 6,
      hasDemo: false
    },
    {
      badge: '第三步 · 动手试试',
      title: '把「小鹿」从右侧拖进高亮课程',
      desc: '已先将「小鹿」放在右侧待分配会员里。按住她左侧的「⋮⋮」拖到左边亮起绿色虚线框的课程里吧（也可点「演示一下」）。',
      mainTarget: '#week-grid',
      mainPad: 6,
      secondaryTarget: '#unassigned-list',
      secondaryPad: 6,
      hasDemo: true
    },
    {
      badge: '第四步 · 补位',
      title: '待排调剂池与会员端预览',
      desc: '右侧「待排与调剂池」会显示未排满会员与补位建议；也可点击左侧栏的「会员填报端（微信H5预览）」体验会员视角（点「演示一下」可看补位建议）。',
      mainTarget: '#member-pool',
      mainPad: -4,
      secondaryTarget: '[data-view="member"]',
      secondaryPad: 4,
      hasDemo: true
    },
    {
      badge: '第五步 · 发布',
      title: '导出干净的微信群课表图',
      desc: '排完后点「导出课表图」，系统会自动隐藏内部控件与不重名会员的手机尾号，支持直接复制 PNG 或长按存手机相册。引导结束后将清空示例数据，方便你直接开始排课！',
      mainTarget: '#btn-export-image',
      mainPad: 6,
      hasDemo: false
    }
  ];

  // ---------- Confetti Celebration ----------
  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    canvas.hidden = false;

    const colors = ['#5C8A6F', '#87B398', '#C08238', '#E6C69B', '#4D7899', '#D97B76'];
    const pieces = Array.from({ length: 85 }, () => ({
      x: w * (0.2 + Math.random() * 0.6),
      y: h * 0.25 + (Math.random() - 0.5) * 80,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 9 - 3,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    }));

    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of pieces) {
        p.vy += 0.26;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (elapsed > 1100) p.alpha = Math.max(0, 1 - (elapsed - 1100) / 700);
        if (p.alpha > 0 && p.y < h + 40) alive = true;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive && elapsed < 1900) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        canvas.hidden = true;
      }
    }
    requestAnimationFrame(tick);
  }

  // ---------- Guided Tour Engine ----------
  function positionRing(ringEl, selector, pad = 6) {
    if (!selector) {
      ringEl.hidden = true;
      return;
    }
    const target = document.querySelector(selector);
    if (!target) {
      ringEl.hidden = true;
      return;
    }
    const r = target.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) {
      ringEl.hidden = true;
      return;
    }
    const top = Math.max(4, r.top - pad);
    const left = Math.max(4, r.left - pad);
    const right = Math.min(window.innerWidth - 4, r.right + pad);
    const bottom = Math.min(window.innerHeight - 4, r.bottom + pad);
    ringEl.style.top = `${top}px`;
    ringEl.style.left = `${left}px`;
    ringEl.style.width = `${Math.max(20, right - left)}px`;
    ringEl.style.height = `${Math.max(20, bottom - top)}px`;
    ringEl.hidden = false;
  }

  function clearTourSpotlight() {
    document.getElementById('tour-spotlight-main').hidden = true;
    document.getElementById('tour-spotlight-secondary').hidden = true;
  }

  function updateTourSpotlights() {
    if (!tourActive) {
      clearTourSpotlight();
      return;
    }
    const step = TOUR_STEPS[tourStepIndex];
    positionRing(document.getElementById('tour-spotlight-main'), step.mainTarget, step.mainPad ?? 6);
    positionRing(document.getElementById('tour-spotlight-secondary'), step.secondaryTarget, step.secondaryPad ?? 4);
  }

  function prepareStep3XiaoLuInPool() {
    // Move 小鹿 (m1) out to the unassigned pool so teacher can drag her into class!
    const hadM1 = appState.assignments.some(a => a.memberId === 'm1');
    if (hadM1) {
      appState.assignments = appState.assignments.filter(a => a.memberId !== 'm1');
      renderAll();
    }
  }

  function startTour() {
    preTourScheduleId = appState && appState.id ? appState.id : null;
    appState = createTourDemoState();
    tourPulseSuggestion = false;
    poolOpen = true;
    document.getElementById('member-pool').classList.remove('is-collapsed');
    activeView = 'teacher';
    document.querySelectorAll('.rail-item').forEach(b => b.classList.toggle('is-active', b.dataset.view === 'teacher'));
    document.getElementById('view-teacher').classList.add('is-active');
    document.getElementById('view-member').classList.remove('is-active');

    renderAll();
    tourActive = true;
    tourStepIndex = 0;
    renderTourStep();
  }

  function renderTourStep() {
    const card = document.getElementById('tour-card');
    if (!tourActive) {
      card.hidden = true;
      clearTourSpotlight();
      return;
    }

    if (tourStepIndex === 2) {
      prepareStep3XiaoLuInPool();
    }

    const step = TOUR_STEPS[tourStepIndex];
    card.hidden = false;
    document.getElementById('tour-counter').textContent = `${tourStepIndex + 1} / ${TOUR_STEPS.length}`;
    document.getElementById('tour-badge').textContent = step.badge;
    document.getElementById('tour-title').textContent = step.title;
    document.getElementById('tour-desc').textContent = step.desc;

    document.getElementById('tour-prev').disabled = tourStepIndex === 0;
    document.getElementById('tour-next').textContent = tourStepIndex === TOUR_STEPS.length - 1 ? '完成并清空示例' : '下一步';
    document.getElementById('tour-demo-action').hidden = !step.hasDemo;

    updateTourSpotlights();
    requestAnimationFrame(updateTourSpotlights);
  }

  function runTourStepDemo() {
    if (tourStepIndex === 2) {
      // Step 3 Demo: Highlight 小鹿's valid slots, then snap her into s1 + confetti!
      prepareStep3XiaoLuInPool();
      const m1 = appState.members.find(m => m.id === 'm1');
      if (!m1) return;
      document.querySelectorAll('.slot-card').forEach(card => {
        const sid = card.dataset.slotId;
        const pref = getMemberPrefForSlot(m1, sid);
        const banner = card.querySelector('.drop-hint-banner');
        card.classList.remove('drop-avail', 'drop-must', 'drop-full', 'drop-unavail');
        if (pref === 'avail') {
          card.classList.add('drop-avail', 'is-hovered');
          banner.hidden = false;
          banner.textContent = '演示：小鹿有空，即将拖入这里';
        } else {
          card.classList.add('drop-unavail');
          banner.hidden = false;
          banner.textContent = '演示：她未勾选此时段';
        }
      });
      showToast('正在演示把「小鹿」拖入周一 19:30 核心基础班...');
      setTimeout(() => {
        if (!appState.assignments.some(a => a.slotId === 's1' && a.memberId === 'm1')) {
          appState.assignments.push({ slotId: 's1', memberId: 'm1', locked: false, source: 'manual' });
        }
        renderAll();
        launchConfetti();
        showToast('太棒了！已成功把「小鹿」拖入课程 🎉');
      }, 950);
    } else if (tourStepIndex === 3) {
      // Step 4 Demo: Construct a clear rebalance suggestion (s2 has 4 including 阿桃, s3 has 2 without 阿桃)
      appState.assignments = appState.assignments.filter(a => a.slotId !== 's2' && a.slotId !== 's3');
      ['m8', 'm9', 'm2', 'm5'].forEach(mid => {
        appState.assignments.push({ slotId: 's2', memberId: mid, locked: false, source: 'auto' });
      });
      ['m3', 'm7'].forEach(mid => {
        appState.assignments.push({ slotId: 's3', memberId: mid, locked: false, source: 'auto' });
      });
      tourPulseSuggestion = true;
      renderAll();
      updateTourSpotlights();
      showToast('已生成补位建议！点击右侧橙色卡片里的「一键采纳」试试');
    }
  }

  async function finishTourAndClear() {
    tourActive = false;
    tourPulseSuggestion = false;
    clearTourSpotlight();
    document.getElementById('tour-card').hidden = true;
    try { localStorage.setItem(TOUR_SEEN_KEY, '1'); } catch (_) {}

    h5Selection = {};
    h5DesiredCount = 0;

    if (IS_HTTP_SERVER && currentTeacher && preTourScheduleId) {
      try {
        const res = await api(`/api/schedules/${encodeURIComponent(preTourScheduleId)}`);
        appState = res.schedule;
        renderAll();
        const hasRealData = appState.slots.length > 0 || appState.members.length > 0;
        showToast(hasRealData ? '教学引导已结束，已清除示例并恢复当前期次' : '教学引导已结束，可以开始正式排课啦');
        return;
      } catch (_) {}
    }

    appState = createEmptyState();
    saveState();
    renderAll();
    showToast('教学引导已结束，已清空示例数据，可以开始正式排课啦');
  }

  // ---------- Custom Rounded Select Component ----------
  function closeActiveCustomMenu() {
    if (!activeCustomMenu) return;
    const { menuEl, rootEl, cleanup } = activeCustomMenu;
    rootEl.classList.remove('is-open');
    const trigger = rootEl.querySelector('.cselect-trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl);
    cleanup();
    activeCustomMenu = null;
  }

  function createCustomSelect({ options, value, onChange, compact = false, ariaLabel = '选择' }) {
    const root = document.createElement('div');
    root.className = `cselect${compact ? ' is-compact' : ''}`;

    let currentValue = String(value);
    const getSelectedOption = () => options.find(o => String(o.value) === currentValue) || options[0];

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cselect-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', ariaLabel);

    const labelSpan = document.createElement('span');
    labelSpan.className = 'cselect-label';
    labelSpan.textContent = getSelectedOption()?.label || '';

    const chevron = document.createElement('span');
    chevron.className = 'cselect-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '▾';

    trigger.append(labelSpan, chevron);
    root.appendChild(trigger);

    function setValue(nextVal) {
      currentValue = String(nextVal);
      labelSpan.textContent = getSelectedOption()?.label || '';
    }

    function openMenu() {
      if (activeCustomMenu && activeCustomMenu.rootEl === root) {
        closeActiveCustomMenu();
        return;
      }
      closeActiveCustomMenu();

      const hostDialog = root.closest('dialog[open]');
      const mountContainer = hostDialog || document.body;

      const menu = document.createElement('div');
      menu.className = 'cselect-menu';
      menu.setAttribute('role', 'listbox');

      options.forEach(opt => {
        const optBtn = document.createElement('button');
        optBtn.type = 'button';
        optBtn.className = `cselect-option${String(opt.value) === currentValue ? ' is-selected' : ''}`;
        optBtn.setAttribute('role', 'option');
        optBtn.setAttribute('aria-selected', String(String(opt.value) === currentValue));
        optBtn.textContent = opt.label;
        optBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          setValue(opt.value);
          closeActiveCustomMenu();
          if (onChange) onChange(opt.value);
        });
        menu.appendChild(optBtn);
      });

      mountContainer.appendChild(menu);

      const rect = trigger.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const showAbove = spaceBelow < Math.min(menuRect.height + 12, 220) && rect.top > spaceBelow;

      menu.style.minWidth = `${Math.max(rect.width, 118)}px`;
      menu.style.left = `${Math.min(rect.left, window.innerWidth - Math.max(rect.width, 130) - 12)}px`;
      if (showAbove) {
        menu.style.top = `${Math.max(8, rect.top - menuRect.height - 4)}px`;
      } else {
        menu.style.top = `${rect.bottom + 4}px`;
      }

      root.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');

      const onOutsideDown = (ev) => {
        if (!menu.contains(ev.target) && !root.contains(ev.target)) {
          closeActiveCustomMenu();
        }
      };
      const onKey = (ev) => {
        if (ev.key === 'Escape') {
          ev.stopPropagation();
          closeActiveCustomMenu();
          trigger.focus();
        }
      };
      const onScrollOrResize = (ev) => {
        if (ev.target && menu.contains(ev.target)) return;
        closeActiveCustomMenu();
      };

      document.addEventListener('pointerdown', onOutsideDown, true);
      document.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', onScrollOrResize);
      document.addEventListener('scroll', onScrollOrResize, true);

      activeCustomMenu = {
        rootEl: root,
        menuEl: menu,
        cleanup: () => {
          document.removeEventListener('pointerdown', onOutsideDown, true);
          document.removeEventListener('keydown', onKey, true);
          window.removeEventListener('resize', onScrollOrResize);
          document.removeEventListener('scroll', onScrollOrResize, true);
        }
      };
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      openMenu();
    });

    return {
      el: root,
      getValue: () => currentValue,
      setValue
    };
  }

  // ---------- API & Persistence ----------
  async function api(url, opts = {}) {
    const resp = await fetch(url, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(opts.headers || {})
      },
      ...opts,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data.error || `请求失败 (${resp.status})`);
    }
    return data;
  }

  function saveState() {
    if (tourActive) return; // Never overwrite real database during guided tour
    if (IS_HTTP_SERVER && currentTeacher && appState && appState.id) {
      const payload = {
        title: appState.title,
        mode: appState.mode || 'fixed',
        themes: appState.themes || [],
        defaultMinCap: appState.defaultMinCap,
        defaultMaxCap: appState.defaultMaxCap,
        finalized: appState.finalized,
        slots: appState.slots,
        members: appState.members,
        assignments: appState.assignments
      };
      const targetId = appState.id;
      saveInFlight = saveInFlight.then(() =>
        api(`/api/schedules/${encodeURIComponent(targetId)}`, { method: 'PUT', body: payload })
          .then(res => {
            if (res.schedule && appState.id === targetId && !dragState) {
              // Sync server-assigned unique PINs if deduplicated
              appState.members = res.schedule.members;
            }
          })
          .catch(err => showToast(`保存失败：${err.message}`))
      );
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (_) {}
  }

  function copyTextSyncFallback(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.width = '2em';
    ta.style.height = '2em';
    ta.style.opacity = '0.01';
    ta.style.fontSize = '16px';
    document.body.appendChild(ta);
    const sel = document.getSelection();
    const prevRange = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    if (prevRange && sel) {
      sel.removeAllRanges();
      sel.addRange(prevRange);
    }
    return ok;
  }

  async function copyTextToClipboard(text) {
    if (window.isSecureContext && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return { ok: true, trusted: true };
      } catch (_) {}
    }
    const ok = copyTextSyncFallback(text);
    // In insecure HTTP origins (e.g. http://<public-ip>:8080), browsers may silently no-op execCommand
    return { ok, trusted: false };
  }

  // ---------- Utilities ----------
  function showToast(msg) {
    const el = document.getElementById('toast');
    const textEl = document.getElementById('toast-text');
    textEl.textContent = msg;
    el.hidden = false;
    if (typeof el.showPopover === 'function') {
      try {
        if (!el.matches(':popover-open')) el.showPopover();
      } catch (_) {}
    }
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      if (typeof el.hidePopover === 'function') {
        try {
          if (el.matches(':popover-open')) el.hidePopover();
        } catch (_) {}
      }
      el.hidden = true;
    }, 2600);
  }

  function getTargetBounds(member) {
    const uniquePrefs = new Set([...member.mustSlots, ...member.availSlots]);
    const maxPossible = uniquePrefs.size;
    const mustCount = member.mustSlots.length;
    if (member.targetMode === 'all') {
      return { min: maxPossible, max: maxPossible };
    }
    if (member.targetMode.startsWith('exact:')) {
      const n = Math.max(mustCount, Math.min(maxPossible, parseInt(member.targetMode.split(':')[1], 10) || 1));
      return { min: n, max: n };
    }
    if (member.targetMode.startsWith('range:')) {
      const [a, b] = member.targetMode.split(':')[1].split('-').map(v => parseInt(v, 10) || 1);
      return {
        min: Math.max(mustCount, Math.min(maxPossible, a)),
        max: Math.max(mustCount, Math.min(maxPossible, b))
      };
    }
    return { min: maxPossible, max: maxPossible };
  }

  function formatTargetMode(mode) {
    if (mode === 'all') return '勾了都想上';
    if (mode.startsWith('exact:')) return `每周上 ${mode.split(':')[1]} 节`;
    if (mode.startsWith('range:')) return `每周 ${mode.split(':')[1]} 节`;
    return mode;
  }

  function buildTargetOptions(maxCount, currentMode) {
    const opts = [{ value: 'all', label: '所选都想上' }];
    const cap = Math.max(2, maxCount || 7);
    for (let n = 1; n <= cap; n++) {
      opts.push({ value: `exact:${n}`, label: `每周上 ${n} 节` });
    }
    if (currentMode && !opts.some(o => o.value === currentMode)) {
      opts.push({ value: currentMode, label: formatTargetMode(currentMode) });
    }
    return opts;
  }

  function getActiveMembers(list = appState.members) {
    return (list || []).filter(m => !m.hidden);
  }

  function getDuplicateNicknameSet(members) {
    const counts = new Map();
    for (const m of members) {
      if (m.hidden) continue;
      const key = m.nickname.trim();
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const dups = new Set();
    for (const [k, v] of counts.entries()) {
      if (v > 1) dups.add(k);
    }
    return dups;
  }

  function getPublicDisplayName(member, dupSet) {
    if (dupSet.has(member.nickname.trim()) && member.pin) {
      return `${member.nickname}(${member.pin})`;
    }
    return member.nickname;
  }

  function getMemberPrefForSlot(member, slotId) {
    if (member.mustSlots.includes(slotId)) return 'must';
    if (member.availSlots.includes(slotId)) return 'avail';
    return 'none';
  }

  function sortSlots(slots) {
    return [...slots].sort((a, b) => (a.weekday - b.weekday) || a.time.localeCompare(b.time) || (a.index - b.index));
  }

  // ---------- Auto Scheduler Engine ----------
  function solveSchedule(state, preserveLocks) {
    const slots = state.slots;
    const members = getActiveMembers(state.members);
    if (slots.length === 0 || members.length === 0) return [];
    const slotMap = new Map(slots.map(s => [s.id, s]));
    const memberMap = new Map(members.map(m => [m.id, m]));

    const baseAssignments = preserveLocks
      ? state.assignments.filter(a => a.locked && slotMap.has(a.slotId) && memberMap.has(a.memberId))
      : [];

    function runAttempt(jitterSeed) {
      const assigned = baseAssignments.map(a => ({ ...a }));
      const slotCounts = new Map(slots.map(s => [s.id, 0]));
      const memberAssigned = new Map(members.map(m => [m.id, new Set()]));

      for (const a of assigned) {
        slotCounts.set(a.slotId, (slotCounts.get(a.slotId) || 0) + 1);
        memberAssigned.get(a.memberId).add(a.slotId);
      }

      const addAssign = (slotId, memberId, source = 'auto') => {
        if (memberAssigned.get(memberId).has(slotId)) return false;
        const slot = slotMap.get(slotId);
        if (!slot) return false;
        if ((slotCounts.get(slotId) || 0) >= slot.maxCap) return false;
        assigned.push({ slotId, memberId, locked: false, source });
        slotCounts.set(slotId, (slotCounts.get(slotId) || 0) + 1);
        memberAssigned.get(memberId).add(slotId);
        return true;
      };

      for (const m of members) {
        for (const sid of m.mustSlots) {
          addAssign(sid, m.id, 'must');
        }
      }

      const rigidCandidates = members.filter(m => {
        const bounds = getTargetBounds(m);
        const allPrefs = [...new Set([...m.mustSlots, ...m.availSlots])];
        return bounds.min >= allPrefs.length && allPrefs.length > 0;
      });
      rigidCandidates.sort((a, b) => (a.availSlots.length - b.availSlots.length));

      for (const m of rigidCandidates) {
        const bounds = getTargetBounds(m);
        for (const sid of m.availSlots) {
          if (memberAssigned.get(m.id).size >= bounds.max) break;
          addAssign(sid, m.id, 'rigid');
        }
      }

      const flexMembers = members.filter(m => {
        const bounds = getTargetBounds(m);
        return memberAssigned.get(m.id).size < bounds.max;
      });

      let seed = jitterSeed + 1;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      flexMembers.sort((a, b) => {
        const ra = getTargetBounds(a).min - memberAssigned.get(a.id).size;
        const rb = getTargetBounds(b).min - memberAssigned.get(b.id).size;
        const optDiff = a.availSlots.length - b.availSlots.length;
        if (optDiff !== 0 && jitterSeed === 0) return optDiff;
        if (ra !== rb && jitterSeed === 0) return rb - ra;
        return rand() - 0.5;
      });

      for (const m of flexMembers) {
        const bounds = getTargetBounds(m);
        const candidates = m.availSlots.filter(sid => !memberAssigned.get(m.id).has(sid) && (slotCounts.get(sid) || 0) < (slotMap.get(sid)?.maxCap || 0));
        candidates.sort((sa, sb) => {
          const slotA = slotMap.get(sa);
          const slotB = slotMap.get(sb);
          const cntA = slotCounts.get(sa) || 0;
          const cntB = slotCounts.get(sb) || 0;

          const scoreSlot = (slot, cnt) => {
            if (cnt === slot.minCap - 1) return 500;
            if (cnt > 0 && cnt < slot.minCap) return 300 + cnt * 20;
            if (cnt >= slot.minCap && cnt < slot.maxCap) return 180 - cnt * 5;
            return 80 + rand() * 30;
          };
          return scoreSlot(slotB, cntB) - scoreSlot(slotA, cntA) + (jitterSeed > 0 ? (rand() - 0.5) * 60 : 0);
        });

        for (const sid of candidates) {
          if (memberAssigned.get(m.id).size >= bounds.max) break;
          addAssign(sid, m.id, 'auto');
        }
      }

      let totalScore = 0;
      for (const s of slots) {
        const c = slotCounts.get(s.id) || 0;
        if (c >= s.minCap) totalScore += 1000 + c * 15;
        else if (c > 0) totalScore -= 320 * (s.minCap - c);
      }
      for (const m of members) {
        const bounds = getTargetBounds(m);
        const got = memberAssigned.get(m.id).size;
        if (got >= bounds.min) totalScore += 260;
        else totalScore -= 220 * (bounds.min - got);
        totalScore += Math.min(got, bounds.max) * 35;
      }
      return { assigned, totalScore };
    }

    let best = runAttempt(0);
    for (let i = 1; i <= 40; i++) {
      const cand = runAttempt(i);
      if (cand.totalScore > best.totalScore) best = cand;
    }
    return best.assigned;
  }

  // ---------- Suggestions Engine ----------
  function computeSuggestions() {
    const suggestions = [];
    const slotCounts = new Map(appState.slots.map(s => [s.id, 0]));
    for (const a of appState.assignments) {
      slotCounts.set(a.slotId, (slotCounts.get(a.slotId) || 0) + 1);
    }

    const shortSlots = appState.slots.filter(s => {
      const c = slotCounts.get(s.id) || 0;
      return c > 0 && c < s.minCap;
    });

    for (const target of shortSlots) {
      const need = target.minCap - (slotCounts.get(target.id) || 0);
      if (need > 2) continue;

      for (const a of appState.assignments) {
        if (a.locked || a.slotId === target.id) continue;
        const member = appState.members.find(m => m.id === a.memberId);
        const fromSlot = appState.slots.find(s => s.id === a.slotId);
        if (!member || member.hidden || !fromSlot) continue;
        if (getMemberPrefForSlot(member, target.id) === 'none') continue;
        if (appState.assignments.some(x => x.slotId === target.id && x.memberId === member.id)) continue;

        const fromCount = slotCounts.get(fromSlot.id) || 0;
        if (fromCount - 1 >= fromSlot.minCap) {
          suggestions.push({
            id: `${member.id}:${fromSlot.id}->${target.id}`,
            type: 'move',
            memberId: member.id,
            fromSlotId: fromSlot.id,
            toSlotId: target.id,
            text: `把「${member.nickname}」从 ${WEEKDAYS[fromSlot.weekday]} ${fromSlot.time} 调到 ${WEEKDAYS[target.weekday]} ${target.time}，即可让后者更接近成班（原班仍满 ${fromCount - 1} 人）`
          });
          if (suggestions.length >= 4) return suggestions;
        }
      }
    }
    return suggestions;
  }

  // ---------- WeChat Solitaire (#接龙) Parser ----------
  function parseCnHourMinute(text) {
    if (!text) return null;
    const colonMatch = text.match(/(\d{1,2})[:.：](\d{2})/);
    if (colonMatch) {
      let h = parseInt(colonMatch[1], 10);
      const m = parseInt(colonMatch[2], 10);
      if (/(?:晚|晚上|下午)/.test(text) && h >= 1 && h <= 11) h += 12;
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      }
    }

    const cnNum = { '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '十一': 11, '十二': 12 };
    const tm = text.match(/(早|早上|上午|中午|下午|晚|晚上)?\s*(十一|十二|十|[一二三四五六七八九两]|\d{1,2})\s*(?:([点时])(?:\s*(半|(\d{1,2})分?))?|(?=[,，\s都可也行]|$))/);
    if (!tm) return null;
    const period = tm[1] || '';
    const rawH = tm[2];
    const hasUnit = Boolean(tm[3]);
    // Avoid matching stray numbers unless period or 点/时 is present
    if (!period && !hasUnit) return null;

    let h = /^\d+$/.test(rawH) ? parseInt(rawH, 10) : (cnNum[rawH] || 0);
    if (!h || h > 23) return null;
    let m = 0;
    if (tm[4] === '半') m = 30;
    else if (tm[5]) m = Math.min(59, parseInt(tm[5], 10));

    if ((period === '晚' || period === '晚上' || period === '下午') && h >= 1 && h <= 11) {
      h += 12;
    } else if (!period && h >= 1 && h <= 7) {
      h += 12;
    }
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function extractTimeSlotsFromSegment(seg) {
    const dayMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 7, '天': 7 };
    const weekdays = [];
    const listRegex = /(?:周|星期)([一二三四五六日天])((?:\s*[,，、/与和及]\s*(?:周|星期)?[一二三四五六日天])*)/g;
    let match;
    while ((match = listRegex.exec(seg)) !== null) {
      const first = dayMap[match[1]];
      if (first && !weekdays.includes(first)) weekdays.push(first);
      if (match[2]) {
        const extra = match[2].match(/[一二三四五六日天]/g) || [];
        for (const ch of extra) {
          const d = dayMap[ch];
          if (d && !weekdays.includes(d)) weekdays.push(d);
        }
      }
    }
    if (weekdays.length === 0) return [];
    const cleanedForTime = seg.replace(/(?:周|星期)[一二三四五六日天](?:\s*[,，、/与和及]\s*(?:周|星期)?[一二三四五六日天])*/g, ' ');
    const time = parseCnHourMinute(cleanedForTime) || '20:00';
    return weekdays.map(weekday => ({ weekday, time }));
  }

  function extractThemesFromLines(lines) {
    const circledNums = { '①': 1, '②': 2, '③': 3, '④': 4, '⑤': 5, '⑥': 6, '⑦': 7, '⑧': 8, '⑨': 9 };
    const themes = [];
    const themeLineIndices = new Set();

    lines.forEach((line, lineIdx) => {
      if (/^例[\s:：]|^所以|^内容[\s:：]|^\d{1,3}[.、]\s*/.test(line)) return;
      const hasWeekday = /(?:周[一二三四五六日天]|星期[一二三四五六日天])/.test(line);
      const hasTime = /\d{1,2}[:.：]\d{2}/.test(line);
      if (hasWeekday || hasTime) return;

      let idx = null;
      let title = '';
      const topicMatch = line.match(/^主题\s*([1-9])(?:\uFE0F?\u20E3|\s*[.、:：]|\s+)?\s*(.+)$/);
      const circledTopicMatch = !topicMatch && line.match(/^主题\s*([①②③④⑤⑥⑦⑧⑨])\s*(.+)$/);
      const keycapThemeMatch = !topicMatch && !circledTopicMatch && line.match(/^([1-9])\uFE0F?\u20E3\s*([^\d\s].+)$/);

      if (topicMatch) {
        idx = parseInt(topicMatch[1], 10);
        title = topicMatch[2].trim();
      } else if (circledTopicMatch) {
        idx = circledNums[circledTopicMatch[1]];
        title = circledTopicMatch[2].trim();
      } else if (keycapThemeMatch) {
        idx = parseInt(keycapThemeMatch[1], 10);
        title = keycapThemeMatch[2].trim();
      }

      if (idx === null || !title) return;
      title = title.replace(/[《》]/g, '').replace(/\d+节$/, '').trim();
      if (!themes.some(t => t.index === idx)) {
        themes.push({ index: idx, title });
        themeLineIndices.add(lineIdx);
      }
    });

    return { themes: themes.sort((a, b) => a.index - b.index), themeLineIndices };
  }

  function findMentionedThemes(text, themes) {
    const circledNums = { '①': 1, '②': 2, '③': 3, '④': 4, '⑤': 5, '⑥': 6, '⑦': 7, '⑧': 8, '⑨': 9 };
    const found = [];
    const addIdx = (idx) => {
      if (themes.some(t => t.index === idx) && !found.includes(idx)) found.push(idx);
    };

    const mTopic = text.matchAll(/主题\s*([1-9])/g);
    for (const m of mTopic) addIdx(parseInt(m[1], 10));

    const mKeycap = text.matchAll(/([1-9])\uFE0F?\u20E3/g);
    for (const m of mKeycap) addIdx(parseInt(m[1], 10));

    const mCircled = text.matchAll(/([①②③④⑤⑥⑦⑧⑨])/g);
    for (const m of mCircled) addIdx(circledNums[m[1]]);

    const priorityMatch = text.match(/主题\s*([1-9])\s*优先于\s*([1-9])/);
    if (priorityMatch) {
      addIdx(parseInt(priorityMatch[1], 10));
      addIdx(parseInt(priorityMatch[2], 10));
    }

    for (const t of themes) {
      const cleanTitle = t.title.trim();
      if (!cleanTitle) continue;
      const shortTitle = cleanTitle.length > 4 ? cleanTitle.slice(0, 4) : cleanTitle;
      if (text.includes(cleanTitle) || text.includes(shortTitle)) {
        addIdx(t.index);
      }
    }
    return found;
  }

  function parseTopicTimeSolitaire(lines, themes, themeLineIndices) {
    const memberRows = [];
    lines.forEach((line, lineIdx) => {
      if (themeLineIndices.has(lineIdx)) return;
      if (/^例[\s:：]/.test(line)) return;
      const rowMatch = line.match(/^(\d{1,3})[.、]\s*(.+)$/);
      if (!rowMatch) return;

      const rawBody = rowMatch[2].trim();
      // Find where intent begins: first weekday or theme marker/title
      const titleAlts = themes
        .flatMap(t => [t.title, t.title.length > 4 ? t.title.slice(0, 4) : t.title])
        .filter(Boolean)
        .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const intentPatterns = [
        '(?:周|星期)[一二三四五六日天]',
        '主题\\s*[1-9①②③④⑤⑥⑦⑧⑨]',
        '[1-9]\\uFE0F?\\u20E3',
        '[①②③④⑤⑥⑦⑧⑨]',
        ...titleAlts
      ];
      const splitRegex = new RegExp(`(${intentPatterns.join('|')})`);
      const splitMatch = rawBody.match(splitRegex);

      let nickname = rawBody;
      let intentText = '';
      if (splitMatch && splitMatch.index !== undefined) {
        nickname = rawBody.slice(0, splitMatch.index).replace(/[,，:：\s]+$/, '').trim();
        intentText = rawBody.slice(splitMatch.index).trim();
      }
      if (!nickname) nickname = `会员${rowMatch[1]}`;

      // Parse clauses: check if multiple theme-prefixed clauses each have their own time
      const clauseMarkerRegex = new RegExp(`(?=(?:主题\\s*[1-9①②③④⑤⑥⑦⑧⑨]|[1-9]\\uFE0F?\\u20E3|[①②③④⑤⑥⑦⑧⑨]${titleAlts.length ? '|' + titleAlts.join('|') : ''}))`, 'g');
      const rawClauses = intentText ? intentText.split(clauseMarkerRegex).map(s => s.trim()).filter(Boolean) : [];
      const clauseChoices = [];

      if (rawClauses.length > 1 && rawClauses.every(c => extractTimeSlotsFromSegment(c).length > 0 && findMentionedThemes(c, themes).length > 0)) {
        for (const c of rawClauses) {
          const cThemes = findMentionedThemes(c, themes);
          const cTimes = extractTimeSlotsFromSegment(c);
          for (const ti of cThemes) {
            for (const ts of cTimes) {
              clauseChoices.push({ themeIndex: ti, weekday: ts.weekday, time: ts.time });
            }
          }
        }
      } else {
        const allTimes = extractTimeSlotsFromSegment(intentText);
        const allThemes = findMentionedThemes(intentText, themes);
        const targetThemes = allThemes.length > 0 ? allThemes : [null];
        for (const ti of targetThemes) {
          for (const ts of allTimes) {
            clauseChoices.push({ themeIndex: ti, weekday: ts.weekday, time: ts.time });
          }
        }
      }

      const priorityNoteMatch = intentText.match(/主题\s*[1-9]\s*优先于\s*[1-9]/);
      const note = priorityNoteMatch ? priorityNoteMatch[0].replace(/\s+/g, '') : '';

      memberRows.push({
        tempId: `pm_${memberRows.length + 1}`,
        nickname,
        choices: clauseChoices,
        note,
        warnings: []
      });
    });

    // Aggregate time statistics by (weekday, time)
    const timeStatMap = new Map();
    for (const mr of memberRows) {
      const seenForMember = new Set();
      for (const ch of mr.choices) {
        const key = `${ch.weekday}_${ch.time}`;
        if (!timeStatMap.has(key)) {
          timeStatMap.set(key, { weekday: ch.weekday, time: ch.time, count: 0, memberNames: [], themeVotes: new Map() });
        }
        const st = timeStatMap.get(key);
        if (!seenForMember.has(key)) {
          seenForMember.add(key);
          st.count++;
          st.memberNames.push(mr.nickname);
        }
        if (ch.themeIndex !== null) {
          st.themeVotes.set(ch.themeIndex, (st.themeVotes.get(ch.themeIndex) || 0) + 1);
        }
      }
    }

    const timeStats = Array.from(timeStatMap.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      if (a.weekday !== b.weekday) return a.weekday - b.weekday;
      return a.time.localeCompare(b.time);
    });

    // Synthesize candidate courses by (resolvedThemeIndex, weekday, time)
    const slotBucketMap = new Map();
    for (const mr of memberRows) {
      const seenBucket = new Set();
      for (const ch of mr.choices) {
        let resolvedTheme = ch.themeIndex;
        if (resolvedTheme === null) {
          const tStat = timeStatMap.get(`${ch.weekday}_${ch.time}`);
          if (tStat && tStat.themeVotes.size > 0) {
            resolvedTheme = Array.from(tStat.themeVotes.entries()).sort((a, b) => b[1] - a[1])[0][0];
          } else {
            resolvedTheme = themes[0]?.index || 1;
          }
        }
        const bKey = `${resolvedTheme}_${ch.weekday}_${ch.time}`;
        if (!slotBucketMap.has(bKey)) {
          slotBucketMap.set(bKey, { themeIndex: resolvedTheme, weekday: ch.weekday, time: ch.time, votes: 0 });
        }
        if (!seenBucket.has(bKey)) {
          seenBucket.add(bKey);
          slotBucketMap.get(bKey).votes++;
        }
      }
    }

    const sortedBuckets = Array.from(slotBucketMap.values()).sort((a, b) => {
      if (b.votes !== a.votes) return b.votes - a.votes;
      if (a.weekday !== b.weekday) return a.weekday - b.weekday;
      return a.time.localeCompare(b.time);
    });

    const activeCourses = sortedBuckets.map((b, i) => {
      const th = themes.find(t => t.index === b.themeIndex);
      return {
        id: `s${i + 1}`,
        index: i + 1,
        themeIndex: b.themeIndex,
        weekday: b.weekday,
        time: b.time,
        title: th ? th.title : `主题${b.themeIndex}`,
        note: `${b.votes}人意向`,
        minCap: appState.defaultMinCap,
        maxCap: appState.defaultMaxCap
      };
    });

    const parsedMembers = memberRows.map(mr => {
      const matchedIds = [];
      for (const ch of mr.choices) {
        const candidates = activeCourses.filter(c =>
          c.weekday === ch.weekday &&
          c.time === ch.time &&
          (ch.themeIndex === null || c.themeIndex === ch.themeIndex)
        );
        for (const c of candidates) {
          if (!matchedIds.includes(c.id)) matchedIds.push(c.id);
        }
      }
      const warnings = [];
      if (mr.note) warnings.push(`备注：${mr.note}`);
      if (matchedIds.length === 0) warnings.push('未识别到时间或主题，请手动点选');
      return {
        tempId: mr.tempId,
        nickname: mr.nickname,
        mustSlots: [],
        availSlots: matchedIds,
        topicPrefs: [...new Set(mr.choices.map(ch => ch.themeIndex).filter(ti => ti !== null).map(ti => `th_${ti}`))],
        customTimes: mr.choices.reduce((acc, ch) => {
          if (!acc.some(x => x.weekday === ch.weekday && x.time === ch.time)) {
            acc.push({ weekday: ch.weekday, time: ch.time });
          }
          return acc;
        }, []),
        targetMode: matchedIds.length > 1 ? 'exact:1' : 'all',
        note: mr.note,
        warnings
      };
    });

    return {
      mode: 'topic_time',
      hasParsedCourses: activeCourses.length > 0,
      themes,
      timeStats,
      activeCourses,
      members: parsedMembers,
      globalWarnings: []
    };
  }

  function parseSolitaireText(rawText) {
    const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const weekdayMap = { '周一': 1, '周二': 2, '周三': 3, '周四': 4, '周五': 5, '周六': 6, '周日': 7, '周天': 7, '星期一': 1, '星期二': 2, '星期三': 3, '星期四': 4, '星期五': 5, '星期六': 6, '星期日': 7, '星期天': 7 };
    const circledNums = { '①': 1, '②': 2, '③': 3, '④': 4, '⑤': 5, '⑥': 6, '⑦': 7, '⑧': 8, '⑨': 9 };

    const parsedCourses = [];
    const courseLineIndices = new Set();

    lines.forEach((line, lineIdx) => {
      if (/^例[\s:：]/.test(line)) return;

      let idx = null;
      let rest = '';

      const keycapMatch = line.match(/^([1-9])\uFE0F?\u20E3\s*(.+)$/);
      const circledMatch = !keycapMatch && line.match(/^([①②③④⑤⑥⑦⑧⑨])\s*(.+)$/);
      const numMatch = !keycapMatch && !circledMatch && line.match(/^(?:[（(](\d{1,2})[）)]|(\d{1,2})[.、)）])\s*(.+)$/);
      const plainDayMatch = !keycapMatch && !circledMatch && !numMatch && line.match(/^((?:周[一二三四五六日天]|星期[一二三四五六日天]).+)$/);

      const hasWeekday = /(?:周[一二三四五六日天]|星期[一二三四五六日天])/.test(line);
      const hasTime = /\d{1,2}[:.：]\d{2}/.test(line);

      if (keycapMatch) {
        idx = parseInt(keycapMatch[1], 10);
        rest = keycapMatch[2].trim();
      } else if (circledMatch && (hasWeekday || hasTime)) {
        idx = circledNums[circledMatch[1]];
        rest = circledMatch[2].trim();
      } else if (numMatch) {
        const candidateIdx = parseInt(numMatch[1] || numMatch[2], 10);
        const candidateRest = (numMatch[3] || '').trim();
        // Distinguish course line (contains weekday + time or starts with weekday) from member row
        if (hasWeekday && (hasTime || /^(?:周[一二三四五六日天]|星期[一二三四五六日天])/.test(candidateRest))) {
          idx = candidateIdx;
          rest = candidateRest;
        }
      } else if (plainDayMatch && (hasTime || /[班课]|专项|调整/.test(line))) {
        idx = parsedCourses.length + 1;
        rest = plainDayMatch[1].trim();
      }

      if (idx === null || !rest) return;
      if (parsedCourses.some(c => c.index === idx)) {
        idx = parsedCourses.reduce((mx, c) => Math.max(mx, c.index), 0) + 1;
      }
      courseLineIndices.add(lineIdx);

      let weekday = idx <= 7 ? idx : 1;
      for (const [wLabel, wNum] of Object.entries(weekdayMap)) {
        if (rest.includes(wLabel)) {
          weekday = wNum;
          break;
        }
      }

      const timeMatch = rest.match(/(\d{1,2})[:.：](\d{2})/);
      const time = timeMatch
        ? `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}`
        : '20:00';

      let note = '';
      const arrowSplit = rest.split(/👉/);
      if (arrowSplit.length > 1) {
        note = arrowSplit.slice(1).join(' ').trim();
        rest = arrowSplit[0].trim();
      }
      const parenMatch = rest.match(/[（(]([^）)]+)[）)]/);
      if (parenMatch) {
        note = note ? `${note}；${parenMatch[1]}` : parenMatch[1];
        rest = rest.replace(/[（(][^）)]+[）)]/g, '').trim();
      }

      let title = rest
        .replace(/(?:周|星期)[一二三四五六日天][早中晚上下午]*/g, '')
        .replace(/\d{1,2}[:.：]\d{2}\s*班?/g, '')
        .replace(/^班+/, '')
        .trim();
      if (!title) title = '团课小班';
      if (note.length > 26) note = note.slice(0, 26) + '…';

      parsedCourses.push({
        id: `s${idx}`,
        index: idx,
        weekday,
        time,
        title,
        note,
        minCap: appState.defaultMinCap,
        maxCap: appState.defaultMaxCap
      });
    });

    if (parsedCourses.length === 0) {
      const { themes, themeLineIndices } = extractThemesFromLines(lines);
      const hasMemberTimes = lines.some(l => /^\d{1,3}[.、]\s*/.test(l) && /(?:周|星期)[一二三四五六日天]/.test(l));
      if (themes.length > 0 || hasMemberTimes) {
        const effectiveThemes = themes.length > 0 ? themes : [{ index: 1, title: '团课小班' }];
        return parseTopicTimeSolitaire(lines, effectiveThemes, themeLineIndices);
      }
    }

    const activeCourses = parsedCourses.length > 0
      ? parsedCourses.map(c => ({ ...c }))
      : appState.slots.map(c => ({ ...c }));
    const validIndices = new Set(activeCourses.map(c => c.index));

    const parsedMembers = [];
    lines.forEach((line, lineIdx) => {
      if (courseLineIndices.has(lineIdx)) return;
      if (/^例[\s:：]/.test(line)) return;
      const rowMatch = line.match(/^(\d{1,3})[.、]\s*(.+)$/);
      if (!rowMatch) return;

      let rawBody = rowMatch[2].trim();
      let norm = rawBody
        .replace(/([1-9])\uFE0F?\u20E3/g, ' $1 ')
        .replace(/➕/g, '+')
        .replace(/\s+/g, ' ')
        .trim();

      let note = '';
      const tailNoteMatch = norm.match(/^(.*?\d(?:\s*[+.,、/]\s*\d|\s+\d)*)\s+([\u4e00-\u9fff].*)$/);
      if (tailNoteMatch) {
        norm = tailNoteMatch[1].trim();
        note = tailNoteMatch[2].trim();
      }

      let nickname = '';
      let selectionExpr = '';

      const tokens = norm.split(/\s+/);
      let cut = tokens.length;
      while (cut > 0 && /^\d+(?:[+.,、/]\d+)*$/.test(tokens[cut - 1])) {
        cut--;
      }
      if (cut < tokens.length && cut > 0) {
        nickname = tokens.slice(0, cut).join(' ').trim();
        selectionExpr = tokens.slice(cut).join(' ');
      } else {
        const glued = norm.match(/^(.*?)(\d+(?:[+.,、/]\d+)*)$/);
        if (glued && glued[1].trim()) {
          nickname = glued[1].trim();
          selectionExpr = glued[2];
        } else {
          nickname = norm;
        }
      }

      const nums = [];
      const digitMatches = selectionExpr.match(/\d+/g) || [];
      for (const d of digitMatches) {
        const val = parseInt(d, 10);
        if (validIndices.has(val)) {
          if (!nums.includes(val)) nums.push(val);
        } else if (d.length > 1) {
          for (const ch of d) {
            const sub = parseInt(ch, 10);
            if (validIndices.has(sub) && !nums.includes(sub)) nums.push(sub);
          }
        }
      }

      const availSlotIds = nums.map(n => {
        const found = activeCourses.find(c => c.index === n);
        return found ? found.id : null;
      }).filter(Boolean);

      parsedMembers.push({
        tempId: `pm_${parsedMembers.length + 1}`,
        nickname: nickname || `会员${rowMatch[1]}`,
        mustSlots: [],
        availSlots: availSlotIds,
        targetMode: 'all',
        note,
        warnings: []
      });
    });

    const nameCounts = new Map();
    for (const pm of parsedMembers) {
      const k = pm.nickname.trim().toLowerCase();
      nameCounts.set(k, (nameCounts.get(k) || 0) + 1);
    }
    const globalWarnings = [];
    const seenDup = new Set();
    for (const pm of parsedMembers) {
      const k = pm.nickname.trim().toLowerCase();
      if ((nameCounts.get(k) || 0) > 1) {
        pm.warnings.push('同昵称重复接龙，建议核对或合并');
        if (!seenDup.has(k)) {
          seenDup.add(k);
          globalWarnings.push(`发现「${pm.nickname}」在接龙中出现了 ${nameCounts.get(k)} 次，已标黄提醒核对。`);
        }
      }
      if (pm.note) {
        pm.warnings.push(`备注：${pm.note}`);
      }
      if (pm.availSlots.length === 0) {
        pm.warnings.push('未识别到有效课程编号，请手动点选');
      }
    }

    return {
      mode: 'fixed_slots',
      hasParsedCourses: parsedCourses.length > 0,
      activeCourses,
      members: parsedMembers,
      globalWarnings
    };
  }

  async function parseSolitaireWithAI(rawText) {
    const baseUrl = document.getElementById('ai-base-url').value.trim().replace(/\/+$/, '');
    const model = document.getElementById('ai-model').value.trim() || 'gpt-4o-mini';
    const apiKey = document.getElementById('ai-api-key').value.trim();

    if (!baseUrl || !apiKey) {
      showToast('未填写 API Key，已改用本地智能规则识别');
      return parseSolitaireText(rawText);
    }

    const prompt = `请解析以下微信普拉提团课接龙文本，输出严格 JSON（不要 markdown 代码块）：
{
  "courses": [{"index":1,"weekday":1,"time":"19:30","title":"核心基础班","note":""}],
  "members": [{"nickname":"小鹿","availIndices":[1,4],"mustIndices":[],"targetMode":"all","note":""}]
}
规则：
1. 如果是“固定课表接龙”（老师已给出星期与时间），直接提取 courses 和每位会员的 availIndices。
2. 如果是“先定主题、会员自填时间接龙”（如只有 主题1 基础核心训练、主题2 肩背体态舒展，会员写 周二晚上8点 等），请先统计会员意向时间与主题，按意向人数从高到低汇总出候选 courses，再把每位会员的 availIndices 映射到对应的候选 course（若会员列出多个备选时间，targetMode 设为 "exact:1"）。
3. 默认将多选（如 2➕3、3.5、1+2）解析为 targetMode="all"（所选都想上）。
4. 如明确写了“只上一节”“二选一”，targetMode 为 "exact:1"。
5. 如写了类似“除了周四都可以”“主题1优先于2”等说明，请准确映射并保留 note。
接龙原文：
${rawText}`;

    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content || '';
    const jsonText = content.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const aiResult = JSON.parse(jsonText);

    const courses = (aiResult.courses || []).map(c => ({
      id: `s${c.index}`,
      index: c.index,
      weekday: c.weekday || 1,
      time: c.time || '20:00',
      title: c.title || '团课',
      note: c.note || '',
      minCap: appState.defaultMinCap,
      maxCap: appState.defaultMaxCap
    }));
    const activeCourses = courses.length > 0 ? courses : appState.slots.map(c => ({ ...c }));

    const members = (aiResult.members || []).map((m, i) => ({
      tempId: `pm_ai_${i + 1}`,
      nickname: m.nickname || `会员${i + 1}`,
      mustSlots: (m.mustIndices || []).map(idx => activeCourses.find(c => c.index === idx)?.id).filter(Boolean),
      availSlots: (m.availIndices || []).map(idx => activeCourses.find(c => c.index === idx)?.id).filter(Boolean),
      targetMode: m.targetMode || 'all',
      note: m.note || '',
      warnings: m.note ? [`备注：${m.note}`] : []
    }));

    return { hasParsedCourses: courses.length > 0, activeCourses, members, globalWarnings: [] };
  }

  // ---------- Rendering ----------
  function renderAll() {
    renderRail();
    renderHeader();
    renderBoard();
    renderPool();
    renderH5Preview();
    if (tourActive) requestAnimationFrame(updateTourSpotlights);
  }

  function renderPeriodSelector() {
    const wrap = document.getElementById('rail-period-select');
    if (!wrap) return;
    wrap.innerHTML = '';

    if (!IS_HTTP_SERVER || !currentTeacher) {
      wrap.innerHTML = `<div class="config-hint" style="padding:2px 4px;">本地预览模式</div>`;
      return;
    }

    if (teacherSchedules.length === 0) {
      wrap.innerHTML = `<div class="config-hint" style="padding:2px 4px;">暂无期次</div>`;
      return;
    }

    const opts = teacherSchedules.map(s => ({
      value: s.id,
      label: `${s.title}${s.finalized ? '（已定稿）' : ''}`
    }));

    const sel = createCustomSelect({
      options: opts,
      value: appState.id || teacherSchedules[0].id,
      compact: true,
      ariaLabel: '切换排课期次',
      onChange: async (nextId) => {
        if (tourActive) {
          showToast('请先完成或跳过教学引导再切换期次');
          return;
        }
        try {
          const res = await api(`/api/schedules/${encodeURIComponent(nextId)}`);
          appState = res.schedule;
          h5Selection = {};
          h5DesiredCount = 0;
          renderAll();
          showToast(`已切换到「${appState.title}」`);
        } catch (err) {
          showToast(err.message);
        }
      }
    });
    wrap.appendChild(sel.el);
  }

  function renderRail() {
    renderPeriodSelector();
    document.getElementById('cfg-default-min').textContent = appState.defaultMinCap;
    document.getElementById('cfg-default-max').textContent = appState.defaultMaxCap;

    const isTopic = appState.mode === 'topic';
    document.querySelectorAll('#schedule-mode-switch .mode-switch-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.mode === (isTopic ? 'topic' : 'fixed'));
    });

    const listEl = document.getElementById('rail-slot-list');
    listEl.innerHTML = '';

    if (isTopic) {
      const themes = appState.themes || [];
      if (themes.length === 0) {
        listEl.innerHTML = `<div class="config-hint" style="padding:4px;">暂无主题，请在右侧看板添加</div>`;
        return;
      }
      const activeMembers = getActiveMembers();
      themes.forEach((th, idx) => {
        const cnt = activeMembers.filter(m =>
          (m.topicPrefs || []).includes(th.id) ||
          (m.customTimes || []).some(ct => (ct.themeIds || []).includes(th.id))
        ).length;
        const row = document.createElement('div');
        row.className = 'slot-mini-item';
        row.innerHTML = `
          <span class="slot-mini-left">
            <i class="dot dot-sage"></i>
            <span class="slot-mini-name">主题${idx + 1} · ${escapeHtml(th.title)}</span>
          </span>
          <span class="slot-mini-count">${cnt}人</span>
        `;
        listEl.appendChild(row);
      });
      return;
    }

    const slotCounts = new Map(appState.slots.map(s => [s.id, 0]));
    for (const a of appState.assignments) {
      slotCounts.set(a.slotId, (slotCounts.get(a.slotId) || 0) + 1);
    }

    if (appState.slots.length === 0) {
      listEl.innerHTML = `<div class="config-hint" style="padding:4px;">暂无课程，点「＋加课」或导入接龙</div>`;
      return;
    }

    for (const slot of sortSlots(appState.slots)) {
      const cnt = slotCounts.get(slot.id) || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-mini-item';
      btn.innerHTML = `
        <span class="slot-mini-left">
          <i class="dot ${cnt >= slot.minCap ? (cnt > slot.maxCap ? 'dot-rose' : 'dot-sage') : (cnt > 0 ? 'dot-amber' : 'dot-mist')}"></i>
          <span class="slot-mini-name">${WEEKDAYS[slot.weekday]} ${slot.time} ${escapeHtml(slot.title)}</span>
        </span>
        <span class="slot-mini-count">${cnt}/${slot.maxCap}</span>
      `;
      btn.addEventListener('click', () => openSlotDialog(slot.id));
      listEl.appendChild(btn);
    }
  }

  function renderHeader() {
    document.getElementById('schedule-title-input').value = appState.title;
    const badge = document.getElementById('finalize-badge');
    const finalizeBtn = document.getElementById('btn-toggle-finalize');
    if (appState.finalized) {
      badge.textContent = '已定稿锁定';
      badge.classList.add('is-finalized');
      finalizeBtn.textContent = '🔓 取消定稿';
      finalizeBtn.classList.add('is-active-lock');
    } else {
      badge.textContent = '排课调剂中';
      badge.classList.remove('is-finalized');
      finalizeBtn.textContent = '定稿锁定';
      finalizeBtn.classList.remove('is-active-lock');
    }

    const isTopic = appState.mode === 'topic';
    if (isTopic) {
      const themesCount = (appState.themes || []).length;
      const activeMembers = getActiveMembers();
      const timeBuckets = new Set();
      activeMembers.forEach(m => (m.customTimes || []).forEach(ct => timeBuckets.add(`${ct.weekday}_${ct.time}`)));
      document.getElementById('peace-stats-text').innerHTML =
        `主题征集中 · 已设 <strong>${themesCount}</strong> 个主题 · 已收集 <strong>${activeMembers.length}</strong> 位会员 · 汇总 <strong>${timeBuckets.size}</strong> 个意向时段`;
      document.getElementById('peace-fill').style.width = activeMembers.length > 0 ? '100%' : '0%';
      return;
    }

    const slotCounts = new Map(appState.slots.map(s => [s.id, 0]));
    for (const a of appState.assignments) {
      slotCounts.set(a.slotId, (slotCounts.get(a.slotId) || 0) + 1);
    }

    const totalSlots = appState.slots.length;
    const activeSlots = appState.slots.filter(s => (slotCounts.get(s.id) || 0) > 0);
    const formedSlots = appState.slots.filter(s => (slotCounts.get(s.id) || 0) >= s.minCap);

    let desiredTotal = 0;
    let satisfiedTotal = 0;
    for (const m of getActiveMembers()) {
      const bounds = getTargetBounds(m);
      const got = appState.assignments.filter(a => a.memberId === m.id).length;
      desiredTotal += bounds.max;
      satisfiedTotal += Math.min(got, bounds.max);
    }

    const pct = activeSlots.length > 0 ? Math.round((formedSlots.length / activeSlots.length) * 100) : 0;
    document.getElementById('peace-stats-text').innerHTML =
      `开课 <strong>${totalSlots}</strong> 节 · 已成班 <strong>${formedSlots.length} / ${activeSlots.length || totalSlots}</strong> 节 · 已满足 <strong>${satisfiedTotal}/${desiredTotal}</strong> 人次`;
    document.getElementById('peace-fill').style.width = `${pct}%`;
  }

  function getThemesForCustomTime(member, ct, themes) {
    if (Array.isArray(ct.themeIds) && ct.themeIds.length > 0) return ct.themeIds;
    if (Array.isArray(member.topicPrefs) && member.topicPrefs.length > 0) return member.topicPrefs;
    return [themes[0]?.id || 'th_default'];
  }

  function buildSlotsFromTopicVotes(onlyKeys = null) {
    const themes = appState.themes || [];
    const activeMembers = getActiveMembers();
    const bucketMap = new Map();

    for (const m of activeMembers) {
      for (const ct of (m.customTimes || [])) {
        const timeKey = `${ct.weekday}_${ct.time}`;
        if (onlyKeys && !onlyKeys.has(timeKey)) continue;
        const prefs = getThemesForCustomTime(m, ct, themes);
        for (const tid of prefs) {
          const bKey = `${tid}__${timeKey}`;
          if (!bucketMap.has(bKey)) {
            bucketMap.set(bKey, { themeId: tid, weekday: ct.weekday, time: ct.time, votes: 0 });
          }
          bucketMap.get(bKey).votes++;
        }
      }
    }

    const buckets = Array.from(bucketMap.values()).sort((a, b) => b.votes - a.votes || a.weekday - b.weekday || a.time.localeCompare(b.time));
    if (buckets.length === 0) return false;

    const existingKeys = new Set(appState.slots.map(s => `${s.title}__${s.weekday}_${s.time}`));
    let nextIdx = appState.slots.reduce((mx, s) => Math.max(mx, s.index || 0), 0);

    for (const b of buckets) {
      const th = themes.find(t => t.id === b.themeId);
      const title = th ? th.title : '团课小班';
      const sig = `${title}__${b.weekday}_${b.time}`;
      if (existingKeys.has(sig)) continue;
      existingKeys.add(sig);
      nextIdx++;
      appState.slots.push({
        id: `sl_${Date.now()}_${nextIdx}`,
        index: nextIdx,
        weekday: b.weekday,
        time: b.time,
        title,
        note: `${b.votes}人意向`,
        minCap: appState.defaultMinCap,
        maxCap: appState.defaultMaxCap
      });
    }

    for (const m of activeMembers) {
      const cts = m.customTimes || [];
      if (cts.length === 0) continue;
      const matched = [];
      for (const s of appState.slots) {
        const matchingCt = cts.find(ct => ct.weekday === s.weekday && ct.time === s.time);
        if (!matchingCt) continue;
        const effectivePrefs = (matchingCt.themeIds && matchingCt.themeIds.length > 0)
          ? matchingCt.themeIds
          : (m.topicPrefs || []);
        if (effectivePrefs.length === 0) {
          matched.push(s.id);
        } else {
          const matchedTheme = themes.find(t => t.title === s.title);
          if (!matchedTheme || effectivePrefs.includes(matchedTheme.id)) {
            matched.push(s.id);
          }
        }
      }
      if (matched.length > 0) {
        m.availSlots = [...new Set([...(m.availSlots || []), ...matched])];
        if (!m.targetMode || m.targetMode === 'all') {
          m.targetMode = matched.length > 1 ? 'exact:1' : 'all';
        }
      }
    }

    appState.mode = 'fixed';
    appState.assignments = solveSchedule(appState, true);
    saveState();
    renderAll();
    return true;
  }

  function renderTopicBoard() {
    const board = document.getElementById('topic-board');
    if (!board) return;
    if (!Array.isArray(appState.themes)) appState.themes = [];
    const themes = appState.themes;
    const activeMembers = getActiveMembers();

    const timeMap = new Map();
    for (const m of activeMembers) {
      const seenT = new Set();
      for (const ct of (m.customTimes || [])) {
        const k = `${ct.weekday}_${ct.time}`;
        if (!timeMap.has(k)) {
          timeMap.set(k, { key: k, weekday: ct.weekday, time: ct.time, members: [], themeCounts: new Map() });
        }
        const entry = timeMap.get(k);
        if (!seenT.has(k)) {
          seenT.add(k);
          entry.members.push(m);
          const prefs = (ct.themeIds && ct.themeIds.length > 0) ? ct.themeIds : (m.topicPrefs || []);
          if (prefs.length === 0) {
            entry.themeCounts.set('不限主题', (entry.themeCounts.get('不限主题') || 0) + 1);
          } else {
            prefs.forEach(tid => {
              const th = themes.find(t => t.id === tid);
              const label = th ? th.title : tid;
              entry.themeCounts.set(label, (entry.themeCounts.get(label) || 0) + 1);
            });
          }
        }
      }
    }
    const votes = Array.from(timeMap.values()).sort((a, b) => b.members.length - a.members.length || a.weekday - b.weekday || a.time.localeCompare(b.time));
    const topVotes = votes[0]?.members.length || 0;

    board.innerHTML = `
      <div class="topic-banner">
        <div>
          <h2>🌱 主题征集模式（先定主题，收集会员有空时间）</h2>
          <p>设置本期主题后点击右上角「🔗 复制填表链接」发微信群；会员自选主题并填写有空时间，人数够了即可一键生成固定课表。</p>
        </div>
        <button type="button" class="primary-btn" id="btn-topic-generate-all" ${votes.length === 0 ? 'disabled' : ''}>✨ 按热门时段生成课表并排课</button>
      </div>
      <div class="topic-panel-grid">
        <div class="topic-card">
          <div class="topic-card-head">
            <h3>1. 本期征集主题（${themes.length}）</h3>
          </div>
          <div class="topic-theme-list" id="topic-theme-list"></div>
          <form class="topic-add-form" id="topic-add-form">
            <input type="text" id="topic-new-title" placeholder="输入新主题，如：基础核心训练" maxlength="30">
            <button type="submit" class="tool-btn is-accent">＋添加</button>
          </form>
        </div>
        <div class="topic-card">
          <div class="topic-card-head">
            <h3>2. 会员意向时间统计（${votes.length} 个时段）</h3>
          </div>
          <div class="topic-vote-list" id="topic-vote-list"></div>
        </div>
      </div>
    `;

    board.querySelector('#btn-topic-generate-all').addEventListener('click', () => {
      if (buildSlotsFromTopicVotes(null)) {
        showToast('已按会员意向时间生成固定课表并完成自动排课');
      }
    });

    const themeListEl = board.querySelector('#topic-theme-list');
    if (themes.length === 0) {
      themeListEl.innerHTML = `<div class="slot-empty-hint">请先在下方添加本期课程主题（如：基础核心训练、肩背体态舒展）</div>`;
    } else {
      themes.forEach((th, idx) => {
        const cnt = activeMembers.filter(m =>
          (m.topicPrefs || []).includes(th.id) ||
          (m.customTimes || []).some(ct => (ct.themeIds || []).includes(th.id))
        ).length;
        const row = document.createElement('div');
        row.className = 'topic-theme-row';
        row.innerHTML = `
          <span class="topic-theme-idx">${idx + 1}</span>
          <div class="topic-theme-meta">
            <input type="text" class="topic-theme-input" value="${escapeAttr(th.title)}">
            <span class="topic-theme-count">已有 ${cnt} 位会员选择此主题</span>
          </div>
          <button type="button" class="danger-text-btn">删除</button>
        `;
        const inp = row.querySelector('.topic-theme-input');
        inp.addEventListener('change', () => {
          th.title = inp.value.trim() || th.title;
          saveState();
          renderRail();
          renderH5Preview();
        });
        row.querySelector('.danger-text-btn').addEventListener('click', () => {
          appState.themes = appState.themes.filter(x => x.id !== th.id);
          saveState();
          renderAll();
        });
        themeListEl.appendChild(row);
      });
    }

    board.querySelector('#topic-add-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = board.querySelector('#topic-new-title');
      const title = inp.value.trim();
      if (!title) return;
      appState.themes.push({
        id: `th_${Date.now()}_${appState.themes.length + 1}`,
        index: appState.themes.length + 1,
        title,
        note: ''
      });
      saveState();
      renderAll();
    });

    const voteListEl = board.querySelector('#topic-vote-list');
    if (votes.length === 0) {
      voteListEl.innerHTML = `<div class="slot-empty-hint">暂无会员填报时间；可复制上方填表链接发群里，或直接「导入微信接龙」。</div>`;
    } else {
      for (const v of votes) {
        const isTop = v.members.length === topVotes && topVotes > 0;
        const breakdown = Array.from(v.themeCounts.entries()).map(([name, c]) => `${name} ${c}人`).join(' · ');
        const card = document.createElement('div');
        card.className = `topic-vote-card${isTop ? ' is-top' : ''}`;
        card.innerHTML = `
          <div class="topic-vote-top">
            <div>
              <span class="topic-vote-time">${WEEKDAYS[v.weekday]} ${escapeHtml(v.time)}</span>
              <span class="time-stat-count" style="margin-left:6px;">${v.members.length}人有空</span>
              <div class="directory-meta" style="margin-top:3px;">${escapeHtml(breakdown)}</div>
            </div>
            <button type="button" class="tool-btn is-accent">设为开班时段并排课</button>
          </div>
          <div class="topic-vote-members">
            ${v.members.map(m => `<span class="topic-member-chip">${escapeHtml(m.nickname)}${m.note ? `（${escapeHtml(m.note)}）` : ''}</span>`).join('')}
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (buildSlotsFromTopicVotes(new Set([v.key]))) {
            showToast(`已将 ${WEEKDAYS[v.weekday]} ${v.time} 设为开班时段并切换至排课台`);
          }
        });
        voteListEl.appendChild(card);
      }
    }
  }

  function renderBoard() {
    const toolbar = document.getElementById('board-toolbar');
    const grid = document.getElementById('week-grid');
    const topicBoard = document.getElementById('topic-board');

    if (appState.mode === 'topic') {
      if (toolbar) toolbar.hidden = true;
      grid.style.display = 'none';
      if (topicBoard) {
        topicBoard.hidden = false;
        renderTopicBoard();
      }
      return;
    }

    if (toolbar) toolbar.hidden = false;
    if (topicBoard) topicBoard.hidden = true;
    grid.innerHTML = '';

    if (appState.slots.length === 0) {
      grid.style.display = 'block';
      grid.innerHTML = `
        <div class="empty-board-state">
          <div class="empty-board-icon">🌿</div>
          <h3>当前课表还是空的</h3>
          <p>你可以直接粘贴微信群里的「#接龙」自动生成课程与会员名单，或者手动添加本周开设的课程时段。</p>
          <div class="empty-board-actions">
            <button type="button" class="primary-btn" id="empty-btn-import">＋ 导入微信接龙</button>
            <button type="button" class="ghost-btn" id="empty-btn-add-slot">＋ 手动新增课程</button>
          </div>
        </div>
      `;
      document.getElementById('empty-btn-import').addEventListener('click', () => openDialog('dialog-import'));
      document.getElementById('empty-btn-add-slot').addEventListener('click', () => openSlotDialog(null));
      return;
    }

    grid.style.display = 'grid';
    const dupSet = getDuplicateNicknameSet(appState.members);
    const grouped = new Map();
    for (const s of sortSlots(appState.slots)) {
      if (!grouped.has(s.weekday)) grouped.set(s.weekday, []);
      grouped.get(s.weekday).push(s);
    }

    for (const [weekday, daySlots] of grouped.entries()) {
      const col = document.createElement('div');
      col.className = 'day-column';
      col.innerHTML = `
        <div class="day-col-header">
          <span class="day-col-title">${WEEKDAYS[weekday]}</span>
          <span class="day-col-meta">${daySlots.length} 节课程</span>
        </div>
      `;

      for (const slot of daySlots) {
        const assigns = appState.assignments.filter(a => a.slotId === slot.id);
        const cnt = assigns.length;
        let statusClass = '';
        let statusLabel = '暂无报名';
        let statusTone = 'empty';

        if (cnt > slot.maxCap) {
          statusClass = 'is-over';
          statusLabel = `超上限 ${cnt - slot.maxCap} 人`;
          statusTone = 'over';
        } else if (cnt >= slot.minCap) {
          statusClass = 'is-formed';
          statusLabel = cnt === slot.maxCap ? '已满班 ✓' : '已成班 ✓';
          statusTone = 'formed';
        } else if (cnt > 0) {
          statusClass = 'is-short';
          statusLabel = `差 ${slot.minCap - cnt} 人成班`;
          statusTone = 'short';
        }

        const card = document.createElement('div');
        card.className = `slot-card ${statusClass}`;
        card.dataset.slotId = slot.id;

        card.innerHTML = `
          <div class="slot-capsule-bar" aria-hidden="true"></div>
          <div class="slot-head">
            <div class="slot-title-wrap">
              <span class="slot-idx-badge">${slot.index}</span>
              <div>
                <div class="slot-time-line">${slot.time} · <span class="slot-course-name">${escapeHtml(slot.title)}</span></div>
                ${slot.note ? `<div class="slot-note-text">${escapeHtml(slot.note)}</div>` : ''}
              </div>
            </div>
            <button type="button" class="slot-edit-btn" data-edit-slot="${slot.id}" title="配置该班人数与名称">⚙</button>
          </div>
          <div class="slot-cap-bar">
            <span>人数 <strong>${cnt}</strong> / ${slot.maxCap}（${slot.minCap}人开班）</span>
            <span class="cap-status-tag ${statusTone}">${statusLabel}</span>
          </div>
          <div class="drop-hint-banner" hidden></div>
          <div class="slot-members"></div>
        `;

        card.querySelector('[data-edit-slot]').addEventListener('click', () => openSlotDialog(slot.id));

        const membersContainer = card.querySelector('.slot-members');
        if (assigns.length === 0) {
          membersContainer.innerHTML = `<div class="slot-empty-hint">从右侧会员池或其它时段拖入</div>`;
        } else {
          for (const a of assigns) {
            const member = appState.members.find(m => m.id === a.memberId);
            if (!member || member.hidden) continue;
            const pref = getMemberPrefForSlot(member, slot.id);
            const pill = createMemberPill(member, {
              slotId: slot.id,
              locked: a.locked,
              pref,
              dupSet
            });
            membersContainer.appendChild(pill);
          }
        }

        col.appendChild(card);
      }

      grid.appendChild(col);
    }
  }

  function createMemberPill(member, opts) {
    const { slotId, locked, pref, dupSet, isPool = false, remainCount = 0 } = opts;
    const pill = document.createElement('div');
    let stateClass = '';
    if (isPool) stateClass = 'is-pool-pill';
    else if (pref === 'must') stateClass = 'is-must';
    else if (pref === 'none') stateClass = 'is-forced';

    pill.className = `member-pill ${stateClass}`;
    pill.dataset.memberId = member.id;
    if (slotId) pill.dataset.fromSlotId = slotId;

    const displayName = getPublicDisplayName(member, dupSet);
    const prefTag = isPool
      ? (remainCount > 0 ? `还差 ${remainCount} 节` : '未分配')
      : (pref === 'must' ? '必上' : (pref === 'none' ? '老师调剂' : '可选'));

    pill.innerHTML = `
      <div class="pill-left">
        <span class="drag-handle" title="按住拖动到其它时段">⋮⋮</span>
        <span class="pill-name" title="点击查看或修改意愿">${escapeHtml(displayName)}</span>
        <span class="pill-tag">${prefTag}</span>
      </div>
      <div class="pill-actions"></div>
    `;

    pill.querySelector('.pill-name').addEventListener('click', () => openMemberDialog(member.id));

    const handle = pill.querySelector('.drag-handle');
    handle.addEventListener('pointerdown', (e) => startDrag(e, member.id, slotId || null, pill));

    const actionsEl = pill.querySelector('.pill-actions');
    if (!isPool && slotId) {
      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = `mini-icon-btn ${locked ? 'is-locked' : ''}`;
      lockBtn.textContent = locked ? '🔒' : '🔓';
      lockBtn.title = locked ? '已锁定（重排时不移动），点击解锁' : '点击锁定此安排';
      lockBtn.addEventListener('click', () => {
        const target = appState.assignments.find(x => x.slotId === slotId && x.memberId === member.id);
        if (target) {
          target.locked = !target.locked;
          saveState();
          renderAll();
        }
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'mini-icon-btn';
      removeBtn.textContent = '×';
      removeBtn.title = '移回待排池';
      removeBtn.addEventListener('click', () => {
        appState.assignments = appState.assignments.filter(x => !(x.slotId === slotId && x.memberId === member.id));
        saveState();
        renderAll();
      });

      actionsEl.append(lockBtn, removeBtn);
    }

    return pill;
  }

  function renderPool() {
    const activeMembers = getActiveMembers();
    const hiddenMembers = appState.members.filter(m => m.hidden);
    const dupSet = getDuplicateNicknameSet(activeMembers);
    const unassignedList = document.getElementById('unassigned-list');
    const dirList = document.getElementById('all-members-list');
    const suggestionsList = document.getElementById('suggestions-list');

    const pendingMembers = [];
    for (const m of activeMembers) {
      const bounds = getTargetBounds(m);
      const got = appState.assignments.filter(a => a.memberId === m.id).length;
      if (got < bounds.max) {
        pendingMembers.push({ member: m, remain: bounds.max - got });
      }
    }

    document.getElementById('pool-count-chip').textContent = pendingMembers.length;
    document.getElementById('unassigned-count').textContent = pendingMembers.length;
    document.getElementById('all-members-count').textContent = activeMembers.length;

    unassignedList.innerHTML = '';
    if (activeMembers.length === 0) {
      unassignedList.innerHTML = `<div class="slot-empty-hint">暂无会员数据</div>`;
    } else if (pendingMembers.length === 0) {
      unassignedList.innerHTML = `<div class="slot-empty-hint">太棒了，所有会员期望节数都已排满 ✓</div>`;
    } else {
      for (const item of pendingMembers) {
        unassignedList.appendChild(createMemberPill(item.member, {
          slotId: null,
          locked: false,
          pref: 'avail',
          dupSet,
          isPool: true,
          remainCount: item.remain
        }));
      }
    }

    const suggestions = computeSuggestions();
    suggestionsList.innerHTML = '';
    if (suggestions.length === 0) {
      suggestionsList.innerHTML = `<div class="slot-empty-hint">暂无需要跨班补位的调整建议</div>`;
    } else {
      for (const sug of suggestions) {
        const card = document.createElement('div');
        card.className = `suggestion-card${tourPulseSuggestion ? ' is-pulse' : ''}`;
        card.innerHTML = `
          <div>${escapeHtml(sug.text)}</div>
          <button type="button" class="suggestion-apply-btn">一键采纳</button>
        `;
        card.querySelector('.suggestion-apply-btn').addEventListener('click', () => {
          appState.assignments = appState.assignments.filter(a => !(a.slotId === sug.fromSlotId && a.memberId === sug.memberId));
          appState.assignments.push({ slotId: sug.toSlotId, memberId: sug.memberId, locked: false, source: 'manual' });
          const wasTourSug = tourActive && tourStepIndex === 3;
          tourPulseSuggestion = false;
          saveState();
          renderAll();
          if (wasTourSug) {
            launchConfetti();
            showToast('已采纳补位建议，成功多凑成一个班！');
          } else {
            showToast('已按建议完成调剂');
          }
        });
        suggestionsList.appendChild(card);
      }
    }

    dirList.innerHTML = '';
    if (activeMembers.length === 0) {
      dirList.innerHTML = `<div class="slot-empty-hint">导入微信接龙或由会员填报后将显示在这里</div>`;
    } else {
      for (const m of activeMembers) {
        const got = appState.assignments.filter(a => a.memberId === m.id).length;
        const bounds = getTargetBounds(m);
        const isTopic = appState.mode === 'topic';
        const topicMeta = isTopic
          ? `已填 ${(m.customTimes || []).length} 个时间${(m.topicPrefs || []).length ? ` · 选 ${(m.topicPrefs || []).length} 主题` : ''}`
          : `已排 ${got}/${bounds.max} · ${formatTargetMode(m.targetMode)}`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'directory-row';
        btn.innerHTML = `
          <span><strong>${escapeHtml(m.nickname)}</strong> <span class="pill-pin">(${m.pin || '无尾号'})</span></span>
          <span class="directory-meta">${topicMeta}</span>
        `;
        btn.addEventListener('click', () => openMemberDialog(m.id));
        dirList.appendChild(btn);
      }
    }

    const hiddenBlock = document.getElementById('hidden-members-block');
    const hiddenToggleBtn = document.getElementById('btn-toggle-hidden-members');
    const hiddenCountEl = document.getElementById('hidden-members-count');
    const hiddenListEl = document.getElementById('hidden-members-list');
    if (hiddenBlock && hiddenToggleBtn && hiddenCountEl && hiddenListEl) {
      hiddenBlock.hidden = hiddenMembers.length === 0;
      hiddenCountEl.textContent = hiddenMembers.length;
      hiddenToggleBtn.setAttribute('aria-expanded', String(hiddenListOpen));
      hiddenListEl.hidden = !hiddenListOpen;
      hiddenListEl.innerHTML = '';
      for (const m of hiddenMembers) {
        const row = document.createElement('div');
        row.className = 'hidden-member-row';
        row.innerHTML = `
          <span class="hidden-member-name"><strong>${escapeHtml(m.nickname)}</strong> <span class="pill-pin">(${m.pin || '无尾号'})</span></span>
          <span class="hidden-member-actions">
            <button type="button" class="restore-btn">恢复</button>
            <button type="button" class="purge-btn">彻底删除</button>
          </span>
        `;
        row.querySelector('.restore-btn').addEventListener('click', () => {
          m.hidden = false;
          saveState();
          renderAll();
          showToast(`已恢复会员「${m.nickname}」`);
        });
        const purgeBtn = row.querySelector('.purge-btn');
        purgeBtn.addEventListener('click', () => {
          if (!purgeBtn.classList.contains('is-confirming')) {
            purgeBtn.classList.add('is-confirming');
            purgeBtn.textContent = '确认删除';
            return;
          }
          appState.members = appState.members.filter(x => x.id !== m.id);
          appState.assignments = appState.assignments.filter(a => a.memberId !== m.id);
          saveState();
          renderAll();
          showToast(`已彻底删除「${m.nickname}」`);
        });
        hiddenListEl.appendChild(row);
      }
    }
  }

  // ---------- Pointer Drag & Drop ----------
  function startDrag(event, memberId, fromSlotId, sourceEl) {
    if (event.button !== 0) return;
    event.preventDefault();
    const member = appState.members.find(m => m.id === memberId);
    if (!member) return;

    const handle = event.currentTarget;
    if (handle.setPointerCapture) {
      try { handle.setPointerCapture(event.pointerId); } catch (_) {}
    }

    const ghost = document.getElementById('drag-ghost');
    ghost.textContent = `${member.nickname}（拖动至高亮时段）`;
    ghost.hidden = false;
    ghost.style.left = `${event.clientX}px`;
    ghost.style.top = `${event.clientY}px`;

    sourceEl.classList.add('is-dragging');
    document.body.classList.add('is-dragging-member');

    const slotCounts = new Map(appState.slots.map(s => [s.id, 0]));
    for (const a of appState.assignments) {
      slotCounts.set(a.slotId, (slotCounts.get(a.slotId) || 0) + 1);
    }

    document.querySelectorAll('.slot-card').forEach(card => {
      const sid = card.dataset.slotId;
      const slot = appState.slots.find(s => s.id === sid);
      const cnt = slotCounts.get(sid) || 0;
      const pref = getMemberPrefForSlot(member, sid);
      const alreadyHere = appState.assignments.some(a => a.slotId === sid && a.memberId === memberId);
      const banner = card.querySelector('.drop-hint-banner');

      card.classList.remove('drop-avail', 'drop-must', 'drop-full', 'drop-unavail');
      if (alreadyHere && sid === fromSlotId) {
        banner.hidden = true;
        return;
      }

      banner.hidden = false;
      if (alreadyHere) {
        card.classList.add('drop-unavail');
        banner.textContent = '已在当前班级';
      } else if (pref === 'must') {
        if (cnt >= slot.maxCap) {
          card.classList.add('drop-full');
          banner.textContent = '她标了必上 · 当前已满';
        } else {
          card.classList.add('drop-must');
          banner.textContent = '拖到这里 · 她标了必上';
        }
      } else if (pref === 'avail') {
        if (cnt >= slot.maxCap) {
          card.classList.add('drop-full');
          banner.textContent = '她有空 · 已满（拖入将超上限）';
        } else {
          card.classList.add('drop-avail');
          banner.textContent = '拖到这里 · 她有空可调剂';
        }
      } else {
        card.classList.add('drop-unavail');
        banner.textContent = '她未勾选此时段';
      }
    });

    dragState = {
      pointerId: event.pointerId,
      memberId,
      fromSlotId,
      sourceEl,
      hoveredCard: null
    };

    document.addEventListener('pointermove', onDragMove);
    document.addEventListener('pointerup', onDragEnd);
    document.addEventListener('pointercancel', onDragCancel);
    document.addEventListener('keydown', onDragKeydown);
  }

  function onDragMove(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const ghost = document.getElementById('drag-ghost');
    ghost.style.left = `${event.clientX}px`;
    ghost.style.top = `${event.clientY}px`;

    const target = document.elementFromPoint(event.clientX, event.clientY);
    const card = target ? target.closest('.slot-card') : null;
    if (dragState.hoveredCard && dragState.hoveredCard !== card) {
      dragState.hoveredCard.classList.remove('is-hovered');
    }
    dragState.hoveredCard = card;
    if (card) card.classList.add('is-hovered');
  }

  function cleanupDrag() {
    if (!dragState) return;
    dragState.sourceEl.classList.remove('is-dragging');
    if (dragState.hoveredCard) dragState.hoveredCard.classList.remove('is-hovered');
    document.body.classList.remove('is-dragging-member');
    document.getElementById('drag-ghost').hidden = true;

    document.querySelectorAll('.slot-card').forEach(card => {
      card.classList.remove('drop-avail', 'drop-must', 'drop-full', 'drop-unavail', 'is-hovered');
      const b = card.querySelector('.drop-hint-banner');
      if (b) b.hidden = true;
    });

    document.removeEventListener('pointermove', onDragMove);
    document.removeEventListener('pointerup', onDragEnd);
    document.removeEventListener('pointercancel', onDragCancel);
    document.removeEventListener('keydown', onDragKeydown);
    dragState = null;
  }

  function onDragKeydown(event) {
    if (event.key === 'Escape') {
      cleanupDrag();
      showToast('已取消拖动');
    }
  }

  function onDragCancel(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    cleanupDrag();
  }

  function onDragEnd(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const targetEl = document.elementFromPoint(event.clientX, event.clientY);
    const targetCard = targetEl ? targetEl.closest('.slot-card') : null;
    const targetPool = targetEl ? targetEl.closest('#unassigned-list, .member-pool') : null;

    const { memberId, fromSlotId } = dragState;
    cleanupDrag();

    if (targetCard) {
      const toSlotId = targetCard.dataset.slotId;
      if (toSlotId === fromSlotId) return;

      const member = appState.members.find(m => m.id === memberId);
      const pref = getMemberPrefForSlot(member, toSlotId);
      const alreadyInTarget = appState.assignments.some(a => a.slotId === toSlotId && a.memberId === memberId);

      if (alreadyInTarget) {
        showToast(`${member.nickname} 已经在这个班里了`);
        return;
      }

      if (fromSlotId) {
        appState.assignments = appState.assignments.filter(a => !(a.slotId === fromSlotId && a.memberId === memberId));
      }
      appState.assignments.push({ slotId: toSlotId, memberId, locked: false, source: 'manual' });
      saveState();
      renderAll();

      if (pref === 'none') {
        showToast(`已将「${member.nickname}」调入（注：她未曾勾选该时段，已标为老师调剂）`);
      } else if (tourActive && tourStepIndex === 2 && memberId === 'm1') {
        launchConfetti();
        showToast('太棒了！已成功把「小鹿」安排进课程');
      } else {
        showToast(`已将「${member.nickname}」排入新时段`);
      }
    } else if (targetPool && fromSlotId) {
      appState.assignments = appState.assignments.filter(a => !(a.slotId === fromSlotId && a.memberId === memberId));
      saveState();
      renderAll();
      showToast('已移回待排池');
    }
  }

  // ---------- H5 Member Preview ----------
  function getH5SelectionStats() {
    let mustCount = 0;
    let availCount = 0;
    for (const v of Object.values(h5Selection)) {
      if (v === 'must') mustCount++;
      else if (v === 'avail') availCount++;
    }
    return { mustCount, availCount, totalSelected: mustCount + availCount };
  }

  function ensureH5TopicPickers() {
    if (!h5TopicWeekdayControl) {
      const container = document.getElementById('h5-topic-weekday-select');
      if (container) {
        const opts = [1, 2, 3, 4, 5, 6, 7].map(d => ({ value: String(d), label: WEEKDAYS[d] }));
        h5TopicWeekdayControl = createCustomSelect({
          options: opts,
          value: String(h5TopicWeekdayVal),
          compact: true,
          ariaLabel: '选择星期',
          onChange: (val) => { h5TopicWeekdayVal = parseInt(val, 10) || 2; }
        });
        container.appendChild(h5TopicWeekdayControl.el);
      }
    }
    if (!h5TopicTimeControl) {
      const tContainer = document.getElementById('h5-topic-time-select');
      if (tContainer) {
        const timeOpts = [];
        for (let h = 8; h <= 22; h++) {
          const hh = String(h).padStart(2, '0');
          timeOpts.push({ value: `${hh}:00`, label: `${hh}:00` });
          if (h < 22) timeOpts.push({ value: `${hh}:30`, label: `${hh}:30` });
        }
        h5TopicTimeControl = createCustomSelect({
          options: timeOpts,
          value: h5TopicTimeVal,
          compact: true,
          ariaLabel: '选择时间',
          onChange: (val) => { h5TopicTimeVal = val || '20:00'; }
        });
        tContainer.appendChild(h5TopicTimeControl.el);
      }
    }
  }

  function renderH5Preview() {
    const isTopic = appState.mode === 'topic';
    document.getElementById('h5-title').textContent = appState.teacherName
      ? `${appState.title}（${appState.teacherName}）`
      : `${appState.title} · ${isTopic ? '主题与时间收集' : '意愿收集'}`;
    const tag = document.getElementById('h5-status-tag');
    const submitBtn = document.getElementById('h5-submit-btn');

    if (appState.finalized) {
      tag.textContent = '已定稿';
      tag.style.background = 'var(--mist-bg)';
      tag.style.color = 'var(--mist)';
      submitBtn.disabled = true;
      submitBtn.textContent = '本次排课已定稿（不可修改）';
    } else {
      tag.textContent = '开放填写中';
      tag.style.background = 'var(--sage-bg)';
      tag.style.color = 'var(--sage)';
      submitBtn.disabled = false;
      submitBtn.textContent = isTopic ? '提交我的主题与时间意愿' : '提交我的时间意愿';
    }

    const fixedSec = document.getElementById('h5-fixed-section');
    const topicSec = document.getElementById('h5-topic-section');
    const freqCard = document.getElementById('h5-freq-card-fixed') || Array.from(document.querySelectorAll('.h5-freq-card')).find(el => !el.id);
    if (fixedSec) fixedSec.hidden = isTopic;
    if (freqCard) freqCard.hidden = isTopic;
    if (topicSec) topicSec.hidden = !isTopic;

    if (isTopic) {
      ensureH5TopicPickers();
      const chipsWrap = document.getElementById('h5-topic-chips');
      const themes = appState.themes || [];
      chipsWrap.innerHTML = '';
      if (themes.length === 0) {
        chipsWrap.innerHTML = `<div class="slot-empty-hint">老师暂未设置征集主题，请先在工作台添加主题</div>`;
      } else {
        themes.forEach((th, idx) => {
          const selected = h5TopicPrefs.includes(th.id);
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `h5-topic-chip ${selected ? 'is-selected' : ''}`;
          chip.textContent = `${selected ? '✓ ' : ''}${idx + 1}. ${th.title}`;
          chip.addEventListener('click', () => {
            if (appState.finalized) return;
            if (selected) {
              h5TopicPrefs = h5TopicPrefs.filter(id => id !== th.id);
            } else {
              h5TopicPrefs.push(th.id);
            }
            renderH5Preview();
          });
          chipsWrap.appendChild(chip);
        });
      }

      const timesWrap = document.getElementById('h5-custom-times-list');
      timesWrap.innerHTML = '';
      if (h5CustomTimes.length === 0) {
        timesWrap.innerHTML = `<div class="slot-empty-hint" style="width:100%;padding:6px;">请选择星期与时间后点击「＋添加」</div>`;
      } else {
        h5CustomTimes.forEach((ct, idx) => {
          const tNames = (ct.themeIds && ct.themeIds.length > 0)
            ? ct.themeIds.map(id => themes.find(t => t.id === id)?.title).filter(Boolean).join('+')
            : '均可';
          const pill = document.createElement('span');
          pill.className = 'h5-custom-time-chip';
          pill.innerHTML = `<span>${WEEKDAYS[ct.weekday]} ${escapeHtml(ct.time)}</span><span class="h5-time-theme-tag">${escapeHtml(tNames)}</span><button type="button" aria-label="删除">×</button>`;
          pill.querySelector('button').addEventListener('click', () => {
            if (appState.finalized) return;
            h5CustomTimes.splice(idx, 1);
            h5TopicDesiredCount = Math.max(1, Math.min(Math.max(1, h5CustomTimes.length), h5TopicDesiredCount));
            renderH5Preview();
          });
          timesWrap.appendChild(pill);
        });
      }

      const maxTopicCount = Math.max(1, h5CustomTimes.length);
      h5TopicDesiredCount = Math.max(1, Math.min(maxTopicCount, h5TopicDesiredCount));
      const tBreakdown = document.getElementById('h5-topic-freq-breakdown');
      const tVal = document.getElementById('h5-topic-count-value');
      const tMinus = document.getElementById('h5-topic-count-minus');
      const tPlus = document.getElementById('h5-topic-count-plus');
      if (tBreakdown) tBreakdown.textContent = `已添加 ${h5CustomTimes.length} 个备选时段`;
      if (tVal) tVal.textContent = String(h5TopicDesiredCount);
      if (tMinus) tMinus.disabled = appState.finalized || h5TopicDesiredCount <= 1;
      if (tPlus) tPlus.disabled = appState.finalized || h5TopicDesiredCount >= maxTopicCount;
      return;
    }

    const container = document.getElementById('h5-slots');
    container.innerHTML = '';

    if (appState.slots.length === 0) {
      container.innerHTML = `<div class="slot-empty-hint">老师暂未添加课程时段，请先在工作台添加课程或导入接龙</div>`;
    } else {
      for (const slot of sortSlots(appState.slots)) {
        const st = h5Selection[slot.id] || 'none';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `h5-slot-btn ${st === 'avail' ? 'state-avail' : (st === 'must' ? 'state-must' : '')}`;

        const badgeText = st === 'must' ? '★ 必上' : (st === 'avail' ? '✓ 可选' : '点击选择');
        btn.innerHTML = `
          <div>
            <div><strong>${WEEKDAYS[slot.weekday]} ${slot.time}</strong> · ${escapeHtml(slot.title)}</div>
            ${slot.note ? `<div class="slot-note-text">${escapeHtml(slot.note)}</div>` : ''}
          </div>
          <span class="h5-state-badge">${badgeText}</span>
        `;
        btn.addEventListener('click', () => {
          if (appState.finalized) return;
          const next = st === 'none' ? 'avail' : (st === 'avail' ? 'must' : 'none');
          if (next === 'none') {
            delete h5Selection[slot.id];
            if (st === 'must') {
              h5DesiredCount = Math.max(0, h5DesiredCount - 1);
            }
          } else if (next === 'must') {
            h5Selection[slot.id] = 'must';
            h5DesiredCount += 1;
          } else {
            h5Selection[slot.id] = 'avail';
          }
          const stats = getH5SelectionStats();
          h5DesiredCount = Math.max(stats.mustCount, Math.min(stats.totalSelected, h5DesiredCount));
          renderH5Preview();
        });
        container.appendChild(btn);
      }
    }

    const stats = getH5SelectionStats();
    h5DesiredCount = Math.max(stats.mustCount, Math.min(stats.totalSelected, h5DesiredCount));

    document.getElementById('h5-freq-breakdown').textContent =
      `已选必上 ${stats.mustCount} 节 · 可选 ${stats.availCount} 节（共 ${stats.totalSelected} 个有空时段）`;
    document.getElementById('h5-count-value').textContent = String(h5DesiredCount);
    document.getElementById('h5-count-minus').disabled = appState.finalized || h5DesiredCount <= stats.mustCount;
    document.getElementById('h5-count-plus').disabled = appState.finalized || h5DesiredCount >= stats.totalSelected;

    const hintEl = document.getElementById('h5-freq-rule-hint');
    if (stats.totalSelected > 0 && h5DesiredCount === 0) {
      hintEl.className = 'h5-freq-rule-hint is-warn';
      hintEl.textContent = '你勾选了可选时段但当前每周节数为 0，请点击右侧 ＋ 调整你想上的节数。';
    } else {
      hintEl.className = 'h5-freq-rule-hint';
      hintEl.textContent = stats.mustCount > 0
        ? `当前可调范围：${stats.mustCount} ~ ${stats.totalSelected} 节（不能低于必上 ${stats.mustCount} 节）。`
        : '选中“必上”会自动 +1 节，“可选”不自动增加；你可以用 +/- 手动调整总节数。';
    }
  }

  async function checkH5IdentityMatch() {
    const nick = document.getElementById('h5-nickname').value.trim();
    const pin = document.getElementById('h5-pin').value.trim();
    const banner = document.getElementById('h5-match-banner');
    if (!nick || pin.length < 4) {
      banner.hidden = true;
      return;
    }

    if (PUBLIC_SCHEDULE_ID && IS_HTTP_SERVER) {
      try {
        const res = await api(`/api/public/schedules/${encodeURIComponent(PUBLIC_SCHEDULE_ID)}/lookup`, {
          method: 'POST',
          body: { nickname: nick, pin }
        });
        if (res.found) {
          h5Selection = {};
          (res.availSlots || []).forEach(id => { h5Selection[id] = 'avail'; });
          (res.mustSlots || []).forEach(id => { h5Selection[id] = 'must'; });
          h5TopicPrefs = Array.isArray(res.topicPrefs) ? [...res.topicPrefs] : [];
          h5CustomTimes = Array.isArray(res.customTimes) ? res.customTimes.map(ct => ({ ...ct })) : [];
          if (res.targetMode && String(res.targetMode).startsWith('exact:')) {
            h5TopicDesiredCount = Math.max(1, parseInt(res.targetMode.split(':')[1], 10) || 1);
          } else {
            h5TopicDesiredCount = Math.max(1, h5CustomTimes.length);
          }
          const noteInput = document.getElementById('h5-topic-note');
          if (noteInput && res.note) noteInput.value = res.note;
          h5DesiredCount = getTargetBounds({
            mustSlots: res.mustSlots || [],
            availSlots: res.availSlots || [],
            targetMode: res.targetMode || 'all'
          }).max;
          banner.hidden = false;
          banner.textContent = `已识别到「${nick}」上次提交的意向，可直接修改后重新提交。`;
          renderH5Preview();
        } else {
          banner.hidden = true;
        }
      } catch (_) {
        banner.hidden = true;
      }
      return;
    }

    const existing = appState.members.find(m => m.nickname.trim() === nick && m.pin === pin);
    if (existing) {
      h5Selection = {};
      existing.availSlots.forEach(id => { h5Selection[id] = 'avail'; });
      existing.mustSlots.forEach(id => { h5Selection[id] = 'must'; });
      h5TopicPrefs = Array.isArray(existing.topicPrefs) ? [...existing.topicPrefs] : [];
      h5CustomTimes = Array.isArray(existing.customTimes) ? existing.customTimes.map(ct => ({ ...ct })) : [];
      if (existing.targetMode && String(existing.targetMode).startsWith('exact:')) {
        h5TopicDesiredCount = Math.max(1, parseInt(existing.targetMode.split(':')[1], 10) || 1);
      } else {
        h5TopicDesiredCount = Math.max(1, h5CustomTimes.length);
      }
      const noteInput = document.getElementById('h5-topic-note');
      if (noteInput && existing.note) noteInput.value = existing.note;
      h5DesiredCount = getTargetBounds(existing).max;
      banner.hidden = false;
      banner.textContent = `已识别到「${nick}」上次提交的意向，可直接修改后重新提交。`;
      renderH5Preview();
    } else {
      banner.hidden = true;
    }
  }

  // ---------- Dialog Helpers ----------
  function openDialog(id) {
    closeActiveCustomMenu();
    const dlg = document.getElementById(id);
    if (dlg && !dlg.open) dlg.showModal();
  }

  function closeDialog(id) {
    closeActiveCustomMenu();
    const dlg = document.getElementById(id);
    if (dlg && dlg.open) dlg.close();
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach(dialog => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
    });
  }

  // ---------- Import Modal Rendering ----------
  function renderImportCoursesEditor() {
    const editor = document.getElementById('parsed-courses-editor');
    editor.innerHTML = '';

    if (!parsedDraft) {
      editor.innerHTML = `<div class="muted-count">点击左侧「智能规则识别」后，可在这里编辑识别出的课程。</div>`;
      return;
    }

    const weekdayOptions = [1, 2, 3, 4, 5, 6, 7].map(d => ({ value: String(d), label: WEEKDAYS[d] }));

    parsedDraft.activeCourses.forEach((course, idx) => {
      const row = document.createElement('div');
      row.className = 'import-course-row';

      const idxBadge = document.createElement('span');
      idxBadge.className = 'import-course-idx';
      idxBadge.textContent = String(course.index);

      const daySelect = createCustomSelect({
        options: weekdayOptions,
        value: String(course.weekday),
        compact: true,
        ariaLabel: `课程 ${course.index} 星期`,
        onChange: (val) => {
          course.weekday = parseInt(val, 10);
          renderImportMemberTable();
        }
      });

      const timeInput = document.createElement('input');
      timeInput.type = 'text';
      timeInput.className = 'course-inline-input';
      timeInput.value = course.time;
      timeInput.placeholder = '19:30';
      timeInput.title = '上课时间';
      timeInput.addEventListener('input', () => {
        course.time = timeInput.value.trim() || '20:00';
      });

      const titleInput = document.createElement('input');
      titleInput.type = 'text';
      titleInput.className = 'course-inline-input';
      titleInput.value = course.title;
      titleInput.placeholder = '班级名称';
      titleInput.title = '班级名称';
      titleInput.addEventListener('input', () => {
        course.title = titleInput.value.trim() || '团课';
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'danger-text-btn';
      delBtn.textContent = '删除';
      delBtn.title = '移除该课程';
      delBtn.addEventListener('click', () => {
        const removedId = course.id;
        parsedDraft.activeCourses.splice(idx, 1);
        parsedDraft.members.forEach(pm => {
          pm.availSlots = pm.availSlots.filter(id => id !== removedId);
          pm.mustSlots = pm.mustSlots.filter(id => id !== removedId);
        });
        renderImportPreview();
      });

      row.append(idxBadge, daySelect.el, timeInput, titleInput, delBtn);
      editor.appendChild(row);
    });
  }

  function renderImportMemberTable() {
    const warningsBox = document.getElementById('parsed-warnings');
    const tbody = document.getElementById('parsed-tbody');
    const summaryBadge = document.getElementById('parsed-summary-badge');
    const confirmBtn = document.getElementById('btn-confirm-import');

    if (!parsedDraft) return;
    const courses = parsedDraft.activeCourses;

    if (parsedDraft.globalWarnings.length > 0) {
      warningsBox.hidden = false;
      warningsBox.innerHTML = parsedDraft.globalWarnings.map(w => `<div>⚠ ${escapeHtml(w)}</div>`).join('');
    } else {
      warningsBox.hidden = true;
    }

    summaryBadge.textContent = `识别到 ${courses.length} 节课 · ${parsedDraft.members.length} 条会员`;
    const canImportCoursesOnly = courses.length > 0 && document.getElementById('chk-import-courses').checked;
    confirmBtn.disabled = parsedDraft.members.length === 0 && !canImportCoursesOnly;
    confirmBtn.textContent = parsedDraft.members.length === 0 && canImportCoursesOnly
      ? '确认仅导入课程'
      : '确认导入并自动排课';

    tbody.innerHTML = '';
    if (parsedDraft.members.length === 0) {
      tbody.innerHTML = courses.length > 0
        ? `<tr><td colspan="5" class="empty-cell">暂未检测到会员接龙记录；可直接点击右下角「确认仅导入课程」，再生成填表链接发群里收集时间</td></tr>`
        : `<tr><td colspan="5" class="empty-cell">未识别到课程或带编号的接龙条目，请检查格式或尝试 AI 识别</td></tr>`;
      return;
    }

    parsedDraft.members.forEach((pm, rowIdx) => {
      const tr = document.createElement('tr');
      if (pm.warnings.length > 0) tr.className = 'has-warning';

      const tdName = document.createElement('td');
      const nameInput = document.createElement('input');
      nameInput.className = 'inline-input';
      nameInput.value = pm.nickname;
      nameInput.addEventListener('input', () => { pm.nickname = nameInput.value; });
      tdName.appendChild(nameInput);

      const tdSlots = document.createElement('td');
      const chipWrap = document.createElement('div');
      chipWrap.className = 'slot-toggle-group';
      for (const c of courses) {
        const isMust = pm.mustSlots.includes(c.id);
        const isAvail = pm.availSlots.includes(c.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `slot-chip-btn ${isMust ? 'is-must' : (isAvail ? 'is-avail' : '')}`;
        btn.textContent = `${c.index}${isMust ? '★' : ''}`;
        btn.title = `${WEEKDAYS[c.weekday]} ${c.time} ${c.title}（点1下=可选，点2下=必上★，点3下=取消）`;
        btn.addEventListener('click', () => {
          if (!isAvail && !isMust) {
            pm.availSlots.push(c.id);
          } else if (isAvail && !isMust) {
            pm.availSlots = pm.availSlots.filter(x => x !== c.id);
            pm.mustSlots.push(c.id);
          } else {
            pm.mustSlots = pm.mustSlots.filter(x => x !== c.id);
          }
          renderImportMemberTable();
        });
        chipWrap.appendChild(btn);
      }
      tdSlots.appendChild(chipWrap);

      const tdFreq = document.createElement('td');
      const modeSelect = createCustomSelect({
        options: buildTargetOptions(courses.length, pm.targetMode),
        value: pm.targetMode || 'all',
        compact: true,
        ariaLabel: `${pm.nickname} 每周节数`,
        onChange: (val) => { pm.targetMode = val; }
      });
      tdFreq.appendChild(modeSelect.el);

      const tdWarn = document.createElement('td');
      tdWarn.innerHTML = pm.warnings.length > 0
        ? pm.warnings.map(w => `<span class="warn-tag">${escapeHtml(w)}</span>`).join(' ')
        : `<span class="muted-count">正常</span>`;

      const tdAct = document.createElement('td');
      tdAct.style.whiteSpace = 'nowrap';
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'danger-text-btn';
      delBtn.textContent = '删除';
      delBtn.addEventListener('click', () => {
        parsedDraft.members.splice(rowIdx, 1);
        renderImportMemberTable();
      });
      tdAct.appendChild(delBtn);

      tr.append(tdName, tdSlots, tdFreq, tdWarn, tdAct);
      tbody.appendChild(tr);
    });
  }

  function renderImportTimeStats() {
    const box = document.getElementById('parsed-time-stats');
    if (!box) return;
    if (!parsedDraft || parsedDraft.mode !== 'topic_time') {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }

    const themesText = (parsedDraft.themes || [])
      .map(t => `${t.index}. ${escapeHtml(t.title)}`)
      .join(' · ');
    const stats = parsedDraft.timeStats || [];
    const topCount = stats[0]?.count || 0;
    const pillsHtml = stats.map(st => {
      const isTop = st.count === topCount && topCount > 0;
      const tip = `意向会员：${st.memberNames.join('、')}`;
      return `<span class="time-stat-pill ${isTop ? 'is-top' : ''}" title="${escapeAttr(tip)}">${WEEKDAYS[st.weekday]} ${escapeHtml(st.time)} <span class="time-stat-count">${st.count}人</span></span>`;
    }).join('');

    box.hidden = false;
    box.innerHTML = `
      <div class="time-stats-header">
        <span>📊 主题征集时间统计（已按热度生成候选时段）</span>
        <span class="muted-count">${themesText}</span>
      </div>
      <div class="time-stats-pills">${pillsHtml || '<span class="muted-count">暂未识别到时间投票</span>'}</div>
    `;
  }

  function renderImportPreview() {
    renderImportTimeStats();
    renderImportCoursesEditor();
    renderImportMemberTable();
  }

  // ---------- Slot & Member Modals ----------
  function ensureSlotWeekdaySelect() {
    if (slotWeekdayControl) return;
    const container = document.getElementById('slot-weekday-select');
    const opts = [1, 2, 3, 4, 5, 6, 7].map(d => ({ value: String(d), label: WEEKDAYS[d] }));
    slotWeekdayControl = createCustomSelect({
      options: opts,
      value: '1',
      ariaLabel: '课程星期'
    });
    container.appendChild(slotWeekdayControl.el);
  }

  function openSlotDialog(slotId) {
    ensureSlotWeekdaySelect();
    const slot = slotId ? appState.slots.find(s => s.id === slotId) : null;
    document.getElementById('slot-dialog-title').textContent = slot ? `编辑时段 #${slot.index}` : '新增课程时段';
    document.getElementById('slot-edit-id').value = slot ? slot.id : '';
    slotWeekdayControl.setValue(slot ? String(slot.weekday) : '1');
    document.getElementById('slot-time').value = slot ? slot.time : '19:30';
    document.getElementById('slot-title').value = slot ? slot.title : '';
    document.getElementById('slot-note').value = slot ? slot.note : '';
    document.getElementById('slot-min').value = slot ? slot.minCap : appState.defaultMinCap;
    document.getElementById('slot-max').value = slot ? slot.maxCap : appState.defaultMaxCap;
    document.getElementById('btn-delete-slot').hidden = !slot;
    openDialog('dialog-slot');
  }

  function openMemberDialog(memberId) {
    const m = appState.members.find(x => x.id === memberId);
    if (!m) return;
    activeEditingMemberId = memberId;

    const body = document.getElementById('member-detail-body');
    const slotChips = sortSlots(appState.slots).map(s => {
      const pref = getMemberPrefForSlot(m, s.id);
      return `<button type="button" class="slot-chip-btn ${pref === 'must' ? 'is-must' : (pref === 'avail' ? 'is-avail' : '')}" data-member-slot="${s.id}">
        ${s.index}. ${WEEKDAYS[s.weekday]} ${s.time} ${escapeHtml(s.title)} ${pref === 'must' ? '★必上' : (pref === 'avail' ? '✓可选' : '')}
      </button>`;
    }).join('');

    body.innerHTML = `
      <div class="form-row-2">
        <label>昵称 <input type="text" id="edit-m-nick" value="${escapeAttr(m.nickname)}"></label>
        <label>手机尾号 <input type="text" id="edit-m-pin" maxlength="4" value="${escapeAttr(m.pin || '')}"></label>
      </div>
      <div class="form-field">
        <span class="field-label-text">每周期望节数</span>
        <div id="edit-m-mode-select"></div>
      </div>
      <div>
        <div style="font-size:12.5px;font-weight:600;margin-bottom:6px;">有空时段（点击切换：未选 → 可选 → 必上★）</div>
        <div class="slot-toggle-group" id="edit-m-slots">${slotChips}</div>
      </div>
      <label>备注 <input type="text" id="edit-m-note" value="${escapeAttr(m.note || '')}"></label>
    `;

    const modeSelect = createCustomSelect({
      options: buildTargetOptions(appState.slots.length, m.targetMode),
      value: m.targetMode || 'all',
      ariaLabel: '每周期望节数',
      onChange: (val) => { body._tempMode = val; }
    });
    document.getElementById('edit-m-mode-select').appendChild(modeSelect.el);
    body._tempMode = m.targetMode || 'all';

    const tempMust = new Set(m.mustSlots);
    const tempAvail = new Set(m.availSlots);
    body.querySelectorAll('[data-member-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.memberSlot;
        const slot = appState.slots.find(s => s.id === sid);
        if (!tempAvail.has(sid) && !tempMust.has(sid)) {
          tempAvail.add(sid);
          btn.className = 'slot-chip-btn is-avail';
          btn.textContent = `${slot.index}. ${WEEKDAYS[slot.weekday]} ${slot.time} ${slot.title} ✓可选`;
        } else if (tempAvail.has(sid)) {
          tempAvail.delete(sid);
          tempMust.add(sid);
          btn.className = 'slot-chip-btn is-must';
          btn.textContent = `${slot.index}. ${WEEKDAYS[slot.weekday]} ${slot.time} ${slot.title} ★必上`;
        } else {
          tempMust.delete(sid);
          btn.className = 'slot-chip-btn';
          btn.textContent = `${slot.index}. ${WEEKDAYS[slot.weekday]} ${slot.time} ${slot.title}`;
        }
        body._tempMust = [...tempMust];
        body._tempAvail = [...tempAvail];
      });
    });
    body._tempMust = [...tempMust];
    body._tempAvail = [...tempAvail];

    openDialog('dialog-member');
  }

  // ---------- PNG Poster Canvas Renderer (Intact Pill Bar + <img> preview) ----------
  function renderExportPoster() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const dupSet = getDuplicateNicknameSet(appState.members);
    const slots = sortSlots(appState.slots);

    const hasDup = dupSet.size > 0;
    document.getElementById('export-privacy-note').textContent = hasDup
      ? '检测到有重名会员，已仅对重名会员保留尾号区分，其余只展示昵称。'
      : '当前无重名会员，已自动隐藏全部手机尾号，仅展示干净昵称。';

    const logicalW = 860;
    const padX = 36;
    const cols = 2;
    const gap = 16;
    const cardW = (logicalW - padX * 2 - gap) / cols;

    const cardModels = slots.map(slot => {
      const assigns = appState.assignments.filter(a => a.slotId === slot.id);
      const names = assigns.map(a => {
        const m = appState.members.find(x => x.id === a.memberId);
        return m && !m.hidden ? getPublicDisplayName(m, dupSet) : '';
      }).filter(Boolean);

      ctx.font = '600 13px "PingFang SC", "Microsoft YaHei", sans-serif';
      let lineCount = 1;
      let curX = 0;
      const innerW = cardW - 32;
      for (const name of names) {
        const w = ctx.measureText(name).width + 24;
        if (curX + w > innerW && curX > 0) {
          lineCount++;
          curX = 0;
        }
        curX += w + 8;
      }
      const height = 94 + Math.max(1, lineCount) * 34;
      return { slot, names, height };
    });

    const rows = [];
    for (let i = 0; i < cardModels.length; i += cols) {
      const slice = cardModels.slice(i, i + cols);
      const rowH = Math.max(...slice.map(c => c.height));
      rows.push({ slice, rowH });
    }

    const headerH = 112;
    const footerH = 44;
    const emptyBodyH = slots.length === 0 ? 120 : 0;
    const logicalH = headerH + emptyBodyH + rows.reduce((acc, r) => acc + r.rowH + gap, 0) + footerH;

    const dpr = 2;
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#F7F6F2';
    ctx.fillRect(0, 0, logicalW, logicalH);

    ctx.fillStyle = '#2D2A24';
    ctx.font = '700 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(appState.title, padX, 52);

    ctx.fillStyle = '#6E685D';
    ctx.font = '400 13.5px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('每周固定排班一览 · 如有调整请随时微信联系老师', padX, 80);

    ctx.strokeStyle = '#E6E2D8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, 96);
    ctx.lineTo(logicalW - padX, 96);
    ctx.stroke();

    if (slots.length === 0) {
      ctx.fillStyle = '#9A9387';
      ctx.font = '400 14px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('当前暂无课程数据，请先添加课程或导入接龙后再导出。', padX, 156);
    }

    let y = headerH;
    for (const row of rows) {
      row.slice.forEach((cm, colIdx) => {
        const x = padX + colIdx * (cardW + gap);
        const h = row.rowH;
        const formed = cm.names.length >= cm.slot.minCap;
        const accentColor = formed ? '#5C8A6F' : (cm.names.length > 0 ? '#C08238' : '#D5CFC2');

        // Card container
        roundRect(ctx, x, y, cardW, h, 14);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#E6E2D8';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Intact elliptical capsule bar inside top of card (not clipped by edges!)
        roundRect(ctx, x + 16, y + 12, cardW - 32, 5, 2.5);
        ctx.fillStyle = accentColor;
        ctx.fill();

        // Slot header
        ctx.fillStyle = '#2D2A24';
        ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(`${WEEKDAYS[cm.slot.weekday]} ${cm.slot.time}  ${cm.slot.title}`, x + 16, y + 40);

        ctx.fillStyle = formed ? '#5C8A6F' : '#6E685D';
        ctx.font = '600 12px "PingFang SC", "Microsoft YaHei", sans-serif';
        const statusStr = `${cm.names.length}/${cm.slot.maxCap}人${formed ? ' · 已成班' : ''}`;
        const sw = ctx.measureText(statusStr).width;
        ctx.fillText(statusStr, x + cardW - 16 - sw, y + 40);

        if (cm.slot.note) {
          ctx.fillStyle = '#9A9387';
          ctx.font = '400 11.5px "PingFang SC", "Microsoft YaHei", sans-serif';
          ctx.fillText(cm.slot.note, x + 16, y + 60);
        }

        let px = x + 16;
        let py = y + 76;
        ctx.font = '600 13px "PingFang SC", "Microsoft YaHei", sans-serif';
        if (cm.names.length === 0) {
          ctx.fillStyle = '#9A9387';
          ctx.font = '400 12.5px "PingFang SC", "Microsoft YaHei", sans-serif';
          ctx.fillText('暂无排课学员', px, py + 16);
        } else {
          for (const name of cm.names) {
            const pillW = ctx.measureText(name).width + 22;
            if (px + pillW > x + cardW - 16 && px > x + 16) {
              px = x + 16;
              py += 34;
            }
            roundRect(ctx, px, py, pillW, 26, 8);
            ctx.fillStyle = formed ? '#EDF5EF' : '#FDF4E7';
            ctx.fill();
            ctx.strokeStyle = formed ? '#B6D4BF' : '#E6C69B';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = '#2D2A24';
            ctx.fillText(name, px + 11, py + 17.5);
            px += pillW + 8;
          }
        }
      });
      y += row.rowH + gap;
    }

    ctx.fillStyle = '#9A9387';
    ctx.font = '400 11.5px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('轻排课 · 可视化小班排课助手', padX, logicalH - 18);

    lastExportCanvas = canvas;
    const imgEl = document.getElementById('export-preview-img');
    imgEl.src = canvas.toDataURL('image/png');
    imgEl.dataset.w = String(canvas.width);
    imgEl.dataset.h = String(canvas.height);

    // Show Web Share button if system supports sharing PNG file (iOS/Android HTTPS)
    const shareBtn = document.getElementById('btn-share-png');
    const canShareFiles = typeof navigator.share === 'function' && typeof navigator.canShare === 'function';
    shareBtn.hidden = !canShareFiles;

    // Hide Copy PNG button on plain HTTP or browsers without ClipboardItem (browsers block image clipboard outside HTTPS)
    const copyPngBtn = document.getElementById('btn-copy-png');
    const canCopyPng = window.isSecureContext && typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
    copyPngBtn.hidden = !canCopyPng;
    const tipEl = document.querySelector('.export-mobile-tip');
    if (tipEl) {
      tipEl.textContent = canCopyPng
        ? '手机/微信端可长按上方图片直接保存到相册，电脑端可点击下方「复制 PNG 图片」直接粘贴到微信。'
        : '当前为 HTTP 访问（浏览器限制直接写图片到剪贴板）：手机端请长按上方图片「拷贝 / 保存到相册」，电脑端请点「下载 PNG 图片」或右键图片复制。';
    }
  }

  function canvasToPngBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('生成图片失败'));
      }, 'image/png');
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radii = typeof r === 'number' ? { tl: r, tr: r, br: r, bl: r } : r;
    const maxR = Math.min(w / 2, h / 2);
    const tl = Math.min(radii.tl, maxR);
    const tr = Math.min(radii.tr, maxR);
    const br = Math.min(radii.br, maxR);
    const bl = Math.min(radii.bl, maxR);
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  // ---------- Event Wiring ----------
  function initEvents() {
    document.querySelectorAll('.rail-item[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeView = btn.dataset.view;
        document.querySelectorAll('.rail-item').forEach(b => b.classList.toggle('is-active', b === btn));
        document.getElementById('view-teacher').classList.toggle('is-active', activeView === 'teacher');
        document.getElementById('view-member').classList.toggle('is-active', activeView === 'member');
      });
    });

    document.querySelectorAll('[data-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [field, deltaStr] = btn.dataset.step.split(':');
        const delta = parseInt(deltaStr, 10);
        if (field === 'min') {
          appState.defaultMinCap = Math.max(1, Math.min(appState.defaultMaxCap, appState.defaultMinCap + delta));
        } else {
          appState.defaultMaxCap = Math.max(appState.defaultMinCap, Math.min(20, appState.defaultMaxCap + delta));
        }
        saveState();
        renderAll();
      });
    });

    const titleInputEl = document.getElementById('schedule-title-input');
    const syncScheduleTitleUI = (newTitle) => {
      appState.title = newTitle;
      const item = teacherSchedules.find(s => s.id === appState.id);
      if (item) item.title = appState.title;
      renderPeriodSelector();
      renderH5Preview();
    };
    titleInputEl.addEventListener('input', (e) => {
      syncScheduleTitleUI(e.target.value.trim() || '每周固定课表');
    });
    titleInputEl.addEventListener('change', (e) => {
      syncScheduleTitleUI(e.target.value.trim() || '每周固定课表');
      saveState();
    });

    document.getElementById('btn-auto-schedule').addEventListener('click', () => {
      if (appState.slots.length === 0 || getActiveMembers().length === 0) {
        showToast('请先导入或添加课程与会员后再排课');
        return;
      }
      appState.assignments = solveSchedule(appState, false);
      saveState();
      renderAll();
      showToast('已重新生成全局推荐排课方案');
    });

    document.getElementById('btn-rebalance-unlocked').addEventListener('click', () => {
      if (appState.slots.length === 0 || getActiveMembers().length === 0) {
        showToast('当前暂无可重排的课表数据');
        return;
      }
      appState.assignments = solveSchedule(appState, true);
      saveState();
      renderAll();
      showToast('已保留所有 🔒 锁定坑位，并重排其余人员');
    });

    document.getElementById('btn-toggle-finalize').addEventListener('click', () => {
      appState.finalized = !appState.finalized;
      saveState();
      renderAll();
      showToast(appState.finalized ? '已定稿锁定，会员填报端变为只读' : '已取消定稿，会员可继续修改意向');
    });

    document.getElementById('btn-toggle-pool').addEventListener('click', () => {
      poolOpen = !poolOpen;
      document.getElementById('member-pool').classList.toggle('is-collapsed', !poolOpen);
      if (tourActive) setTimeout(updateTourSpotlights, 300);
    });
    document.getElementById('btn-close-pool').addEventListener('click', () => {
      poolOpen = false;
      document.getElementById('member-pool').classList.add('is-collapsed');
      if (tourActive) setTimeout(updateTourSpotlights, 300);
    });

    // Tour controls
    document.getElementById('btn-replay-tour').addEventListener('click', startTour);
    document.getElementById('tour-skip').addEventListener('click', finishTourAndClear);
    document.getElementById('tour-prev').addEventListener('click', () => {
      if (tourStepIndex > 0) {
        tourStepIndex--;
        renderTourStep();
      }
    });
    document.getElementById('tour-next').addEventListener('click', () => {
      if (tourStepIndex < TOUR_STEPS.length - 1) {
        tourStepIndex++;
        renderTourStep();
      } else {
        finishTourAndClear();
      }
    });
    document.getElementById('tour-demo-action').addEventListener('click', runTourStepDemo);
    window.addEventListener('resize', () => { if (tourActive) updateTourSpotlights(); });
    document.addEventListener('scroll', () => { if (tourActive) updateTourSpotlights(); }, true);

    document.querySelectorAll('[data-close-dialog]').forEach(btn => {
      btn.addEventListener('click', () => closeDialog(btn.dataset.closeDialog));
    });

    document.querySelectorAll('dialog').forEach(dlg => {
      dlg.addEventListener('close', () => closeActiveCustomMenu());
    });

    // Import dialog
    document.getElementById('btn-open-import').addEventListener('click', () => {
      openDialog('dialog-import');
    });
    document.getElementById('btn-fill-sample-solitaire').addEventListener('click', () => {
      document.getElementById('solitaire-input').value = SAMPLE_SOLITAIRE;
      parsedDraft = parseSolitaireText(SAMPLE_SOLITAIRE);
      renderImportPreview();
    });
    document.getElementById('btn-fill-topic-solitaire').addEventListener('click', () => {
      document.getElementById('solitaire-input').value = TOPIC_SAMPLE_SOLITAIRE;
      parsedDraft = parseSolitaireText(TOPIC_SAMPLE_SOLITAIRE);
      renderImportPreview();
    });
    document.getElementById('btn-parse-local').addEventListener('click', () => {
      const txt = document.getElementById('solitaire-input').value.trim();
      if (!txt) { showToast('请先粘贴微信接龙文本'); return; }
      parsedDraft = parseSolitaireText(txt);
      renderImportPreview();
      showToast(`识别完成：${parsedDraft.members.length} 条记录`);
    });
    document.getElementById('btn-parse-ai').addEventListener('click', async () => {
      const txt = document.getElementById('solitaire-input').value.trim();
      if (!txt) { showToast('请先粘贴微信接龙文本'); return; }
      try {
        parsedDraft = await parseSolitaireWithAI(txt);
        renderImportPreview();
        showToast(`识别完成：${parsedDraft.members.length} 条记录`);
      } catch (err) {
        showToast(`AI 接口调用失败（${err.message}），已切换本地规则识别`);
        parsedDraft = parseSolitaireText(txt);
        renderImportPreview();
      }
    });

    document.getElementById('btn-import-add-course').addEventListener('click', () => {
      if (!parsedDraft) {
        parsedDraft = {
          hasParsedCourses: true,
          activeCourses: appState.slots.map(s => ({ ...s })),
          members: [],
          globalWarnings: []
        };
      }
      const nextIdx = parsedDraft.activeCourses.reduce((mx, c) => Math.max(mx, c.index), 0) + 1;
      parsedDraft.activeCourses.push({
        id: `s_new_${Date.now()}`,
        index: nextIdx,
        weekday: ((nextIdx - 1) % 7) + 1,
        time: '19:30',
        title: '新课程',
        note: '',
        minCap: appState.defaultMinCap,
        maxCap: appState.defaultMaxCap
      });
      renderImportPreview();
    });

    document.getElementById('chk-import-courses').addEventListener('change', () => {
      if (parsedDraft) renderImportMemberTable();
    });

    document.getElementById('btn-confirm-import').addEventListener('click', () => {
      if (!parsedDraft) return;
      const updateCourses = document.getElementById('chk-import-courses').checked;
      if (parsedDraft.mode === 'topic_time' && Array.isArray(parsedDraft.themes)) {
        appState.themes = parsedDraft.themes.map(t => ({
          id: `th_${t.index}`,
          index: t.index,
          title: t.title,
          note: ''
        }));
      }
      if (updateCourses && parsedDraft.activeCourses.length > 0) {
        appState.slots = parsedDraft.activeCourses.map(c => ({ ...c }));
      }
      if (parsedDraft.members.length > 0) {
        appState.members = parsedDraft.members.map((pm, idx) => ({
          id: `m_imp_${idx + 1}`,
          nickname: pm.nickname.trim(),
          pin: String(1001 + idx),
          mustSlots: [...pm.mustSlots],
          availSlots: [...pm.availSlots],
          topicPrefs: Array.isArray(pm.topicPrefs) ? [...pm.topicPrefs] : [],
          customTimes: Array.isArray(pm.customTimes) ? pm.customTimes.map(ct => ({ ...ct })) : [],
          targetMode: pm.targetMode || 'all',
          note: pm.note || ''
        }));
        appState.mode = appState.slots.length > 0 ? 'fixed' : 'topic';
        appState.assignments = solveSchedule(appState, false);
        showToast(`已导入 ${appState.members.length} 位会员并生成自动排课方案`);
      } else {
        if (parsedDraft.mode === 'topic_time' && appState.themes.length > 0 && appState.slots.length === 0) {
          appState.mode = 'topic';
        }
        const validSlotIds = new Set(appState.slots.map(s => s.id));
        appState.assignments = appState.assignments.filter(a => validSlotIds.has(a.slotId));
        showToast(`已导入 ${appState.slots.length} 节课程，可点击「复制填表链接」发群里收集时间`);
      }
      saveState();
      closeDialog('dialog-import');
      renderAll();
    });

    // Slot dialog
    document.getElementById('btn-add-slot').addEventListener('click', () => openSlotDialog(null));
    document.getElementById('slot-form').addEventListener('submit', (e) => {
      e.preventDefault();
      ensureSlotWeekdaySelect();
      const id = document.getElementById('slot-edit-id').value;
      const weekday = parseInt(slotWeekdayControl.getValue(), 10);
      const time = document.getElementById('slot-time').value.trim() || '19:30';
      const title = document.getElementById('slot-title').value.trim() || '团课';
      const note = document.getElementById('slot-note').value.trim();
      const minCap = Math.max(1, parseInt(document.getElementById('slot-min').value, 10) || 1);
      const maxCap = Math.max(minCap, parseInt(document.getElementById('slot-max').value, 10) || minCap);

      if (id) {
        const s = appState.slots.find(x => x.id === id);
        if (s) Object.assign(s, { weekday, time, title, note, minCap, maxCap });
      } else {
        const nextIdx = appState.slots.reduce((mx, s) => Math.max(mx, s.index), 0) + 1;
        appState.slots.push({ id: `s_${Date.now()}`, index: nextIdx, weekday, time, title, note, minCap, maxCap });
      }
      saveState();
      closeDialog('dialog-slot');
      renderAll();
      showToast('课程时段已保存');
    });

    document.getElementById('btn-delete-slot').addEventListener('click', () => {
      const id = document.getElementById('slot-edit-id').value;
      if (!id) return;
      appState.slots = appState.slots.filter(s => s.id !== id);
      appState.assignments = appState.assignments.filter(a => a.slotId !== id);
      appState.members.forEach(m => {
        m.availSlots = m.availSlots.filter(x => x !== id);
        m.mustSlots = m.mustSlots.filter(x => x !== id);
      });
      saveState();
      closeDialog('dialog-slot');
      renderAll();
      showToast('已删除该课程时段');
    });

    // Member edit dialog
    document.getElementById('btn-save-member-edit').addEventListener('click', () => {
      const m = appState.members.find(x => x.id === activeEditingMemberId);
      if (!m) return;
      const body = document.getElementById('member-detail-body');
      m.nickname = document.getElementById('edit-m-nick').value.trim() || m.nickname;
      m.pin = document.getElementById('edit-m-pin').value.trim();
      m.targetMode = body._tempMode || 'all';
      m.note = document.getElementById('edit-m-note').value.trim();
      m.mustSlots = body._tempMust || [];
      m.availSlots = body._tempAvail || [];
      saveState();
      closeDialog('dialog-member');
      renderAll();
      showToast('已更新会员意愿');
    });

    document.getElementById('btn-delete-member').addEventListener('click', () => {
      const m = appState.members.find(x => x.id === activeEditingMemberId);
      if (!m) return;
      m.hidden = true;
      appState.assignments = appState.assignments.filter(a => a.memberId !== activeEditingMemberId);
      saveState();
      closeDialog('dialog-member');
      renderAll();
      showToast(`已将「${m.nickname}」移入已隐藏列表（可随时恢复）`);
    });

    document.getElementById('btn-toggle-hidden-members').addEventListener('click', () => {
      hiddenListOpen = !hiddenListOpen;
      renderPool();
    });

    // Export Image Dialog
    document.getElementById('btn-export-image').addEventListener('click', () => {
      renderExportPoster();
      openDialog('dialog-export');
    });

    document.getElementById('btn-download-png').addEventListener('click', () => {
      if (!lastExportCanvas) return;
      const link = document.createElement('a');
      link.download = `${appState.title.replace(/\s+/g, '_')}_课表.png`;
      link.href = lastExportCanvas.toDataURL('image/png');
      link.click();
      showToast('课表 PNG 图片已开始下载');
    });

    document.getElementById('btn-copy-png').addEventListener('click', async () => {
      if (!lastExportCanvas) return;
      if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
        showToast('当前浏览器不支持复制图片，请点击「下载 PNG」或长按图片保存');
        return;
      }
      try {
        const blobPromise = canvasToPngBlob(lastExportCanvas);
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
        showToast('课表 PNG 图片已复制到剪贴板，可直接粘贴到微信');
      } catch (_) {
        showToast('当前环境限制写入图片剪贴板，请使用「下载 PNG」或长按图片保存');
      }
    });

    document.getElementById('btn-share-png').addEventListener('click', async () => {
      if (!lastExportCanvas) return;
      try {
        const blob = await canvasToPngBlob(lastExportCanvas);
        const file = new File([blob], `${appState.title.replace(/\s+/g, '_')}_课表.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: appState.title });
          showToast('已打开系统分享面板');
        } else {
          showToast('当前系统浏览器请长按上方图片保存到相册');
        }
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          showToast('请长按上方图片直接保存到相册');
        }
      }
    });

    document.getElementById('btn-copy-text-summary').addEventListener('click', async () => {
      const dupSet = getDuplicateNicknameSet(appState.members);
      const lines = [`【${appState.title}】`];
      for (const s of sortSlots(appState.slots)) {
        const assigns = appState.assignments.filter(a => a.slotId === s.id);
        const names = assigns.map(a => {
          const m = appState.members.find(x => x.id === a.memberId);
          return m && !m.hidden ? getPublicDisplayName(m, dupSet) : '';
        }).filter(Boolean);
        lines.push(`${WEEKDAYS[s.weekday]} ${s.time} ${s.title}（${names.length}人）：${names.join('、') || '暂无人'}`);
      }
      const text = lines.join('\n');
      const res = await copyTextToClipboard(text);
      if (res.trusted && res.ok) {
        showToast('已复制文字版课表到剪贴板');
      } else {
        const ta = document.getElementById('text-summary-textarea');
        ta.value = text;
        openDialog('dialog-text-summary');
        setTimeout(() => { ta.focus(); ta.select(); }, 30);
      }
    });

    document.getElementById('btn-text-summary-copy').addEventListener('click', () => {
      const ta = document.getElementById('text-summary-textarea');
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = copyTextSyncFallback(ta.value);
      showToast(ok ? '已复制文字版课表' : '请直接长按或按 Ctrl+C 复制选中文字');
    });

    // H5 Preview controls
    document.getElementById('h5-nickname').addEventListener('input', checkH5IdentityMatch);
    document.getElementById('h5-pin').addEventListener('input', checkH5IdentityMatch);

    document.getElementById('h5-count-minus').addEventListener('click', () => {
      if (appState.finalized) return;
      const stats = getH5SelectionStats();
      h5DesiredCount = Math.max(stats.mustCount, h5DesiredCount - 1);
      renderH5Preview();
    });

    document.getElementById('h5-count-plus').addEventListener('click', () => {
      if (appState.finalized) return;
      const stats = getH5SelectionStats();
      h5DesiredCount = Math.min(stats.totalSelected, h5DesiredCount + 1);
      renderH5Preview();
    });

    document.getElementById('h5-submit-btn').addEventListener('click', async () => {
      if (appState.finalized) return;
      const nick = document.getElementById('h5-nickname').value.trim();
      const pin = document.getElementById('h5-pin').value.trim();
      const feedback = document.getElementById('h5-feedback');
      feedback.classList.remove('is-error');

      if (!nick) {
        feedback.classList.add('is-error');
        feedback.textContent = '请先输入你的昵称';
        return;
      }
      if (!/^\d{4}$/.test(pin)) {
        feedback.classList.add('is-error');
        feedback.textContent = '请输入手机号后4位数字（防止别人同名误改）';
        return;
      }

      if (appState.mode === 'topic') {
        if (h5CustomTimes.length === 0) {
          feedback.classList.add('is-error');
          feedback.textContent = '请至少添加一个你方便上课的时间段（点「＋添加」）';
          return;
        }
        const topicNote = (document.getElementById('h5-topic-note')?.value || '').trim();
        const targetMode = h5TopicDesiredCount >= h5CustomTimes.length ? 'all' : `exact:${h5TopicDesiredCount}`;
        const allPickedThemes = [...new Set([
          ...h5TopicPrefs,
          ...h5CustomTimes.flatMap(ct => ct.themeIds || [])
        ])];

        if (PUBLIC_SCHEDULE_ID && IS_HTTP_SERVER) {
          try {
            const res = await api(`/api/public/schedules/${encodeURIComponent(PUBLIC_SCHEDULE_ID)}/submit`, {
              method: 'POST',
              body: {
                nickname: nick,
                pin,
                topicPrefs: allPickedThemes,
                customTimes: h5CustomTimes,
                targetMode,
                note: topicNote
              }
            });
            feedback.textContent = res.updated
              ? `已更新「${nick}」的主题与时间意愿（${h5CustomTimes.length} 个时段 · 每周 ${h5TopicDesiredCount} 节）✓`
              : `提交成功！老师已收到「${nick}」的主题与时间意愿（${h5CustomTimes.length} 个时段 · 每周 ${h5TopicDesiredCount} 节）✓`;
            showToast('提交成功');
          } catch (err) {
            feedback.classList.add('is-error');
            feedback.textContent = err.message;
          }
          return;
        }

        const existing = appState.members.find(m => m.nickname.trim() === nick && m.pin === pin);
        if (existing) {
          existing.hidden = false;
          existing.topicPrefs = [...allPickedThemes];
          existing.customTimes = h5CustomTimes.map(ct => ({ ...ct, themeIds: [...(ct.themeIds || [])] }));
          if (topicNote) existing.note = topicNote;
          existing.targetMode = targetMode;
          feedback.textContent = `已更新「${nick}」的主题与时间意愿（每周 ${h5TopicDesiredCount} 节）并同步给老师 ✓`;
        } else {
          appState.members.push({
            id: `m_h5_${Date.now()}`,
            nickname: nick,
            pin,
            mustSlots: [],
            availSlots: [],
            topicPrefs: [...allPickedThemes],
            customTimes: h5CustomTimes.map(ct => ({ ...ct, themeIds: [...(ct.themeIds || [])] })),
            targetMode,
            note: topicNote || '来自微信H5填报'
          });
          feedback.textContent = `提交成功！已同步「${nick}」的主题与时间（每周 ${h5TopicDesiredCount} 节）到老师看板 ✓`;
        }
        saveState();
        renderAll();
        return;
      }

      const availSlots = Object.entries(h5Selection).filter(([, v]) => v === 'avail').map(([k]) => k);
      const mustSlots = Object.entries(h5Selection).filter(([, v]) => v === 'must').map(([k]) => k);
      const totalSelected = availSlots.length + mustSlots.length;

      if (totalSelected === 0) {
        feedback.classList.add('is-error');
        feedback.textContent = '请至少点选一个你可以上课的时间段';
        return;
      }

      if (h5DesiredCount < mustSlots.length) {
        feedback.classList.add('is-error');
        feedback.textContent = `每周想上的节数不能小于必上课程数（${mustSlots.length} 节）`;
        return;
      }

      if (h5DesiredCount < 1) {
        feedback.classList.add('is-error');
        feedback.textContent = '请点击“每周想上几节课”的 ＋ 号，至少选择 1 节';
        return;
      }

      const targetMode = h5DesiredCount === totalSelected ? 'all' : `exact:${h5DesiredCount}`;

      if (PUBLIC_SCHEDULE_ID && IS_HTTP_SERVER) {
        try {
          const res = await api(`/api/public/schedules/${encodeURIComponent(PUBLIC_SCHEDULE_ID)}/submit`, {
            method: 'POST',
            body: { nickname: nick, pin, mustSlots, availSlots, targetMode }
          });
          feedback.textContent = res.updated
            ? `已更新「${nick}」的时间意愿（每周 ${h5DesiredCount} 节）✓`
            : `提交成功！老师已收到「${nick}」的时间意愿（每周 ${h5DesiredCount} 节）✓`;
          showToast('提交成功');
        } catch (err) {
          feedback.classList.add('is-error');
          feedback.textContent = err.message;
        }
        return;
      }

      const existing = appState.members.find(m => m.nickname.trim() === nick && m.pin === pin);
      if (existing) {
        existing.hidden = false;
        existing.availSlots = availSlots;
        existing.mustSlots = mustSlots;
        existing.targetMode = targetMode;
        feedback.textContent = `已更新「${nick}」的时间意愿（每周 ${h5DesiredCount} 节）并同步给老师 ✓`;
      } else {
        appState.members.push({
          id: `m_h5_${Date.now()}`,
          nickname: nick,
          pin,
          mustSlots,
          availSlots,
          targetMode,
          note: '来自微信H5填报'
        });
        feedback.textContent = `提交成功！已同步「${nick}」的意向（每周 ${h5DesiredCount} 节）到老师排课台 ✓`;
      }

      saveState();
      renderAll();
    });

    // Schedule mode switch (fixed vs topic)
    document.querySelectorAll('#schedule-mode-switch .mode-switch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode === 'topic' ? 'topic' : 'fixed';
        if (appState.mode === nextMode) return;
        appState.mode = nextMode;
        saveState();
        renderAll();
        showToast(nextMode === 'topic' ? '已切换至「主题征集」模式' : '已切换至「固定课表」模式');
      });
    });

    // H5 topic mode time picker controls
    document.querySelectorAll('#h5-quick-times .h5-quick-time-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        h5TopicTimeVal = btn.dataset.time;
        if (h5TopicTimeControl) h5TopicTimeControl.setValue(h5TopicTimeVal);
      });
    });
    document.getElementById('btn-h5-add-time').addEventListener('click', () => {
      if (appState.finalized) return;
      const timeVal = h5TopicTimeVal;
      if (!/^\d{2}:\d{2}$/.test(timeVal)) {
        showToast('请选择有效的时间（如 20:00）');
        return;
      }
      const existingCt = h5CustomTimes.find(ct => ct.weekday === h5TopicWeekdayVal && ct.time === timeVal);
      if (existingCt) {
        existingCt.themeIds = [...h5TopicPrefs];
      } else {
        h5CustomTimes.push({ weekday: h5TopicWeekdayVal, time: timeVal, themeIds: [...h5TopicPrefs] });
      }
      renderH5Preview();
    });
    document.getElementById('h5-topic-count-minus').addEventListener('click', () => {
      if (appState.finalized) return;
      if (h5TopicDesiredCount > 1) {
        h5TopicDesiredCount--;
        renderH5Preview();
      }
    });
    document.getElementById('h5-topic-count-plus').addEventListener('click', () => {
      if (appState.finalized) return;
      const maxC = Math.max(1, h5CustomTimes.length);
      if (h5TopicDesiredCount < maxC) {
        h5TopicDesiredCount++;
        renderH5Preview();
      }
    });

    // Sidebar collapse/expand (Desktop collapses whole left rail; Mobile toggles menu drawer)
    const appShellEl = document.getElementById('app-shell');
    const leftRailEl = document.querySelector('.left-rail');
    const railToggleBtn = document.getElementById('btn-rail-toggle');
    const railExpandBtn = document.getElementById('btn-rail-expand');

    if (railToggleBtn) {
      railToggleBtn.addEventListener('click', () => {
        if (window.innerWidth <= 960) {
          const opened = leftRailEl.classList.toggle('is-mobile-open');
          railToggleBtn.setAttribute('aria-expanded', String(opened));
        } else {
          const collapsed = appShellEl.classList.toggle('is-rail-collapsed');
          railToggleBtn.setAttribute('aria-expanded', String(!collapsed));
          if (railExpandBtn) railExpandBtn.hidden = !collapsed;
        }
      });
    }
    if (railExpandBtn) {
      railExpandBtn.addEventListener('click', () => {
        appShellEl.classList.remove('is-rail-collapsed');
        railExpandBtn.hidden = true;
        if (railToggleBtn) railToggleBtn.setAttribute('aria-expanded', 'true');
      });
    }

    // Share link button (with HTTP-safe dialog fallback so user always gets the selectable link)
    document.getElementById('btn-copy-share-link').addEventListener('click', async () => {
      if (tourActive || !appState.id) {
        showToast('请先结束教学引导并打开一个真实排课期次');
        return;
      }
      const shareUrl = `${window.location.origin}/?s=${encodeURIComponent(appState.id)}`;
      const res = await copyTextToClipboard(shareUrl);
      if (res.trusted && res.ok) {
        showToast('已复制会员填表链接（不含管理密钥），可直发微信群');
      } else {
        const input = document.getElementById('share-link-input');
        input.value = shareUrl;
        openDialog('dialog-share-link');
        setTimeout(() => { input.focus(); input.select(); }, 30);
      }
    });

    document.getElementById('btn-share-dialog-copy').addEventListener('click', () => {
      const input = document.getElementById('share-link-input');
      input.focus();
      input.select();
      input.setSelectionRange(0, input.value.length);
      const ok = copyTextSyncFallback(input.value);
      showToast(ok ? '已复制链接' : '请直接长按或按 Ctrl+C 复制选中链接');
    });

    // Periods & History Management
    document.getElementById('btn-open-periods').addEventListener('click', () => openPeriodsDialog());
    document.getElementById('btn-new-blank-period').addEventListener('click', () => openClonePeriodDialog(null));

    let clearFinalizedArmed = false;
    document.getElementById('btn-clear-finalized-periods').addEventListener('click', async (e) => {
      if (!IS_HTTP_SERVER || !currentTeacher) {
        showToast('本地预览模式下无需清理历史期次');
        return;
      }
      const btn = e.currentTarget;
      if (!clearFinalizedArmed) {
        clearFinalizedArmed = true;
        btn.textContent = '⚠ 再次点击确认清空全部已定稿期次';
        setTimeout(() => {
          clearFinalizedArmed = false;
          btn.textContent = '🗑 一键清空已定稿历史';
        }, 3500);
        return;
      }
      clearFinalizedArmed = false;
      btn.textContent = '🗑 一键清空已定稿历史';
      try {
        const res = await api('/api/schedules/clear-finalized', { method: 'POST', body: {} });
        await refreshSchedulesListAndCurrent();
        await renderPeriodsList();
        showToast(`已清空 ${res.deletedCount} 个已定稿的历史期次`);
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('clone-period-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!IS_HTTP_SERVER || !currentTeacher) return;
      const copyFromId = document.getElementById('clone-source-id').value || null;
      const title = document.getElementById('clone-new-title').value.trim();
      if (!title) return;
      try {
        const res = await api('/api/schedules', {
          method: 'POST',
          body: { title, copyFromId }
        });
        appState = res.schedule;
        await refreshSchedulesList();
        closeDialog('dialog-clone-period');
        closeDialog('dialog-periods');
        renderAll();
        showToast(copyFromId ? `已复制课程模板创建「${title}」` : `已新建期次「${title}」`);
      } catch (err) {
        showToast(err.message);
      }
    });

    // Password visibility toggle
    const pwdInput = document.getElementById('auth-password');
    const eyeBtn = document.getElementById('btn-toggle-password');
    const eyeShow = document.getElementById('icon-eye-show');
    const eyeHide = document.getElementById('icon-eye-hide');
    eyeBtn.addEventListener('click', () => {
      pwdInput.type = pwdInput.type === 'text' ? 'password' : 'text';
      const nowShowing = pwdInput.type === 'text';
      eyeBtn.setAttribute('aria-pressed', String(nowShowing));
      eyeBtn.setAttribute('aria-label', nowShowing ? '隐藏密码' : '显示密码');
      eyeShow.style.setProperty('display', nowShowing ? 'none' : 'block', 'important');
      eyeHide.style.setProperty('display', nowShowing ? 'block' : 'none', 'important');
    });

    // Teacher Auth Form
    let authMode = 'login';
    document.querySelectorAll('.auth-tab[data-auth-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        authMode = tab.dataset.authTab;
        document.querySelectorAll('.auth-tab').forEach(t => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        document.getElementById('auth-submit-btn').textContent = authMode === 'register' ? '注册并进入工作台' : '登录工作台';
        document.getElementById('auth-error').hidden = true;
      });
    });

    document.getElementById('auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('auth-error');
      errBox.hidden = true;
      const username = document.getElementById('auth-username').value.trim();
      const password = document.getElementById('auth-password').value;

      try {
        const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
        const res = await api(endpoint, {
          method: 'POST',
          body: { username, password }
        });
        currentTeacher = res.teacher;
        document.getElementById('auth-password').value = '';
        await enterTeacherDashboard();
      } catch (err) {
        errBox.hidden = false;
        errBox.textContent = err.message;
      }
    });

    document.getElementById('btn-logout').addEventListener('click', async () => {
      if (syncTimer) {
        clearInterval(syncTimer);
        syncTimer = null;
      }
      try { await api('/api/auth/logout', { method: 'POST', body: {} }); } catch (_) {}
      currentTeacher = null;
      teacherSchedules = [];
      appState = createEmptyState();
      showAuthScreen();
    });

    document.getElementById('btn-export-backup').addEventListener('click', async () => {
      if (!IS_HTTP_SERVER || !currentTeacher) {
        showToast('请先登录教师账号');
        return;
      }
      try {
        const payload = await api('/api/backup/export');
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const d = new Date();
        const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
        a.href = url;
        a.download = `轻排课备份_${currentTeacher.username}_${stamp}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('备份文件已开始下载，请妥善保存');
      } catch (err) {
        showToast('导出失败：' + err.message);
      }
    });

    document.getElementById('btn-import-backup').addEventListener('click', () => {
      if (!IS_HTTP_SERVER || !currentTeacher) {
        showToast('请先登录教师账号');
        return;
      }
      document.getElementById('backup-file-input').click();
    });

    document.getElementById('backup-file-input').addEventListener('change', async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      if (!window.confirm('导入备份会覆盖当前账号下的全部期次数据，且不可撤销。确定继续吗？')) {
        event.target.value = '';
        return;
      }
      try {
        const text = await file.text();
        await api('/api/backup/import', { method: 'POST', body: JSON.parse(text) });
        event.target.value = '';
        await refreshSchedulesListAndCurrent();
        showToast('备份已恢复');
      } catch (err) {
        event.target.value = '';
        showToast('导入失败：' + err.message);
      }
    });
  }

  // ---------- Periods & Auth Helpers ----------
  async function refreshSchedulesList() {
    const res = await api('/api/schedules');
    teacherSchedules = res.schedules || [];
    return teacherSchedules;
  }

  async function refreshSchedulesListAndCurrent() {
    await refreshSchedulesList();
    if (teacherSchedules.length === 0) {
      const created = await api('/api/schedules', { method: 'POST', body: {} });
      appState = created.schedule;
      await refreshSchedulesList();
    } else if (!teacherSchedules.some(s => s.id === appState.id)) {
      const loaded = await api(`/api/schedules/${encodeURIComponent(teacherSchedules[0].id)}`);
      appState = loaded.schedule;
    }
    renderAll();
  }

  async function openPeriodsDialog() {
    if (!IS_HTTP_SERVER || !currentTeacher) {
      showToast('请通过 node server.js 启动服务端后管理多期历史');
      return;
    }
    await renderPeriodsList();
    openDialog('dialog-periods');
  }

  function openClonePeriodDialog(sourceSchedule) {
    document.getElementById('clone-source-id').value = sourceSchedule ? sourceSchedule.id : '';
    document.getElementById('clone-dialog-title').textContent = sourceSchedule ? '复制课程模板建新期' : '新建空白排课期次';
    document.getElementById('clone-source-desc').textContent = sourceSchedule
      ? `将复制「${sourceSchedule.title}」的全部课程时间、班级名称与人数限制（不带入旧会员与旧排班）。`
      : '将创建一个全新的空白排课期次并生成独立分享链接。';
    const d = new Date();
    document.getElementById('clone-new-title').value = sourceSchedule
      ? `${sourceSchedule.title}（新一期）`
      : `${d.getFullYear()}年${d.getMonth() + 1}月 · 团课排班`;
    openDialog('dialog-clone-period');
  }

  async function renderPeriodsList() {
    const listEl = document.getElementById('periods-list');
    await refreshSchedulesList();
    listEl.innerHTML = '';

    if (teacherSchedules.length === 0) {
      listEl.innerHTML = `<div class="slot-empty-hint">暂无排课期次</div>`;
      return;
    }

    for (const s of teacherSchedules) {
      const isCurrent = s.id === appState.id && !tourActive;
      const row = document.createElement('div');
      row.className = `period-row${isCurrent ? ' is-current' : ''}`;
      const dateStr = new Date(s.updatedAt).toLocaleDateString('zh-CN');

      row.innerHTML = `
        <div class="period-row-info">
          <div class="period-row-title">
            <span>${escapeHtml(s.title)}</span>
            ${isCurrent ? '<span class="badge-soft">当前</span>' : ''}
            <span class="status-pill ${s.finalized ? 'is-finalized' : ''}">${s.finalized ? '已定稿' : '排课中'}</span>
          </div>
          <div class="period-row-meta">${s.slotCount} 节课程 · ${s.memberCount} 位会员 · 更新于 ${dateStr}</div>
        </div>
        <div class="period-row-actions"></div>
      `;

      const actionsEl = row.querySelector('.period-row-actions');

      if (!isCurrent) {
        const switchBtn = document.createElement('button');
        switchBtn.type = 'button';
        switchBtn.className = 'tool-btn';
        switchBtn.textContent = '切换进入';
        switchBtn.addEventListener('click', async () => {
          const loaded = await api(`/api/schedules/${encodeURIComponent(s.id)}`);
          appState = loaded.schedule;
          closeDialog('dialog-periods');
          renderAll();
          showToast(`已切换到「${appState.title}」`);
        });
        actionsEl.appendChild(switchBtn);
      }

      const cloneBtn = document.createElement('button');
      cloneBtn.type = 'button';
      cloneBtn.className = 'tool-btn';
      cloneBtn.textContent = '复制模板建新期';
      cloneBtn.addEventListener('click', () => openClonePeriodDialog(s));
      actionsEl.appendChild(cloneBtn);

      let deleteArmed = false;
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'danger-text-btn';
      delBtn.textContent = '删除清空';
      delBtn.addEventListener('click', async () => {
        if (!deleteArmed) {
          deleteArmed = true;
          delBtn.textContent = '确认清空?';
          setTimeout(() => {
            deleteArmed = false;
            delBtn.textContent = '删除清空';
          }, 3000);
          return;
        }
        try {
          await api(`/api/schedules/${encodeURIComponent(s.id)}`, { method: 'DELETE' });
          await refreshSchedulesListAndCurrent();
          await renderPeriodsList();
          showToast(`已清空「${s.title}」的排课数据`);
        } catch (err) {
          showToast(err.message);
        }
      });
      actionsEl.appendChild(delBtn);

      listEl.appendChild(row);
    }
  }

  function showAuthScreen() {
    document.getElementById('auth-screen').hidden = false;
    document.getElementById('app-shell').hidden = true;
    document.getElementById('tour-card').hidden = true;
    const pwdInput = document.getElementById('auth-password');
    const eyeBtn = document.getElementById('btn-toggle-password');
    if (pwdInput && eyeBtn) {
      pwdInput.type = 'password';
      eyeBtn.setAttribute('aria-pressed', 'false');
      eyeBtn.setAttribute('aria-label', '显示密码');
      document.getElementById('icon-eye-show').style.setProperty('display', 'block', 'important');
      document.getElementById('icon-eye-hide').style.setProperty('display', 'none', 'important');
    }
    clearTourSpotlight();
  }

  function startTeacherSyncPoll() {
    if (syncTimer) clearInterval(syncTimer);
    syncTimer = setInterval(async () => {
      if (!IS_HTTP_SERVER || !currentTeacher || tourActive || dragState || !appState.id) return;
      if (document.querySelector('dialog[open]')) return;
      try {
        const res = await api(`/api/schedules/${encodeURIComponent(appState.id)}`);
        const latest = res.schedule;
        if (!latest) return;
        const changed = latest.members.length !== appState.members.length
          || JSON.stringify(latest.members) !== JSON.stringify(appState.members);
        if (changed) {
          appState = latest;
          renderAll();
          showToast('收到会员新提交的时间意愿，已自动同步');
        }
      } catch (_) {}
    }, 8000);
  }

  async function enterTeacherDashboard() {
    document.getElementById('auth-screen').hidden = true;
    document.getElementById('app-shell').hidden = false;
    document.getElementById('teacher-account-card').hidden = false;
    document.getElementById('teacher-account-name').textContent = currentTeacher.displayName || currentTeacher.username;
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) logoutBtn.hidden = Boolean(currentTeacher.singleUser);

    await refreshSchedulesListAndCurrent();
    startTeacherSyncPoll();

    const seenTour = (() => {
      try { return localStorage.getItem(TOUR_SEEN_KEY) === '1'; } catch (_) { return false; }
    })();
    if (!seenTour && appState.slots.length === 0 && appState.members.length === 0) {
      startTour();
    } else {
      renderAll();
    }
  }

  async function initPublicMemberApp(scheduleId) {
    document.body.classList.add('is-public-member');
    document.getElementById('auth-screen').hidden = true;
    document.getElementById('app-shell').hidden = false;
    document.getElementById('view-teacher').classList.remove('is-active');
    document.getElementById('view-member').classList.add('is-active');

    try {
      const data = await api(`/api/public/schedules/${encodeURIComponent(scheduleId)}`);
      appState = {
        id: data.id,
        title: data.title,
        mode: data.mode || 'fixed',
        themes: data.themes || [],
        teacherName: data.teacherName,
        finalized: data.finalized,
        slots: data.slots || [],
        members: [],
        assignments: []
      };
      renderH5Preview();
      if (data.teacherName) {
        document.getElementById('h5-title').textContent = `${data.title}（${data.teacherName}）`;
      }
    } catch (err) {
      document.getElementById('h5-title').textContent = '无法打开排课链接';
      document.getElementById('h5-slots').innerHTML = `<div class="slot-empty-hint">${escapeHtml(err.message)}</div>`;
      document.getElementById('h5-submit-btn').disabled = true;
    }
  }

  async function boot() {
    initEvents();

    if (PUBLIC_SCHEDULE_ID && IS_HTTP_SERVER) {
      await initPublicMemberApp(PUBLIC_SCHEDULE_ID);
      return;
    }

    if (!IS_HTTP_SERVER) {
      // Fallback for opening index.html directly via file://
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.slots) && Array.isArray(parsed.members)) {
            appState = parsed;
          }
        }
      } catch (_) {}
      const seenTour = (() => {
        try { return localStorage.getItem(TOUR_SEEN_KEY) === '1'; } catch (_) { return false; }
      })();
      if (!seenTour && appState.slots.length === 0 && appState.members.length === 0) {
        startTour();
      } else {
        renderAll();
      }
      return;
    }

    try {
      const me = await api('/api/auth/me');
      if (!me.teacher) {
        showAuthScreen();
        return;
      }
      currentTeacher = me.teacher;
      await enterTeacherDashboard();
    } catch (err) {
      showAuthScreen();
      showToast(`连接服务失败：${err.message}`);
    }
  }

  boot();
})();
