(function () {
  var ROOM_KEY = 'wxh_live_room_v1';
  var JITSI_DOMAIN = 'meet.jit.si';
  var body = document.body;
  var isPush = body.getAttribute('data-mode') === 'push';

  var joinPanel = document.getElementById('joinPanel');
  var roomPanel = document.getElementById('roomPanel');
  var joinForm = document.getElementById('joinForm');
  var roomInput = document.getElementById('roomInput');
  var joinError = document.getElementById('joinError');
  var roomLabel = document.getElementById('roomLabel');
  var copyBtn = document.getElementById('copyLinkBtn');
  var openDirectLink = document.getElementById('openDirectLink');
  var changeRoomBtn = document.getElementById('changeRoomBtn');
  var otherModeLink = document.getElementById('otherModeLink');
  var iframe = document.getElementById('jitsiFrame');
  var loading = document.getElementById('frameLoading');
  var directPushBtn = document.getElementById('directPushBtn');
  var loadingTimer = null;
  var currentRoom = '';

  function isValidRoom(value) {
    return /^[A-Za-z0-9_-]{3,80}$/.test(value);
  }

  function readRoomFromHash() {
    var hash = location.hash || '';
    var match = /[#&]room=([^&]+)/.exec(hash);
    if (!match) {
      return '';
    }
    try {
      return decodeURIComponent(match[1]);
    } catch (e) {
      return '';
    }
  }

  function getSavedRoom() {
    try {
      return localStorage.getItem(ROOM_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function saveRoom(room) {
    try {
      localStorage.setItem(ROOM_KEY, room);
    } catch (e) {
    }
  }

  function clearSavedRoom() {
    try {
      localStorage.removeItem(ROOM_KEY);
    } catch (e) {
    }
  }

  function showError(message) {
    if (!joinError) {
      return;
    }
    joinError.textContent = message || '';
    joinError.hidden = !message;
  }

  function buildJitsiUrl(room) {
    var params = [
      'config.prejoinPageEnabled=false',
      'config.prejoinConfig.enabled=false',
      'config.disableDeepLinking=true',
      'config.requireDisplayName=false',
      'config.enableWelcomePage=false',
      'config.welcomePage.disabled=true',
      'config.startWithAudioMuted=true',
      'config.startWithVideoMuted=' + (isPush ? 'false' : 'true'),
      'interfaceConfig.SHOW_JITSI_WATERMARK=false',
      'interfaceConfig.SHOW_BRAND_WATERMARK=false',
      'interfaceConfig.SHOW_POWERED_BY=false',
      'interfaceConfig.DISABLE_JOIN_LEAVE_NOTIFICATIONS=true',
      'interfaceConfig.DISABLE_FOCUS_INDICATOR=true'
    ];
    return 'https://' + JITSI_DOMAIN + '/' + encodeURIComponent(room) + '#' + params.join('&');
  }

  function viewerUrl(room) {
    var path = location.pathname.replace(/push\.html$/i, 'index.html');
    if (path === location.pathname) {
      path = location.pathname;
    }
    return location.origin + path + '#room=' + encodeURIComponent(room);
  }

  function pushUrl(room) {
    var base = location.pathname.replace(/index\.html$/i, '');
    if (!/\/$/.test(base)) {
      base = base.substring(0, base.lastIndexOf('/') + 1);
    }
    return location.origin + base + 'push.html#room=' + encodeURIComponent(room);
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, function () {
        fallbackCopy(text, onDone);
      });
      return;
    }
    fallbackCopy(text, onDone);
  }

  function fallbackCopy(text, onDone) {
    var area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      onDone();
    } catch (e) {
    }
    document.body.removeChild(area);
  }

  function showRoom(room) {
    currentRoom = room;
    saveRoom(room);
    if (roomInput) {
      roomInput.value = room;
    }
    if (roomLabel) {
      roomLabel.textContent = room;
    }
    var direct = buildJitsiUrl(room);
    if (openDirectLink) {
      openDirectLink.href = direct;
    }
    if (otherModeLink) {
      otherModeLink.href = isPush ? viewerUrl(room) : pushUrl(room);
      otherModeLink.textContent = isPush ? '去观看页' : '去推流页';
    }
    if (changeRoomBtn) {
      changeRoomBtn.textContent = isPush ? '切换房间' : '切换房间';
    }
    if (loading) {
      loading.classList.remove('hide');
      loading.innerHTML = '<div class="spinner"></div><div>' + (isPush ? '正在连接推流房间…' : '正在连接实时视频…') + '</div>';
    }
    if (iframe) {
      iframe.src = direct;
      iframe.onload = function () {
        if (loadingTimer) {
          clearTimeout(loadingTimer);
        }
        loadingTimer = setTimeout(function () {
          if (loading) {
            loading.classList.add('hide');
          }
        }, 800);
      };
      if (loadingTimer) {
        clearTimeout(loadingTimer);
      }
      loadingTimer = setTimeout(function () {
        if (loading) {
          loading.classList.add('hide');
        }
      }, 15000);
    }
    if (joinPanel) {
      joinPanel.hidden = true;
    }
    if (roomPanel) {
      roomPanel.hidden = false;
    }
    var modeName = isPush ? '推流' : '观看';
    document.title = '实时视频（' + modeName + '）· ' + room;
  }

  function showJoin(message) {
    currentRoom = '';
    if (iframe) {
      iframe.src = 'about:blank';
    }
    if (loadingTimer) {
      clearTimeout(loadingTimer);
      loadingTimer = null;
    }
    if (joinPanel) {
      joinPanel.hidden = false;
    }
    if (roomPanel) {
      roomPanel.hidden = true;
    }
    if (message) {
      showError(message);
    } else {
      showError('');
    }
    if (roomInput) {
      roomInput.focus();
    }
  }

  if (joinForm) {
    joinForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var room = (roomInput.value || '').trim();
      if (!isValidRoom(room)) {
        showError('房间码只能包含字母、数字、- 和 _，长度 3–80 个字符。');
        return;
      }
      try {
        history.replaceState(null, '', location.pathname + location.search + '#room=' + encodeURIComponent(room));
      } catch (e) {
        location.hash = 'room=' + encodeURIComponent(room);
      }
      showError('');
      showRoom(room);
    });
  }

  if (directPushBtn) {
    directPushBtn.addEventListener('click', function () {
      var room = (roomInput && roomInput.value ? roomInput.value : '').trim();
      if (!room) {
        room = currentRoom || getSavedRoom();
      }
      if (!isValidRoom(room)) {
        showError('请先填写有效的房间码（字母、数字、- 和 _，3–80 个字符）。');
        return;
      }
      saveRoom(room);
      showError('');
      window.open(buildJitsiUrl(room), '_blank', 'noopener');
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!currentRoom) {
        return;
      }
      var link = viewerUrl(currentRoom);
      var oldText = copyBtn.textContent;
      copyText(link, function () {
        copyBtn.textContent = '已复制';
        setTimeout(function () {
          copyBtn.textContent = oldText;
        }, 1600);
      });
    });
  }

  if (changeRoomBtn) {
    changeRoomBtn.addEventListener('click', function () {
      clearSavedRoom();
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch (e) {
      }
      showJoin('');
    });
  }

  function initFromLocation() {
    var room = readRoomFromHash();
    if (!room) {
      room = getSavedRoom();
    }
    if (room && isValidRoom(room)) {
      showRoom(room);
    } else {
      showJoin('');
    }
  }

  window.addEventListener('hashchange', function () {
    var room = readRoomFromHash();
    if (room && isValidRoom(room) && room !== currentRoom) {
      showRoom(room);
    }
  });

  initFromLocation();
})();
