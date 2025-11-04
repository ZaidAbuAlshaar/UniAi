/**
 * UniFlow Dashboard App
 * Author: Gemini
 * Version: 1.0.0
 *
 * هذا الملف يحتوي على الراوتر، ووحدات التهيئة (init) لكل صفحة،
 * والأدوات المساعدة (Utilities) لإدارة الحالة (LocalStorage) والثيم.
 */

// (function() {
  "use strict";

  // --- 1. الأدوات المساعدة (Utilities) ---

  /**
   * (DB)
   * أداة مساعدة بسيطة للتعامل مع LocalStorage
   */
  const DB = {
    /**
     * @param {string} key
     * @param {any} value
     */
    set: (key, value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.error("Error saving to DB:", e);
      }
    },
    /**
     * @param {string} key
     * @param {any} [defaultValue=null]
     * @returns {any}
     */
    get: (key, defaultValue = null) => {
      try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : defaultValue;
      } catch (e) {
        console.error("Error reading from DB:", e);
        return defaultValue;
      }
    }
  };

  /**
   * (Utils)
   * أدوات مساعدة متنوعة
   */
  const Utils = {
    /**
     * @param {File} file
     * @returns {Promise<string>}
     */
    fileToDataURL: (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    },

    /**
     * @param {'light' | 'dark'} theme
     */
    applyTheme: (theme) => {
      document.documentElement.dataset.theme = theme;
      DB.set('app_theme', theme);
    },

    /**
     * @param {'en' | 'ar'} lang
     */
    applyLang: (lang) => {
      const dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
      document.documentElement.dir = dir;
      DB.set('app_lang', lang);
    },

    /**
     * @param {string} avatarSrc (Base64 Data URL)
     */
    applyAvatar: (avatarSrc) => {
      const avatarElements = document.querySelectorAll('[data-avatar]');
      avatarElements.forEach(img => {
        img.src = avatarSrc;
      });
      DB.set('app_avatar', avatarSrc);
    },

    /**
     * @param {{page: string, intent: string, payload: any}} params
     * @returns {Promise<string>}
     */
    askAI: async ({ page, intent, payload }) => {
      console.log("AI Request:", { page, intent, payload });
      
      // // TODO: اربط هذا بنموذج الذكاء الاصطناعي (AI Model)
      // const response = await fetch('/api/ai', {
      //   method: 'POST',
      //   body: JSON.stringify({ page, intent, payload })
      // });
      // const data = await response.json();
      // return data.reply;

      // رد ديمو مؤقت
      await new Promise(res => setTimeout(res, 500)); // محاكاة تأخير الشبكة
      return `This is a demo response for intent "${intent}" on page "${page}". You sent: ${JSON.stringify(payload)}`;
    }
  };


  // --- 2. تهيئة الصفحات (Page Initializers) ---
  
  /**
   * [Init: Dashboard]
   * نقل كود app.js الأصلي إلى هنا ليعمل بعد حقن القالب.
   */
  const initDashboard = () => {
    console.log("Dashboard Initialized");

    // أ) ربط التاريخ (من app.js الأصلي)
    const initDate = () => {
      const el = document.getElementById('today');
      if (!el) return;
      
      const d = new Date();
      // ملاحظة: تم تعديل الكود الأصلي ليكون أكثر اعتمادية
      const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const nth = (n) => (n > 3 && n < 21) ? "th" : ["th", "st", "nd", "rd"][Math.min(n % 10, 4)];
      
      el.textContent = `${d.getDate()}${nth(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}, ${days[d.getDay()]}`;
    };
    initDate();
    
    // ب) ربط جدول الـ To-Do (من app.js الأصلي)
    const selectAll = document.getElementById('selectAll');
    const itemsCount = document.getElementById('itemsCount');
    const deleteBtn = document.getElementById('deleteBtn');
    const totalLogged = document.getElementById('totalLogged');
    const tableContainer = document.querySelector('.table'); // حاوية الجدول
    
    const rowChecks = () => Array.from(document.querySelectorAll('.row-check'));
    
    function updateCounts() {
      if (!itemsCount) return;
      const rows = document.querySelectorAll('.trow');
      itemsCount.textContent = rows.length.toString();
    }

    function recalcTotal() {
      if (!totalLogged) return;
      const times = Array.from(document.querySelectorAll('.trow .td.strong')).map(td => td.textContent.trim());
      const total = times.reduce((acc, t) => {
        const parts = t.split(':').map(Number);
        if (parts.length === 3) {
          const [h, m, s] = parts;
          return acc + (h * 3600 + m * 60 + s);
        }
        return acc;
      }, 0);
      
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      const s = total % 60;
      const fmt = (n) => String(n).padStart(2, '0');
      totalLogged.textContent = `${fmt(h)}:${fmt(m)}:${fmt(s)}`;
    }

    // الربط الأولي
    updateCounts();
    recalcTotal();

    // ربط الأحداث
    if (selectAll) {
      selectAll.addEventListener('change', () => {
        rowChecks().forEach(c => c.checked = selectAll.checked);
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => {
        rowChecks().forEach(chk => {
          if (chk.checked) {
            const row = chk.closest('.trow');
            row && row.remove();
          }
        });
        if (selectAll) selectAll.checked = false;
        updateCounts();
        recalcTotal();
      });
    }

    // استخدام تفويض الأحداث (Event Delegation) لربط الصفوف
    if (tableContainer) {
      tableContainer.addEventListener('change', (e) => {
        if (e.target.classList.contains('row-check')) {
          if (selectAll) {
            const all = rowChecks();
            selectAll.checked = all.length > 0 && all.every(c => c.checked);
          }
        }
      });
    }
  };

  /**
   * [Init: Time]
   * تهيئة المؤقت (Timer)
   */
  const initTime = () => {
    console.log("Time Initialized");
    const display = document.getElementById('timerDisplay');
    const startPauseBtn = document.getElementById('timerStartPause');
    const resetBtn = document.getElementById('timerReset');
    
    const DEFAULT_TIME = 25 * 60; // 25 minutes
    let timerInterval = null;
    let timeLeft = DB.get('timer_timeLeft', DEFAULT_TIME);
    let isRunning = DB.get('timer_isRunning', false);

    function updateDisplay() {
      const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
      const seconds = String(timeLeft % 60).padStart(2, '0');
      display.textContent = `${minutes}:${seconds}`;
      startPauseBtn.textContent = isRunning ? 'Pause' : 'Start';
    }

    function saveState() {
      DB.set('timer_timeLeft', timeLeft);
      DB.set('timer_isRunning', isRunning);
    }

    function tick() {
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        isRunning = false;
        timeLeft = DEFAULT_TIME;
        // TODO: إضافة تنبيه صوتي أو بصري
      } else {
        timeLeft--;
      }
      updateDisplay();
      saveState();
    }

    function start() {
      if (isRunning) return;
      isRunning = true;
      timerInterval = setInterval(tick, 1000);
      updateDisplay();
      saveState();
    }

    function pause() {
      if (!isRunning) return;
      isRunning = false;
      clearInterval(timerInterval);
      updateDisplay();
      saveState();
    }

    startPauseBtn.addEventListener('click', () => {
      if (isRunning) {
        pause();
      } else {
        start();
      }
    });

    resetBtn.addEventListener('click', () => {
      pause();
      timeLeft = DEFAULT_TIME;
      updateDisplay();
      saveState();
    });

    // استعادة الحالة عند التحميل
    updateDisplay();
    if (isRunning) {
      start(); // استئناف العداد إذا كان يعمل عند مغادرة الصفحة
    }
  };

  /**
   * [Init: Work]
   * تهيئة قوائم المشاريع والمهام
   */
  const initWork = () => {
    console.log("Work Initialized");
    
    // 1. Projects
    const projectInput = document.getElementById('newProjectName');
    const addProjectBtn = document.getElementById('addProjectBtn');
    const projectList = document.getElementById('projectList');
    let projects = DB.get('work_projects', []);

    function renderProjects() {
      projectList.innerHTML = '';
      projects.forEach((project, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
          <span>${project.name}</span>
          <div class="actions">
            <button class="btn btn-danger" data-index="${index}">X</button>
          </div>
        `;
        projectList.appendChild(li);
      });
    }

    addProjectBtn.addEventListener('click', () => {
      const name = projectInput.value.trim();
      if (name) {
        projects.push({ name });
        DB.set('work_projects', projects);
        renderProjects();
        projectInput.value = '';
      }
    });

    projectList.addEventListener('click', (e) => {
      if (e.target.tagName === 'BUTTON' && e.target.dataset.index) {
        projects.splice(e.target.dataset.index, 1);
        DB.set('work_projects', projects);
        renderProjects();
      }
    });

    // 2. To-Do
    const todoTitleInput = document.getElementById('newTodoTitle');
    const todoDateInput = document.getElementById('newTodoDate');
    const addTodoBtn = document.getElementById('addTodoBtn');
    const todoList = document.getElementById('todoList');
    let todos = DB.get('work_todos', []);

    function renderTodos() {
      todoList.innerHTML = '';
      todos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = todo.completed ? 'completed' : '';
        li.innerHTML = `
          <span>
            <strong data-index="${index}" data-action="toggle" style="cursor:pointer;">${todo.title}</strong>
            <small class="muted"> (Due: ${todo.date || 'N/A'})</small>
          </span>
          <div class="actions">
            <button class="btn btn-danger" data-index="${index}" data-action="delete">X</button>
          </div>
        `;
        todoList.appendChild(li);
      });
    }
    
    addTodoBtn.addEventListener('click', () => {
      const title = todoTitleInput.value.trim();
      const date = todoDateInput.value;
      if (title) {
        todos.push({ title, date, completed: false });
        DB.set('work_todos', todos);
        renderTodos();
        todoTitleInput.value = '';
        todoDateInput.value = '';
      }
    });

    todoList.addEventListener('click', (e) => {
      const target = e.target;
      const index = target.dataset.index;
      if (index === undefined) return;

      const action = target.dataset.action;
      
      if (action === 'delete') {
        todos.splice(index, 1);
      } else if (action === 'toggle') {
        todos[index].completed = !todos[index].completed;
      }
      
      DB.set('work_todos', todos);
      renderTodos();
    });

    // Render on init
    renderProjects();
    renderTodos();
  };

  /**
   * [Init: Learning]
   * تهيئة التابات (Tabs) وصفحات التعلم
   */
  const initLearning = () => {
    console.log("Learning Initialized");

    // 1. Tabbed Interface
    const tabLinks = document.querySelectorAll('.tab-link');
    const tabContents = document.querySelectorAll('.tab-content');

    tabLinks.forEach(link => {
      link.addEventListener('click', () => {
        const tabId = link.dataset.tab;

        tabLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        tabContents.forEach(content => {
          content.classList.remove('active');
          if (content.id === `tab-${tabId}`) {
            content.classList.add('active');
          }
        });
      });
    });

    // 2. Study Notes
    const notesArea = document.getElementById('studyNotes');
    const saveNotesBtn = document.getElementById('saveNotesBtn');
    notesArea.value = DB.get('learning_notes', '');
    saveNotesBtn.addEventListener('click', () => {
      DB.set('learning_notes', notesArea.value);
      alert('Notes saved!'); // استخدام alert مؤقتًا لعدم وجود مودال
    });

    // 3. AI Tutor
    const chatWindow = document.getElementById('aiChatWindow');
    const chatInput = document.getElementById('aiChatInput');
    const chatSendBtn = document.getElementById('aiChatSendBtn');
    let chatHistory = DB.get('learning_aiChat', [
      { sender: 'ai', text: 'Hello! How can I help you study today?' }
    ]);

    function renderChat() {
      chatWindow.innerHTML = '';
      chatHistory.forEach(msg => {
        const msgEl = document.createElement('div');
        msgEl.className = `chat-message ${msg.sender}`;
        msgEl.textContent = msg.text;
        chatWindow.appendChild(msgEl);
      });
      chatWindow.scrollTop = chatWindow.scrollHeight; // التمرير للأسفل
    }

    async function sendChatMessage() {
      const text = chatInput.value.trim();
      if (!text) return;
      
      // إضافة رسالة المستخدم
      chatHistory.push({ sender: 'user', text });
      renderChat();
      chatInput.value = '';
      chatInput.disabled = true;

      // استدعاء الـ AI
      const aiReply = await Utils.askAI({ 
        page: 'learning', 
        intent: 'tutor_query', 
        payload: { query: text, history: chatHistory.slice(-5) } 
      });

      // إضافة رد الـ AI
      chatHistory.push({ sender: 'ai', text: aiReply });
      DB.set('learning_aiChat', chatHistory);
      renderChat();
      chatInput.disabled = false;
      chatInput.focus();
    }
    
    chatSendBtn.addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendChatMessage();
    });

    // 4. Assessment (Quiz)
    const submitQuizBtn = document.getElementById('submitQuizBtn');
    const quizScoreEl = document.getElementById('quizScore');
    submitQuizBtn.addEventListener('click', () => {
      let score = 0;
      const q1 = document.querySelector('input[name="q1"]:checked');
      const q2 = document.querySelector('input[name="q2"]:checked');
      if (q1 && q1.value === 'a') score++;
      if (q2 && q2.value === 'b') score++;
      quizScoreEl.textContent = `Your score: ${score} / 2`;
    });

    // Render chat on init
    renderChat();
  };

  /**
   * [Init: Data]
   * تهيئة الرسوم البيانية والتنبيهات
   */
  const initData = () => {
    console.log("Data Initialized");

    // 1. Simple Canvas Chart (No Libraries)
    const canvas = document.getElementById('dataChart');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      const data = [10, 40, 30, 80, 50, 90, 70]; // بيانات ديمو
      const w = canvas.width;
      const h = canvas.height;
      const padding = 20;

      ctx.beginPath();
      ctx.moveTo(padding, h - padding - (data[0] / 100) * (h - padding*2));
      
      data.forEach((point, i) => {
        const x = (i / (data.length - 1)) * (w - padding*2) + padding;
        const y = h - padding - (point / 100) * (h - padding*2);
        ctx.lineTo(x, y);
      });

      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--navy').trim() || '#0E368F';
      ctx.lineWidth = 3;
      ctx.stroke();

      // رسم خط أفقي
      ctx.beginPath();
      ctx.moveTo(padding, h - padding);
      ctx.lineTo(w - padding, h - padding);
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#e6e8ee';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 2. Risk Alerts
    const alertsList = document.getElementById('riskAlertsList');
    const clearAlertsBtn = document.getElementById('clearAlertsBtn');
    let alerts = DB.get('data_alerts', [
      { text: 'Low score on "CSS Basics" quiz' },
      { text: 'Study time below 10h/week average' }
    ]);

    function renderAlerts() {
      alertsList.innerHTML = '';
      if (alerts.length === 0) {
        alertsList.innerHTML = '<li class="muted">No alerts.</li>';
        return;
      }
      alerts.forEach((alert) => {
        const li = document.createElement('li');
        li.textContent = alert.text;
        alertsList.appendChild(li);
      });
    }

    clearAlertsBtn.addEventListener('click', () => {
      alerts = [];
      DB.set('data_alerts', alerts);
      renderAlerts();
    });

    renderAlerts();
  };

  /**
   * [Init: Files]
   * تهيئة عارض بيانات الملفات
   */
  const initFiles = () => {
    console.log("Files Initialized");
    const uploader = document.getElementById('fileUploader');
    const fileList = document.getElementById('fileList');

    uploader.addEventListener('change', (e) => {
      fileList.innerHTML = '';
      if (e.target.files.length === 0) {
        fileList.innerHTML = '<li class="file-list-item muted">No files selected.</li>';
        return;
      }

      for (const file of e.target.files) {
        const li = document.createElement('li');
        li.className = 'file-list-item';
        li.innerHTML = `
          <span>${file.name}</span>
          <span>${file.type || 'N/A'}</span>
          <span>${file.size}</span>
        `;
        fileList.appendChild(li);
      }
    });
  };

  /**
   * [Init: Voice]
   * تهيئة مسجل الصوت
   */
  const initVoice = () => {
    console.log("Voice Initialized");
    const recordBtn = document.getElementById('recordBtn');
    const stopBtn = document.getElementById('stopBtn');
    const playbackContainer = document.getElementById('audioPlaybackContainer');
    
    let mediaRecorder;
    let audioChunks = [];

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      recordBtn.addEventListener('click', async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRecorder = new MediaRecorder(stream);

          mediaRecorder.ondataavailable = (e) => {
            audioChunks.push(e.data);
          };

          mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
            const audioUrl = URL.createObjectURL(audioBlob);
            const audio = new Audio(audioUrl);
            audio.controls = true;
            playbackContainer.innerHTML = '';
            playbackContainer.appendChild(audio);
            
            // إعادة تعيين
            audioChunks = [];
            stream.getTracks().forEach(track => track.stop()); // إيقاف المايكروفون
          };

          // بدء التسجيل
          mediaRecorder.start();
          recordBtn.disabled = true;
          recordBtn.textContent = "Recording...";
          stopBtn.disabled = false;

        } catch (err) {
          console.error("Error accessing microphone:", err);
          playbackContainer.innerHTML = `<p class="muted">Error: Could not access microphone. ${err.message}</p>`;
        }
      });

      stopBtn.addEventListener('click', () => {
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
          recordBtn.disabled = false;
          recordBtn.textContent = "Record";
          stopBtn.disabled = true;
        }
      });

    } else {
      recordBtn.disabled = true;
      recordBtn.textContent = "Not Supported";
      playbackContainer.innerHTML = '<p class="muted">Audio recording is not supported in this browser.</p>';
    }
  };

  /**
   * [Init: Support]
   * (لا يتطلب تهيئة حاليًا)
   */
  const initSupport = () => {
    console.log("Support Initialized");
  };

  /**
   * [Init: Settings]
   * تهيئة إعدادات الثيم، اللغة، والصورة
   */
  const initSettings = () => {
    console.log("Settings Initialized");
    
    // 1. Theme
    document.getElementById('themeLightBtn').addEventListener('click', () => Utils.applyTheme('light'));
    document.getElementById('themeDarkBtn').addEventListener('click', () => Utils.applyTheme('dark'));

    // 2. Language
    document.getElementById('langEnBtn').addEventListener('click', () => Utils.applyLang('en'));
    document.getElementById('langArBtn').addEventListener('click', () => Utils.applyLang('ar'));

    // 3. Profile Photo
    document.getElementById('profilePhotoInput').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        try {
          const dataUrl = await Utils.fileToDataURL(file);
          Utils.applyAvatar(dataUrl); // تطبيق وحفظ
        } catch (err) {
          console.error("Error reading file:", err);
        }
      }
    });
  };


  // --- 3. الراوتر (Router) ---

  const routes = {
    '#dashboard': { tpl: 'tpl-dashboard', init: initDashboard },
    '#time':      { tpl: 'tpl-time',      init: initTime },
    '#work':      { tpl: 'tpl-work',      init: initWork },
    '#learning':  { tpl: 'tpl-learning',  init: initLearning },
    '#data':      { tpl: 'tpl-data',      init: initData },
    '#files':     { tpl: 'tpl-files',     init: initFiles },
    '#voice':     { tpl: 'tpl-voice',     init: initVoice },
    '#support':   { tpl: 'tpl-support',   init: initSupport },
    '#settings':  { tpl: 'tpl-settings',  init: initSettings }
  };

  // حاوية التطبيق
  const appContainer = document.getElementById('app');

  /**
   * الدالة الأساسية للراوتر
   */
  const router = () => {
    // 1. تحديد المسار
    let hash = window.location.hash;
    if (!routes[hash]) {
      hash = '#dashboard';
    }
    
    const route = routes[hash];

    // 2. تحديث الـ Sidebar Active State
    document.querySelectorAll('.menu-item').forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href') === hash) {
        item.classList.add('active');
      }
    });

    // 3. حقن القالب (Template)
    const template = document.getElementById(route.tpl);
    if (template) {
      // استخدام cloneNode(true) لنسخ المحتوى
      appContainer.innerHTML = ''; // تفريغ الحاوية
      appContainer.appendChild(template.content.cloneNode(true));
    } else {
      appContainer.innerHTML = `<section class="card"><p class="muted">Error: Template not found (${route.tpl})</p></section>`;
      console.error(`Template ${route.tpl} not found.`);
    }

    // 4. استدعاء دالة التهيئة (Init)
    if (typeof route.init === 'function') {
      try {
        route.init();
      } catch(e) {
        console.error(`Error initializing page ${hash}:`, e);
      }
    }
  };


  // --- 4. بدء تشغيل التطبيق (App Load) ---

  /**
   * دالة التشغيل عند تحميل الصفحة لأول مرة
   */
  function onAppLoad() {
    // 1. تطبيق الإعدادات المحفوظة
    const savedTheme = DB.get('app_theme', 'light');
    Utils.applyTheme(savedTheme);
    
    const savedLang = DB.get('app_lang', 'en');
    Utils.applyLang(savedLang);
    
    const savedAvatar = DB.get('app_avatar');
    if (savedAvatar) {
      Utils.applyAvatar(savedAvatar);
    }
    
    // 2. ربط الراوتر بالأحداث
    window.addEventListener('hashchange', router);
    
    // 3. تشغيل الراوتر لأول مرة
    router();
  }
  
  // الانتظار حتى يتم تحميل DOM
  document.addEventListener('DOMContentLoaded', onAppLoad);

// })();
