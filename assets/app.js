(function () {
  const group = document.body && document.body.dataset ? document.body.dataset.group : 'solo';
  const feedbackEl = document.getElementById('actionFeedback');
  const copyBtn = document.getElementById('copyInviteBtn');
  const icsBtn = document.getElementById('downloadIcsBtn');

  const CONFIGS = {
    solo: {
      inviteCopy: [
        '邀请你以个人身份参加「钱汤」单人组（石头汤第一次活动）。',
        '我们用一天时间围绕使用财富、创造财富、管理财富（含风险应对）三个方向，从真实经历出发交流与共同整理。',
        '时间：2027 年 1 月 16 日（周六）09:00—16:00',
        '地点：线下举办（具体地点待定）',
        '说明：拟定全天六段日程，具体安排与费用待确认。不以专业程度为门槛，也不要求披露具体资产数字，只聊愿意分享的部分。',
        '想参加或有疑问，直接联系把这份邀请发给你的朋友即可。'
      ].join('\n'),
      ics: {
        prodId: '-//StoneSoup//QianTang Solo//CN',
        uid: 'qiantang-solo-20270116@stonesoup.qiantang',
        summary: '石头汤 · 钱汤（单人组）',
        description: '石头汤「钱汤」单人组经验共享与共创活动。围绕使用财富、创造财富、管理财富（含风险应对）三个方向交流与共同整理。拟定全天六段日程，具体安排、地点与费用待确认，请联系邀请人同步。',
        location: '线下举办（具体地点待定）',
        filename: 'qiantang-solo-20270116.ics'
      }
    },
    cp: {
      inviteCopy: [
        '邀请你和伴侣一起参加「钱汤」CP 组（石头汤第一次活动）。',
        '我们用一天时间围绕使用财富、创造财富、管理财富（含风险应对）三个方向，从真实经历出发交流与共同整理。',
        '时间：2027 年 1 月 16 日（周六）09:00—16:00',
        '地点：线下举办（具体地点待定）',
        '费用：场地、午餐与茶歇费用 AA，具体金额待定。',
        '说明：拟定全天六段日程，具体安排待最终确认。伴侣双方都是独立参与者，不以专业程度为门槛，也不要求披露具体资产数字，只聊愿意分享的部分。',
        '想参加或有疑问，直接联系把这份邀请发给你们的朋友即可。'
      ].join('\n'),
      ics: {
        prodId: '-//StoneSoup//QianTang CP//CN',
        uid: 'qiantang-cp-20270116@stonesoup.qiantang',
        summary: '石头汤 · 钱汤（CP 组）',
        description: '石头汤「钱汤」CP 组经验共享与共创活动。邀请你和伴侣一起围绕使用财富、创造财富、管理财富（含风险应对）三个方向交流与共同整理。场地、午餐与茶歇费用 AA（具体金额待定），拟定全天六段日程，具体安排与地点待确认，请联系邀请人同步。',
        location: '线下举办（具体地点待定）',
        filename: 'qiantang-cp-20270116.ics'
      }
    }
  };

  const current = CONFIGS[group] || CONFIGS.solo;

  function showFeedback(msg, durationMs) {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    window.clearTimeout(feedbackEl._timer);
    feedbackEl._timer = window.setTimeout(function () {
      feedbackEl.textContent = '';
    }, durationMs || 3200);
  }

  function buildGoogleCalendarUrl() {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: current.ics.summary,
      dates: '20270116T010000Z/20270116T080000Z',
      details: current.ics.description,
      location: current.ics.location
    });
    return 'https://calendar.google.com/calendar/render?' + params.toString();
  }

  function showCalendarFeedback() {
    if (!feedbackEl) return;
    const ua = navigator.userAgent || '';
    const isAndroid = /Android/i.test(ua);
    window.clearTimeout(feedbackEl._timer);

    if (isAndroid) {
      feedbackEl.textContent = '';
      feedbackEl.appendChild(document.createTextNode('已准备日历邀请；如未自动打开，可改用 '));
      const gLink = document.createElement('a');
      gLink.href = buildGoogleCalendarUrl();
      gLink.target = '_blank';
      gLink.rel = 'noopener noreferrer';
      gLink.textContent = 'Google 日历';
      feedbackEl.appendChild(gLink);
      feedbackEl._timer = window.setTimeout(function () {
        feedbackEl.textContent = '';
      }, 8000);
      return;
    }

    showFeedback('正在打开日历邀请；若在应用内未弹出，请用 Safari 打开。', 6000);
  }

  async function copyInvite() {
    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(current.inviteCopy);
        copied = true;
      } catch (e) {
        copied = false;
      }
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = current.inviteCopy;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) {
        copied = false;
      }
    }
    showFeedback(copied ? '已复制邀请文案' : '复制未成功，请稍后重试');
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', copyInvite);
  }
  if (icsBtn) {
    icsBtn.addEventListener('click', showCalendarFeedback);
  }

  function resetScrollTopInstant() {
    if (window.location.hash) return;
    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    htmlEl.scrollTop = 0;
    if (document.body) {
      document.body.scrollTop = 0;
    }
    htmlEl.style.scrollBehavior = prevBehavior;
  }

  if (!window.location.hash) {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    resetScrollTopInstant();
  }

  window.addEventListener('pageshow', function (event) {
    if (event.persisted && !window.location.hash) {
      resetScrollTopInstant();
    }
  });

  // Envelope opening gate (reused from original CP invitation)
  const gate = document.getElementById('envelopeGate');
  const envelope = document.getElementById('envelope');
  const openButton = document.getElementById('openInvitation');
  const mainEl = document.getElementById('main');

  if (gate && envelope && openButton) {
    const GATE_SESSION_KEY = 'qiantang_gate_opened';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let closeTimer;

    function isGateOpenedInSession() {
      try {
        return window.sessionStorage.getItem(GATE_SESSION_KEY) === '1';
      } catch (e) {
        return false;
      }
    }

    function markGateOpenedInSession() {
      try {
        window.sessionStorage.setItem(GATE_SESSION_KEY, '1');
      } catch (e) {
        // ignore storage errors
      }
    }

    function getGateControls() {
      return openButton.disabled ? [] : [openButton];
    }

    function showGate() {
      gate.hidden = false;
      document.body.classList.add('gate-open');
      resetScrollTopInstant();
      openButton.focus({ preventScroll: true });
    }

    function closeGate(opts) {
      const animate = Boolean(opts && opts.animate);
      window.clearTimeout(closeTimer);
      markGateOpenedInSession();

      if (animate && !reducedMotion.matches) {
        gate.classList.add('is-opening');
        envelope.classList.add('is-opening');
        openButton.disabled = true;
        closeTimer = window.setTimeout(function () {
          closeGate({ animate: false });
        }, 2600);
        return;
      }

      gate.hidden = true;
      gate.classList.remove('is-opening');
      envelope.classList.remove('is-opening');
      openButton.disabled = false;
      document.body.classList.remove('gate-open');
      resetScrollTopInstant();
      if (mainEl) {
        try {
          mainEl.focus({ preventScroll: true });
        } catch (e) {
          mainEl.focus();
        }
      }
      if (!window.location.hash && window.requestAnimationFrame) {
        window.requestAnimationFrame(resetScrollTopInstant);
      }
    }

    openButton.addEventListener('click', function () {
      closeGate({ animate: true });
    });

    gate.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeGate({ animate: false });
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = getGateControls();
      if (!controls.length) {
        event.preventDefault();
        return;
      }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    if (!isGateOpenedInSession()) {
      showGate();
    }
  }

  // On Kimi hosting (ok.kimi.link), remove only the Kimi brand logo/promo link
  // while keeping the AI content notice & report entry accessible.
  (function stripKimiBrandPromo() {
    const host = (window.location.hostname || '').toLowerCase();
    if (host !== 'ok.kimi.link' && !host.endsWith('.ok.kimi.link')) return;

    function pruneContainer(container) {
      if (!container || container.nodeType !== 1) return false;
      const promoLinks = container.querySelectorAll('.kimi-brand-link');
      let changed = false;
      promoLinks.forEach(function (link) {
        if (link.parentNode) {
          link.parentNode.removeChild(link);
          changed = true;
        }
      });

      // Keep the AI content notice / report button accessible after removing the promo link
      // (Kimi SDK hides .kimi-brand-info-wrapper by default until .kimi-brand-container:hover).
      const infoWrapper = container.querySelector('.kimi-brand-info-wrapper');
      if (infoWrapper && infoWrapper.style.display !== 'block') {
        infoWrapper.style.display = 'block';
      }

      return changed || Boolean(infoWrapper);
    }

    function scanOnce() {
      const containers = document.querySelectorAll('.kimi-brand-container');
      let found = false;
      containers.forEach(function (container) {
        if (pruneContainer(container)) {
          found = true;
        }
      });
      return found;
    }

    if (scanOnce()) return;

    if (typeof MutationObserver === 'undefined' || !document.body) return;

    let stopped = false;
    const observer = new MutationObserver(function (mutations) {
      if (stopped) return;
      for (let i = 0; i < mutations.length; i++) {
        const added = mutations[i].addedNodes;
        for (let j = 0; j < added.length; j++) {
          const node = added[j];
          if (node.nodeType !== 1) continue;
          if (
            (node.classList && node.classList.contains('kimi-brand-container')) ||
            (node.querySelector && node.querySelector('.kimi-brand-container'))
          ) {
            if (scanOnce()) {
              stopped = true;
              observer.disconnect();
              return;
            }
          }
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: false });

    // Safety cap: stop observing after 15s if Kimi SDK never injects the container.
    window.setTimeout(function () {
      if (!stopped) {
        stopped = true;
        observer.disconnect();
      }
    }, 15000);
  })();
})();
