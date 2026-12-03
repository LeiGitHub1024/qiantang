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

  function showFeedback(msg) {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    window.clearTimeout(feedbackEl._timer);
    feedbackEl._timer = window.setTimeout(function () {
      feedbackEl.textContent = '';
    }, 3200);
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

  function downloadIcs() {
    // 2027-01-16 09:00—16:00 Asia/Shanghai (UTC+8) => 20270116T010000Z—20270116T080000Z
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:' + current.ics.prodId,
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + current.ics.uid,
      'DTSTAMP:20261203T074500Z',
      'DTSTART:20270116T010000Z',
      'DTEND:20270116T080000Z',
      'SUMMARY:' + current.ics.summary,
      'DESCRIPTION:' + current.ics.description,
      'LOCATION:' + current.ics.location,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = current.ics.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showFeedback('已生成日历日程，请在系统中打开添加');
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', copyInvite);
  }
  if (icsBtn) {
    icsBtn.addEventListener('click', downloadIcs);
  }

  // Envelope opening gate (reused from original CP invitation)
  const gate = document.getElementById('envelopeGate');
  const envelope = document.getElementById('envelope');
  const openButton = document.getElementById('openInvitation');
  const skipButton = document.getElementById('gateSkip');
  const mainEl = document.getElementById('main');

  if (gate && envelope && openButton && skipButton) {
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
      return [skipButton, openButton].filter(function (control) {
        return !control.disabled;
      });
    }

    function showGate() {
      gate.hidden = false;
      document.body.classList.add('gate-open');
      window.scrollTo(0, 0);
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
        skipButton.disabled = true;
        closeTimer = window.setTimeout(function () {
          closeGate({ animate: false });
        }, 2600);
        return;
      }

      gate.hidden = true;
      gate.classList.remove('is-opening');
      envelope.classList.remove('is-opening');
      openButton.disabled = false;
      skipButton.disabled = false;
      document.body.classList.remove('gate-open');
      if (mainEl) {
        mainEl.focus({ preventScroll: true });
      }
    }

    openButton.addEventListener('click', function () {
      closeGate({ animate: true });
    });
    skipButton.addEventListener('click', function () {
      closeGate({ animate: false });
    });

    gate.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeGate({ animate: false });
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = getGateControls();
      if (!controls.length) return;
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
})();
