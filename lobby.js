// =========================================================================
// 搶救期末考｜全科互動闖關學習大廳核心邏輯 (LobbyApp)
// 功能：
//   1. 整合計算機概論、程式設計 (C/C++)、微積分 (3-3~5-1) 三大入口卡片
//   2. 自動偵測線上版 (GitHub Pages) 與本機檔案版 (file://)，支援一鍵切換
//   3. 共用 Supabase Auth 登入，自動同步讀取三科雲端＋本機進度總覽
//   4. 記錄「上次進入科目」與各科自訂「期末考日期倒數」
// =========================================================================
(function () {
  'use strict';

  const SUPABASE_URL = 'https://orpnobqwzbdncrqsjdrl.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_T1Moc4B8me4uQVZ02Bcp1A_lSL78geK';

  const LAST_SUBJECT_KEY = 'rescue_lobby_last_subject_v1';
  const EXAM_DATES_KEY = 'rescue_lobby_exam_dates_v1';
  const EXAM_DATES_TS_KEY = 'rescue_lobby_exam_dates_ts_v1';
  const LAST_UID_KEY = 'rescue_lobby_last_uid_v1';

  const SUBJECTS = [
    {
      id: 'cs',
      name: '計算機概論',
      shortTag: '七模式互動繪圖',
      emblem: '🖥️',
      bannerClass: 'banner-cs',
      fillClass: 'fill-cs',
      btnClass: 'btn-cs',
      subtitle: '滑鼠拖曳繪圖＋無限闖關，涵蓋六大核心單元與盲測模擬訓練。',
      onlineUrl: 'https://pangolin228922.github.io/rescue-finals/',
      localUrl: '../計概/搶救期末考/index.html',
      highlights: [
        { text: '磁碟排程 6 演算法' },
        { text: '程式流程控制流程圖' },
        { text: 'OSI 七層與拓樸' },
        { text: '資訊安全加密簽章' },
        { text: '電子商務模式' },
        { text: '演算法＆模擬訓練' }
      ],
      modules: [
        { key: 'disk', cloudCol: 'disk_progress', localKey: 'disk_sched_campaign_v2', name: '磁碟排程演算法' },
        { key: 'flow', cloudCol: 'flow_progress', localKey: 'cs_flowchart_campaign_v1', name: '程式流程控制流程圖' },
        { key: 'net',  cloudCol: 'net_progress',  localKey: 'cs_network_campaign_v1',   name: '網路通訊與 OSI' },
        { key: 'sec',  cloudCol: 'sec_progress',  localKey: 'cs_security_campaign_v1',  name: '資訊安全與加解密' },
        { key: 'ecom', cloudCol: 'ecom_progress', localKey: 'cs_ecommerce_campaign_v1', name: '電子商務' },
        { key: 'algo', cloudCol: 'algo_progress', localKey: 'cs_algorithm_campaign_v1', name: '演算法' }
      ],
      mockLocalKey: 'cs_mock_training_v1',
      cloudSource: 'table_user_progress'
    },
    {
      id: 'cpp',
      name: '程式設計 (C/C++)',
      shortTag: '七模式實戰追蹤',
      emblem: '</>',
      bannerClass: 'banner-cpp',
      fillClass: 'fill-cpp',
      btnClass: 'btn-cpp',
      subtitle: '程式碼填空、指標記憶體追蹤、動態雙重指標、鏈結串列與期末上機實戰。',
      onlineUrl: 'https://pangolin228922.github.io/rescue-finals-cpp/',
      localUrl: '../程式設計相關課程/搶救期末考/index.html',
      highlights: [
        { text: 'Ch6 數字陣列與矩陣' },
        { text: 'Ch7 字元與字串' },
        { text: 'Ch8 指標與參數傳遞' },
        { text: 'Ch8 動態與雙重指標' },
        { text: 'Ch9 結構與自我參考' },
        { text: '上機實戰＆遞迴' }
      ],
      modules: [
        { key: 'arr', localKey: 'cpp_prog_arr_v1', name: 'Ch6 數字陣列與矩陣' },
        { key: 'str', localKey: 'cpp_prog_str_v1', name: 'Ch7 字元與字串' },
        { key: 'ptr', localKey: 'cpp_prog_ptr_v1', name: 'Ch8（上）指標追蹤' },
        { key: 'dyn', localKey: 'cpp_prog_dyn_v1', name: 'Ch8（下）動態與雙重指標' },
        { key: 'stc', localKey: 'cpp_prog_stc_v1', name: 'Ch9 結構與鏈結串列' },
        { key: 'lab', localKey: 'cpp_prog_lab_v1', name: '期末上機實戰＆遞迴' }
      ],
      mockLocalKey: 'cpp_mock_training_v1',
      cloudSource: 'meta_cpp_progress'
    },
    {
      id: 'calc',
      name: '微積分（3-3 ～ 5-1）',
      shortTag: '🔥 小考原題 50 題',
      emblem: '∫',
      bannerClass: 'banner-calc',
      fillClass: 'fill-calc',
      btnClass: 'btn-calc',
      subtitle: '專攻教授愛出小考與習題原題！內建 KaTeX 公式排版、等價判題與幾何 SVG 沙盒。',
      onlineUrl: 'https://pangolin228922.github.io/rescue-finals-calculus/',
      localUrl: '../危機分/搶救期末考/index.html',
      highlights: [
        { text: '🔥 兩次小考全 50 題原題', hot: true },
        { text: 'Ch3-3 羅必達法則' },
        { text: 'Ch4-1 黎曼和定義' },
        { text: 'Ch4-2 微積分基本定理' },
        { text: 'Ch4-3 性質、面積與不等式' },
        { text: 'Ch5-1 不定積分（+C 檢查）' }
      ],
      modules: [
        { key: 'qorig', localKey: 'calc_prog_qorig_v1', name: '🔥 小考原題特訓（50 題）' },
        { key: 'lhop',  localKey: 'calc_prog_lhop_v1',  name: 'Ch3-3 羅必達法則' },
        { key: 'riem',  localKey: 'calc_prog_riem_v1',  name: 'Ch4-1 黎曼和與定義' },
        { key: 'ftc',   localKey: 'calc_prog_ftc_v1',   name: 'Ch4-2 微積分基本定理' },
        { key: 'def',   localKey: 'calc_prog_def_v1',   name: 'Ch4-3 性質與面積' },
        { key: 'indef', localKey: 'calc_prog_indef_v1', name: 'Ch5-1 不定積分公式' }
      ],
      mockLocalKey: 'calc_mock_training_v1',
      cloudSource: 'meta_calc_progress'
    },
    {
      id: 'linux',
      name: 'Linux 實務練習',
      shortTag: '80% 必考 34 題庫',
      emblem: '$_',
      bannerClass: 'banner-linux',
      fillClass: 'fill-linux',
      btnClass: 'btn-linux',
      subtitle: 'CH04～CH12 六大章節實機指令闖關、模擬盲測，以及含講義頁碼與 AI 生成紅字標示的自由速查總表。',
      onlineUrl: 'https://pangolin228922.github.io/rescue-finals-linux/',
      localUrl: '../linux實務練習/搶救期末考/index.html',
      highlights: [
        { text: '34 題講義頁碼總表', hot: true },
        { text: 'CH04 檔案系統與權限' },
        { text: 'CH05 磁碟與連結' },
        { text: 'CH07 帳號與群組' },
        { text: 'CH09 SSH 遠端連線' },
        { text: 'CH10 程序＆CH12 排程' }
      ],
      modules: [
        { key: 'ch04', localKey: 'linux_prog_ch04_v1', name: 'CH04 檔案系統與權限' },
        { key: 'ch05', localKey: 'linux_prog_ch05_v1', name: 'CH05 磁碟與檔案系統管理' },
        { key: 'ch07', localKey: 'linux_prog_ch07_v1', name: 'CH07 帳號與群組管理' },
        { key: 'ch09', localKey: 'linux_prog_ch09_v1', name: 'CH09 SSH 遠端連線實務' },
        { key: 'ch10', localKey: 'linux_prog_ch10_v1', name: 'CH10 系統資訊與程序管理' },
        { key: 'ch12', localKey: 'linux_prog_ch12_v1', name: 'CH12 排程工作' }
      ],
      targetCleared: 34,
      mockLocalKey: 'linux_mock_training_v1',
      cloudSource: 'meta_linux_progress'
    },
    {
      id: 'iie',
      name: '資訊工程導論',
      shortTag: 'Module 3-5 全 116 題',
      emblem: 'IIE',
      bannerClass: 'banner-iie',
      fillClass: 'fill-iie',
      btnClass: 'btn-iie',
      subtitle: '比照期末考 80 分鐘 50 題規格！涵蓋 Module 3–5（Ch06–08）術語填空、是非、單選、多選與程式判讀，附 113 詞字典與位址計算機。',
      onlineUrl: 'https://pangolin228922.github.io/rescue-finals-iie/',
      localUrl: '../資工導論/搶救期末考/index.html',
      highlights: [
        { text: '🔥 50 題 80 分鐘模擬考', hot: true },
        { text: '113 必考英文術語字典', hot: true },
        { text: 'Ch06 語言與 Row-major' },
        { text: 'Ch07 軟體工程 / UML / QA' },
        { text: 'Ch08 資料結構與二元樹走訪' },
        { text: 'Ch08 ADT / Pointer / 複雜度' }
      ],
      modules: [
        { key: 'pl_hist',  localKey: 'iie_prog_pl_hist_v1',  name: 'Ch6.1–6.2 語言與傳統概念' },
        { key: 'pl_oop',   localKey: 'iie_prog_pl_oop_v1',   name: 'Ch6.3 & 6.5 程序與 OOP' },
        { key: 'se_sdlc',  localKey: 'iie_prog_se_sdlc_v1',  name: 'Ch7.1–7.3 SDLC 與方法論' },
        { key: 'se_mod',   localKey: 'iie_prog_se_mod_v1',   name: 'Ch7.4 Coupling 與 Cohesion' },
        { key: 'se_uml',   localKey: 'iie_prog_se_uml_v1',   name: 'Ch7.5 UML 與設計模式' },
        { key: 'se_qa',    localKey: 'iie_prog_se_qa_v1',    name: 'Ch7.6–7.9 QA、HCI 與智財' },
        { key: 'da_basic', localKey: 'iie_prog_da_basic_v1', name: 'Ch8.1–8.2 資料結構與概念' },
        { key: 'da_impl',  localKey: 'iie_prog_da_impl_v1',  name: 'Ch8.3 & 8.5–8.6 實作與 ADT' }
      ],
      targetCleared: 116,
      mockLocalKey: 'iie_mock_training_v1',
      cloudSource: 'meta_iie_progress'
    }
  ];

  // 偵測預設開啟模式：若以 file:// 開啟預設本機版，否則一律預設線上版
  const isFileProtocol = window.location.protocol === 'file:';
  let launchEnv = isFileProtocol ? 'local' : 'online';

  let sb = null;
  let currentUser = null;
  let currentDisplayName = '';
  let lastLoadedAt = null;
  let syncStatus = 'guest';
  let lobbySyncTimer = null;
  let authTab = 'login';
  let pendingResendEmail = '';
  let cloudSnapshots = { cs: null, cpp: null, calc: null, linux: null, iie: null };
  const expandedCards = new Set();

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function sanitizeProg(raw) {
    if (!raw || typeof raw !== 'object') return { unlocked: 1, stars: {}, streak: 0 };
    const stars = {};
    if (raw.stars && typeof raw.stars === 'object') {
      Object.entries(raw.stars).forEach(([k, v]) => {
        const lv = Number(k);
        const st = Math.max(0, Math.min(3, Math.floor(Number(v) || 0)));
        if (lv >= 1 && st > 0) stars[String(lv)] = st;
      });
    }
    const uVal = Number(raw.unlocked != null ? raw.unlocked : raw.unlockedLevel);
    return {
      unlocked: Math.max(1, Math.floor(uVal || 1)),
      stars,
      streak: Math.max(0, Math.floor(Number(raw.streak) || 0))
    };
  }

  function sanitizeMock(raw) {
    if (!raw || typeof raw !== 'object') return { attempted: 0, passed: 0, firstTryPass: 0, streak: 0, bestStreak: 0 };
    return {
      attempted: Math.max(0, Math.floor(Number(raw.attempted) || 0)),
      passed: Math.max(0, Math.floor(Number(raw.passed) || 0)),
      firstTryPass: Math.max(0, Math.floor(Number(raw.firstTryPass) || 0)),
      streak: Math.max(0, Math.floor(Number(raw.streak) || 0)),
      bestStreak: Math.max(0, Math.floor(Number(raw.bestStreak) || 0))
    };
  }

  function mergeProg(a, b) {
    const pa = sanitizeProg(a);
    const pb = sanitizeProg(b);
    const stars = Object.assign({}, pa.stars);
    Object.entries(pb.stars).forEach(([k, v]) => {
      stars[k] = Math.max(Number(stars[k]) || 0, Number(v) || 0);
    });
    return {
      unlocked: Math.max(pa.unlocked, pb.unlocked),
      stars,
      streak: Math.max(pa.streak, pb.streak)
    };
  }

  function readLocalJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function sanitizeExamDates(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    const validIds = new Set(SUBJECTS.map(s => s.id));
    Object.entries(raw).forEach(([k, v]) => {
      if (validIds.has(k) && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.trim())) {
        out[k] = v.trim();
      }
    });
    return out;
  }

  function loadExamDates() {
    return sanitizeExamDates(readLocalJson(EXAM_DATES_KEY));
  }

  function getLocalDatesTs() {
    const n = Number(localStorage.getItem(EXAM_DATES_TS_KEY) || 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function writeLocalExamDates(dates, ts) {
    try {
      localStorage.setItem(EXAM_DATES_KEY, JSON.stringify(sanitizeExamDates(dates)));
      if (typeof ts === 'number' && Number.isFinite(ts)) {
        localStorage.setItem(EXAM_DATES_TS_KEY, String(ts));
      }
    } catch (_) {}
  }

  function saveExamDate(subjId, dateStr) {
    const dates = loadExamDates();
    if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) dates[subjId] = dateStr.trim();
    else delete dates[subjId];
    writeLocalExamDates(dates, Date.now());
    scheduleLobbySettingsSync();
  }

  async function pushLobbySettingsNow() {
    if (lobbySyncTimer) {
      clearTimeout(lobbySyncTimer);
      lobbySyncTimer = null;
    }
    if (!sb || !currentUser) return false;
    syncStatus = 'syncing';
    renderAuthBar();
    try {
      const nowTs = Math.max(Date.now(), getLocalDatesTs());
      const dates = loadExamDates();
      const lastSubj = localStorage.getItem(LAST_SUBJECT_KEY) || '';
      const payload = {
        exam_dates: dates,
        last_subject: lastSubj,
        updated_at: nowTs
      };
      const { data, error } = await sb.auth.updateUser({ data: { lobby_settings: payload } });
      if (error) throw error;
      if (data && data.user) currentUser = data.user;
      writeLocalExamDates(dates, nowTs);
      lastLoadedAt = new Date();
      syncStatus = 'synced';
      renderAuthBar();
      renderAccountPanel();
      return true;
    } catch (err) {
      console.error('[Lobby] 同步大廳考試日期至雲端失敗:', err);
      syncStatus = 'error';
      renderAuthBar();
      return false;
    }
  }

  function scheduleLobbySettingsSync() {
    if (!sb || !currentUser) return;
    syncStatus = 'syncing';
    renderAuthBar();
    if (lobbySyncTimer) clearTimeout(lobbySyncTimer);
    lobbySyncTimer = setTimeout(() => {
      lobbySyncTimer = null;
      pushLobbySettingsNow();
    }, 250);
  }

  function getCountdownBadge(dateStr) {
    if (!dateStr) return null;
    const parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    const target = new Date(parts[0], parts[1] - 1, parts[2]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((target - today) / 86400000);
    if (diffDays < 0) return { text: '已考完', urgent: false };
    if (diffDays === 0) return { text: '🔥 今天考試！', urgent: true };
    if (diffDays <= 3) return { text: `🔥 倒數 ${diffDays} 天`, urgent: true };
    return { text: `📅 倒數 ${diffDays} 天`, urgent: false };
  }

  // 聚合單一科目的本機＋雲端進度
  function getSubjectStats(subj) {
    const cloud = cloudSnapshots[subj.id];
    let totalStars = 0;
    let totalCleared = 0;
    let maxTargetCleared = subj.targetCleared || (subj.modules.length * 15); // 每模組 World 1 15 關（或指定題庫總數）作為視覺進度條基準
    const modDetails = [];

    subj.modules.forEach(m => {
      const localP = sanitizeProg(readLocalJson(m.localKey));
      let cloudP = null;
      if (cloud) {
        if (subj.cloudSource === 'table_user_progress' && m.cloudCol && cloud[m.cloudCol]) {
          cloudP = sanitizeProg(cloud[m.cloudCol]);
        } else if (cloud[m.key]) {
          cloudP = sanitizeProg(cloud[m.key]);
        }
      }
      const merged = cloudP ? mergeProg(localP, cloudP) : localP;
      const mStars = Object.values(merged.stars).reduce((a, b) => a + b, 0);
      const mCleared = Object.keys(merged.stars).length;
      totalStars += mStars;
      totalCleared += mCleared;
      modDetails.push({
        name: m.name,
        unlocked: merged.unlocked,
        stars: mStars,
        cleared: mCleared
      });
    });

    const localMock = sanitizeMock(readLocalJson(subj.mockLocalKey));
    const cloudMock = (cloud && cloud.mock) ? sanitizeMock(cloud.mock) : null;
    const mock = cloudMock ? {
      attempted: Math.max(localMock.attempted, cloudMock.attempted),
      passed: Math.max(localMock.passed, cloudMock.passed),
      firstTryPass: Math.max(localMock.firstTryPass, cloudMock.firstTryPass),
      streak: Math.max(localMock.streak, cloudMock.streak),
      bestStreak: Math.max(localMock.bestStreak, cloudMock.bestStreak)
    } : localMock;

    const pct = Math.min(100, Math.round((totalCleared / maxTargetCleared) * 100));
    return { totalStars, totalCleared, maxTargetCleared, pct, mock, modDetails };
  }

  function getTargetUrl(subj) {
    return launchEnv === 'local' ? subj.localUrl : subj.onlineUrl;
  }

  function getAltUrl(subj) {
    return launchEnv === 'local' ? subj.onlineUrl : subj.localUrl;
  }

  function recordVisit(subjId) {
    try { localStorage.setItem(LAST_SUBJECT_KEY, subjId); } catch (_) {}
    scheduleLobbySettingsSync();
  }

  // ==================== 畫面渲染 ====================
  function renderEnvSwitcher() {
    const sw = document.getElementById('env-switch');
    const hint = document.getElementById('launch-mode-hint');
    if (sw) {
      // 在線上網域（GitHub Pages）不需要本機版切換按鈕，避免困惑；在 file:// 才顯示切換
      sw.classList.toggle('hidden', !isFileProtocol);
      const btnOn = document.getElementById('btn-env-online');
      const btnLoc = document.getElementById('btn-env-local');
      if (btnOn) btnOn.classList.toggle('active', launchEnv === 'online');
      if (btnLoc) btnLoc.classList.toggle('active', launchEnv === 'local');
    }
    if (hint) {
      hint.textContent = launchEnv === 'local'
        ? '目前開啟方式：OneDrive 本機檔案版（可直接切換上方「線上版」）'
        : '目前開啟方式：GitHub Pages 線上版（手機／電腦皆可開）';
    }
  }

  function renderAll() {
    renderEnvSwitcher();
    const dates = loadExamDates();

    let grandStars = 0;
    let grandCleared = 0;
    let grandMockPassed = 0;
    let grandMockAttempted = 0;

    const grid = document.getElementById('subject-grid');
    if (!grid) return;
    grid.innerHTML = '';

    SUBJECTS.forEach(subj => {
      const st = getSubjectStats(subj);
      grandStars += st.totalStars;
      grandCleared += st.totalCleared;
      grandMockPassed += st.mock.passed;
      grandMockAttempted += st.mock.attempted;

      const countdown = getCountdownBadge(dates[subj.id]);
      const isExpanded = expandedCards.has(subj.id);
      const primaryUrl = getTargetUrl(subj);
      const primaryTarget = launchEnv === 'online' ? '_self' : '_self';

      const card = document.createElement('article');
      card.className = 'subject-card';
      card.innerHTML = `
        <div class="subject-card-banner ${subj.bannerClass}">
          <div class="banner-top">
            <span class="subj-emblem" aria-hidden="true">${escHtml(subj.emblem)}</span>
            <div class="banner-badges">
              <span class="banner-chip">${escHtml(subj.shortTag)}</span>
              ${countdown ? `<span class="banner-chip ${countdown.urgent ? 'urgent' : ''}">${escHtml(countdown.text)}</span>` : ''}
            </div>
          </div>
          <div>
            <h3>${escHtml(subj.name)}</h3>
            <p class="subj-sub">${escHtml(subj.subtitle)}</p>
          </div>
        </div>

        <div class="subject-card-body">
          <div class="topic-chips">
            ${subj.highlights.map(h => `<span class="topic-chip ${h.hot ? 'hot' : ''}">${escHtml(h.text)}</span>`).join('')}
          </div>

          <div class="prog-box">
            <div class="prog-row-top">
              <span>World 1 通關進度（${st.totalCleared} / ${st.maxTargetCleared} 關）</span>
              <span class="prog-stars">★ ${st.totalStars}</span>
            </div>
            <div class="prog-bar-track">
              <div class="prog-bar-fill ${subj.fillClass}" style="width:${st.pct}%"></div>
            </div>
            <div class="prog-meta-row">
              <span>模擬訓練：<strong>${st.mock.passed}</strong> / ${st.mock.attempted} 通過</span>
              <span>最高連勝：<strong>${st.mock.bestStreak}</strong></span>
            </div>

            <button type="button" class="detail-toggle-btn" data-toggle-detail="${subj.id}">
              ${isExpanded ? `▲ 收合 ${subj.modules.length} 主題進度明細` : `▼ 展開 ${subj.modules.length} 主題進度明細`}
            </button>

            <div class="module-breakdown ${isExpanded ? '' : 'hidden'}">
              ${st.modDetails.map(md => `
                <div class="mod-row">
                  <span class="mod-row-name">${escHtml(md.name)}</span>
                  <span class="mod-row-vals">
                    <span>Lv.${md.unlocked}</span>
                    <span class="st">★ ${md.stars}</span>
                  </span>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="exam-date-row">
            <label for="date-${subj.id}" style="font-weight:700;">📅 考試日期</label>
            <input id="date-${subj.id}" type="date" value="${escHtml(dates[subj.id] || '')}" data-date-subj="${subj.id}" />
          </div>

          <div class="card-actions">
            <a href="${escHtml(primaryUrl)}" target="${primaryTarget}" class="launch-btn ${subj.btnClass}" data-launch-subj="${subj.id}">
              <span>▶ 進入${escHtml(subj.name)}</span>
            </a>
            <div class="secondary-links" style="justify-content:flex-end;">
              ${isFileProtocol
                ? `<a class="alt-link" href="${escHtml(getAltUrl(subj))}" target="_blank" rel="noopener">${launchEnv === 'local' ? '🌐 改開線上版 ↗' : '💻 改開本機版'}</a>`
                : `<a class="alt-link" href="${escHtml(subj.onlineUrl)}" target="_blank" rel="noopener">↗ 新分頁開啟</a>`
              }
            </div>
          </div>
        </div>
      `;

      card.querySelector('[data-toggle-detail]').addEventListener('click', () => {
        if (expandedCards.has(subj.id)) expandedCards.delete(subj.id);
        else expandedCards.add(subj.id);
        renderAll();
      });

      card.querySelector('[data-date-subj]').addEventListener('change', e => {
        saveExamDate(subj.id, e.target.value);
        renderAll();
      });

      card.querySelector('[data-launch-subj]').addEventListener('click', () => {
        recordVisit(subj.id);
      });

      grid.appendChild(card);
    });

    // 更新頂部全科統計
    const starsEl = document.getElementById('stat-total-stars');
    const clearedEl = document.getElementById('stat-total-cleared');
    const mockEl = document.getElementById('stat-total-mock');
    if (starsEl) starsEl.textContent = `★ ${grandStars}`;
    if (clearedEl) clearedEl.textContent = `${grandCleared} 關`;
    if (mockEl) mockEl.textContent = `${grandMockPassed} / ${grandMockAttempted}`;

    // 更新「繼續上次科目」快捷鈕
    const lastId = localStorage.getItem(LAST_SUBJECT_KEY);
    const lastSubj = SUBJECTS.find(s => s.id === lastId);
    const resumeBtn = document.getElementById('btn-resume-last');
    const resumeName = document.getElementById('resume-last-name');
    if (resumeBtn && resumeName) {
      if (lastSubj) {
        resumeName.textContent = lastSubj.name;
        resumeBtn.href = getTargetUrl(lastSubj);
        resumeBtn.classList.remove('hidden');
      } else {
        resumeBtn.classList.add('hidden');
      }
    }

    // 更新歡迎詞
    const greetEl = document.getElementById('hero-greeting');
    if (greetEl) {
      greetEl.textContent = currentUser
        ? `歡迎回來，${getUserLabel()}！選擇科目開始衝刺期末考`
        : '選擇科目，立刻開始搶救期末考！';
    }
  }

  // ==================== Supabase 共用雲端帳號與三科進度讀取 ====================
  function getUserLabel() {
    if (!currentUser) return '訪客模式';
    if (currentDisplayName && currentDisplayName.trim()) return currentDisplayName.trim();
    const metaName = currentUser.user_metadata && currentUser.user_metadata.display_name;
    if (metaName && String(metaName).trim()) return String(metaName).trim();
    return (currentUser.email || '已登入').split('@')[0];
  }

  function formatSyncTime(d) {
    if (!d) return '尚未載入';
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function translateAuthError(err) {
    const msg = String((err && err.message) || err || '');
    const low = msg.toLowerCase();
    if (low.includes('invalid login credentials')) return '信箱或密碼錯誤，請再檢查一次。';
    if (low.includes('email not confirmed')) return '此信箱尚未完成驗證，請先至信箱點擊驗證連結，或按下方重寄驗證信。';
    if (low.includes('user already registered')) return '此信箱已經註冊過了，請直接切換至「登入帳號」即可三科共用！';
    if (low.includes('password should be at least')) return '密碼長度至少需要 6 個字元。';
    if (low.includes('rate limit') || low.includes('over_email_send_rate_limit')) return '請求過於頻繁，請稍候約 1 分鐘再試。';
    if (low.includes('network') || low.includes('fetch')) return '網路連線失敗，請確認網路狀態後重試。';
    return msg || '驗證過程發生錯誤，請稍後再試。';
  }

  async function fetchCloudProgressAll(user) {
    if (!sb || !user) return;
    syncStatus = 'syncing';
    renderAuthBar();

    try {
      const [{ data: freshUserRes }, { data: csRow }] = await Promise.all([
        sb.auth.getUser(),
        sb.from('user_progress')
          .select('display_name, disk_progress, flow_progress, net_progress, sec_progress, ecom_progress, algo_progress, updated_at')
          .eq('user_id', user.id)
          .maybeSingle()
      ]);

      const latestUser = (freshUserRes && freshUserRes.user) ? freshUserRes.user : user;
      currentUser = latestUser;
      const meta = latestUser.user_metadata || {};

      cloudSnapshots = {
        cs: csRow || null,
        cpp: (meta.cpp_progress && typeof meta.cpp_progress === 'object') ? meta.cpp_progress : null,
        calc: (meta.calc_progress && typeof meta.calc_progress === 'object') ? meta.calc_progress : null,
        linux: (meta.linux_progress && typeof meta.linux_progress === 'object') ? meta.linux_progress : null,
        iie: (meta.iie_progress && typeof meta.iie_progress === 'object') ? meta.iie_progress : null
      };

      currentDisplayName = String(
        (csRow && csRow.display_name) ||
        (cloudSnapshots.calc && cloudSnapshots.calc.display_name) ||
        (cloudSnapshots.cpp && cloudSnapshots.cpp.display_name) ||
        (cloudSnapshots.linux && cloudSnapshots.linux.display_name) ||
        (cloudSnapshots.iie && cloudSnapshots.iie.display_name) ||
        meta.display_name || ''
      ).trim().slice(0, 40);

      // 同步大廳考試日期與上次造訪科目（支援既有本機日期自動上傳至雲端）
      const lastUid = localStorage.getItem(LAST_UID_KEY) || '';
      const canMergeLocal = !lastUid || lastUid === latestUser.id;
      const cloudSettings = (meta.lobby_settings && typeof meta.lobby_settings === 'object') ? meta.lobby_settings : null;
      const cloudDates = cloudSettings ? sanitizeExamDates(cloudSettings.exam_dates) : {};
      const cloudTs = cloudSettings ? (Number(cloudSettings.updated_at) || 0) : 0;
      const localDates = loadExamDates();
      const localTs = getLocalDatesTs();

      let needPushLobby = false;
      if (!cloudSettings) {
        if (canMergeLocal && Object.keys(localDates).length > 0) {
          writeLocalExamDates(localDates, Date.now());
          needPushLobby = true;
        } else if (!canMergeLocal) {
          writeLocalExamDates({}, 0);
        }
      } else if (canMergeLocal && localTs > cloudTs) {
        needPushLobby = true;
      } else {
        // 若雲端還沒有某些科目的日期，但本機是同帳號且剛升級尚未記錄 ts（舊版設定），合併後上傳
        if (canMergeLocal && localTs === 0 && Object.keys(localDates).length > 0) {
          const mergedDates = Object.assign({}, localDates, cloudDates);
          const hasExtra = Object.keys(mergedDates).length > Object.keys(cloudDates).length;
          writeLocalExamDates(mergedDates, hasExtra ? Date.now() : cloudTs);
          if (hasExtra) needPushLobby = true;
        } else {
          writeLocalExamDates(cloudDates, cloudTs);
        }
      }

      if (cloudSettings && cloudSettings.last_subject && (!canMergeLocal || !localStorage.getItem(LAST_SUBJECT_KEY))) {
        try { localStorage.setItem(LAST_SUBJECT_KEY, cloudSettings.last_subject); } catch (_) {}
      }
      try { localStorage.setItem(LAST_UID_KEY, latestUser.id); } catch (_) {}

      lastLoadedAt = new Date();
      syncStatus = 'synced';

      if (needPushLobby) {
        await pushLobbySettingsNow();
      }
    } catch (err) {
      console.error('[Lobby] 讀取五科雲端進度失敗:', err);
      syncStatus = 'error';
    }

    renderAuthBar();
    renderAll();
    renderAccountPanel();
  }

  function renderAuthBar() {
    const bar = document.getElementById('auth-nav-area');
    if (!bar) return;

    if (!currentUser) {
      bar.innerHTML = `
        <span class="auth-status-chip guest">訪客模式</span>
        <button type="button" id="btn-open-auth" class="auth-action-btn">登入 / 註冊</button>
      `;
      const openBtn = document.getElementById('btn-open-auth');
      if (openBtn) openBtn.addEventListener('click', () => openAuthModal('login'));
      return;
    }

    const statusLabel = syncStatus === 'syncing' ? '讀取中...' : (syncStatus === 'error' ? '同步異常' : '已同步五科');
    const statusCls = syncStatus === 'syncing' ? 'syncing' : (syncStatus === 'error' ? 'error' : 'synced');

    bar.innerHTML = `
      <span class="auth-status-chip ${statusCls}">${statusLabel}</span>
      <button type="button" id="btn-open-account" class="auth-user-btn" title="檢視全科雲端存檔總覽">${escHtml(getUserLabel())}</button>
    `;
    const acctBtn = document.getElementById('btn-open-account');
    if (acctBtn) acctBtn.addEventListener('click', openAccountPanel);
  }

  function setAuthMessage(text, type, showResend) {
    const box = document.getElementById('auth-form-msg');
    const resendWrap = document.getElementById('auth-resend-wrap');
    if (!box) return;
    if (!text) {
      box.className = 'auth-msg hidden';
      box.textContent = '';
      if (resendWrap) resendWrap.classList.add('hidden');
      return;
    }
    box.className = `auth-msg ${type || 'info'}`;
    box.textContent = text;
    if (resendWrap) resendWrap.classList.toggle('hidden', !showResend);
  }

  function switchAuthTab(tab) {
    authTab = tab === 'signup' ? 'signup' : 'login';
    const tabLogin = document.getElementById('auth-tab-login');
    const tabSignup = document.getElementById('auth-tab-signup');
    const nameField = document.getElementById('auth-name-field');
    const passInput = document.getElementById('auth-pass-input');
    const submitBtn = document.getElementById('btn-auth-submit');

    if (tabLogin) tabLogin.classList.toggle('active', authTab === 'login');
    if (tabSignup) tabSignup.classList.toggle('active', authTab === 'signup');
    if (nameField) nameField.classList.toggle('hidden', authTab !== 'signup');
    if (passInput) passInput.autocomplete = authTab === 'signup' ? 'new-password' : 'current-password';
    if (submitBtn) submitBtn.textContent = authTab === 'signup' ? '建立全科共用帳號' : '登入並同步全科進度';
    setAuthMessage('');
  }

  function openAuthModal(tab) {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    switchAuthTab(tab || 'login');
    modal.classList.remove('hidden');
    requestAnimationFrame(() => document.getElementById('auth-email-input')?.focus());
  }

  function closeAuthModal() {
    document.getElementById('auth-modal')?.classList.add('hidden');
  }

  function openAccountPanel() {
    if (!currentUser) { openAuthModal('login'); return; }
    renderAccountPanel();
    document.getElementById('account-modal')?.classList.remove('hidden');
  }

  function closeAccountPanel() {
    document.getElementById('account-modal')?.classList.add('hidden');
  }

  function renderAccountPanel() {
    if (!currentUser) return;
    const emailEl = document.getElementById('acct-email');
    const timeEl = document.getElementById('acct-sync-time');
    const listEl = document.getElementById('acct-progress-summary');
    if (emailEl) emailEl.textContent = currentUser.email || '';
    if (timeEl) timeEl.textContent = formatSyncTime(lastLoadedAt);
    if (listEl) {
      listEl.innerHTML = SUBJECTS.map(subj => {
        const st = getSubjectStats(subj);
        return `
          <div class="acct-stat-row">
            <div class="acct-stat-title">${escHtml(subj.emblem)} ${escHtml(subj.name)}</div>
            <div class="acct-stat-vals">
              <span>通關 <strong>${st.totalCleared}</strong> 關</span>
              <span>★ <strong>${st.totalStars}</strong></span>
              <span>模擬 <strong>${st.mock.passed}/${st.mock.attempted}</strong></span>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!sb) { setAuthMessage('雲端 SDK 尚未載入，請確認網路連線。', 'error'); return; }

    const email = (document.getElementById('auth-email-input')?.value || '').trim();
    const password = document.getElementById('auth-pass-input')?.value || '';
    const displayName = (document.getElementById('auth-name-input')?.value || '').trim().slice(0, 40);
    const submitBtn = document.getElementById('btn-auth-submit');

    if (!email || !password) { setAuthMessage('請輸入電子信箱與密碼。', 'error'); return; }
    if (password.length < 6) { setAuthMessage('密碼長度至少需要 6 個字元。', 'error'); return; }

    submitBtn.disabled = true;
    setAuthMessage(authTab === 'signup' ? '正在建立帳號...' : '正在登入...', 'info');

    try {
      if (authTab === 'signup') {
        const { data, error } = await sb.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: window.location.origin + window.location.pathname,
            data: displayName ? { display_name: displayName } : {}
          }
        });
        if (error) throw error;
        document.getElementById('auth-pass-input').value = '';
        if (data && data.session && data.user) {
          currentUser = data.user;
          currentDisplayName = displayName;
          closeAuthModal();
          await fetchCloudProgressAll(data.user);
        } else {
          pendingResendEmail = email;
          setAuthMessage('註冊成功！請至信箱點擊驗證連結，驗證完成即可登入。', 'success', true);
        }
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          const isUnconfirmed = String(error.message || '').toLowerCase().includes('email not confirmed');
          if (isUnconfirmed) pendingResendEmail = email;
          setAuthMessage(translateAuthError(error), 'error', isUnconfirmed);
          return;
        }
        document.getElementById('auth-pass-input').value = '';
        if (data && data.user) {
          currentUser = data.user;
          closeAuthModal();
          await fetchCloudProgressAll(data.user);
        }
      }
    } catch (err) {
      setAuthMessage(translateAuthError(err), 'error', false);
    } finally {
      submitBtn.disabled = false;
    }
  }

  async function handleSignOut() {
    if (!sb) return;
    const btn = document.getElementById('btn-acct-signout');
    if (btn) btn.disabled = true;
    if (lobbySyncTimer) {
      clearTimeout(lobbySyncTimer);
      lobbySyncTimer = null;
      await pushLobbySettingsNow();
    }
    try { await sb.auth.signOut(); } catch (_) {}
    currentUser = null;
    currentDisplayName = '';
    lastLoadedAt = null;
    cloudSnapshots = { cs: null, cpp: null, calc: null, linux: null, iie: null };
    syncStatus = 'guest';
    try {
      localStorage.removeItem(EXAM_DATES_KEY);
      localStorage.removeItem(EXAM_DATES_TS_KEY);
      localStorage.removeItem(LAST_SUBJECT_KEY);
      localStorage.removeItem(LAST_UID_KEY);
    } catch (_) {}
    closeAccountPanel();
    renderAuthBar();
    renderAll();
    if (btn) btn.disabled = false;
  }

  async function init() {
    document.getElementById('btn-env-online')?.addEventListener('click', () => { launchEnv = 'online'; renderAll(); });
    document.getElementById('btn-env-local')?.addEventListener('click', () => { launchEnv = 'local'; renderAll(); });

    document.getElementById('auth-tab-login')?.addEventListener('click', () => switchAuthTab('login'));
    document.getElementById('auth-tab-signup')?.addEventListener('click', () => switchAuthTab('signup'));
    document.getElementById('btn-auth-close')?.addEventListener('click', closeAuthModal);
    document.getElementById('auth-modal')?.addEventListener('click', e => { if (e.target.id === 'auth-modal') closeAuthModal(); });
    document.getElementById('auth-form')?.addEventListener('submit', handleAuthSubmit);
    document.getElementById('btn-auth-resend')?.addEventListener('click', async () => {
      if (!sb || !pendingResendEmail) return;
      try {
        const { error } = await sb.auth.resend({ type: 'signup', email: pendingResendEmail });
        if (error) throw error;
        setAuthMessage(`已重寄驗證信至 ${pendingResendEmail}。`, 'success', true);
      } catch (err) {
        setAuthMessage(translateAuthError(err), 'error', true);
      }
    });

    document.getElementById('btn-acct-close')?.addEventListener('click', closeAccountPanel);
    document.getElementById('account-modal')?.addEventListener('click', e => { if (e.target.id === 'account-modal') closeAccountPanel(); });
    document.getElementById('btn-acct-refresh')?.addEventListener('click', async () => {
      if (!currentUser) return;
      const btn = document.getElementById('btn-acct-refresh');
      const msg = document.getElementById('acct-panel-msg');
      if (btn) btn.disabled = true;
      await fetchCloudProgressAll(currentUser);
      if (msg) {
        msg.className = 'auth-msg success';
        msg.textContent = '已重新載入五科最新雲端進度與考試日期！';
      }
      if (btn) btn.disabled = false;
    });
    document.getElementById('btn-acct-signout')?.addEventListener('click', handleSignOut);

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeAuthModal(); closeAccountPanel(); }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && lobbySyncTimer && currentUser && sb) {
        pushLobbySettingsNow();
      }
    });
    window.addEventListener('pagehide', () => {
      if (lobbySyncTimer && currentUser && sb) {
        pushLobbySettingsNow();
      }
    });

    renderAuthBar();
    renderAll();

    if (window.supabase && typeof window.supabase.createClient === 'function') {
      sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      try {
        const { data: { session } } = await sb.auth.getSession();
        if (session && session.user) {
          currentUser = session.user;
          await fetchCloudProgressAll(session.user);
        }
      } catch (err) {
        console.warn('[Lobby] 讀取登入階段失敗:', err);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
