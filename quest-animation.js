(() => {
  'use strict';
  const clips = {
    Daisy: 'Daisy_flower_bouquet_animation_v…_34bcfe1c.mp4',
    Sunflower: 'Sunflower_bouquet_animation_port…_6395cdc9.mp4',
    Lily: 'Pink_lily_bouquet_making_animation_74b66412.mp4'
  };

  let overlay, video, timer, bouquetTimer, activeType = '', closing = false;

  function prepareBouquet() {
    if (!activeType) return;
    // Decode the new portrait while the video is covering the Garden, but do not
    // show it yet. The visible swap happens only when the video has finished.
    window.dispatchEvent(new CustomEvent('bouquetPreload', { detail: { type: activeType } }));
  }

  function switchBouquet() {
    if (!activeType) return;
    window.dispatchEvent(new CustomEvent('bouquetReady', { detail: { type: activeType } }));
    activeType = '';
  }

  function finish() {
    if (closing || !overlay) return;
    closing = true;
    clearTimeout(timer);
    clearTimeout(bouquetTimer);
    video.pause();
    switchBouquet();
    overlay.classList.add('leaving');
    window.setTimeout(() => {
      overlay.classList.remove('show', 'leaving');
      overlay.setAttribute('aria-hidden', 'true');
      closing = false;
    }, 520);
  }

  function init() {
    if (overlay) return;
    const css = document.createElement('style');
    css.textContent = `
      #flowerAnimation { position:fixed; inset:0; z-index:50; display:grid; place-items:center; padding:22px; background:radial-gradient(circle at 50% 44%,rgba(46,86,140,.28),rgba(3,10,25,.84)); backdrop-filter:blur(6px); opacity:0; pointer-events:none; transition:opacity .78s cubic-bezier(.22,.72,.2,1); }
      #flowerAnimation.show { opacity:1; pointer-events:auto; }
      #flowerAnimationCard { position:relative; width:min(330px,82vw); overflow:hidden; border:1px solid #fff0c2; border-radius:20px; background:#0b1932; box-shadow:0 26px 84px rgba(0,0,0,.8),0 0 35px rgba(244,190,214,.16); opacity:0; transform:translateY(36px) scale(.92); transition:transform .82s cubic-bezier(.16,.9,.22,1),opacity .48s ease; }
      #flowerAnimationCard::after { content:''; position:absolute; inset:0; z-index:2; pointer-events:none; background:linear-gradient(118deg,transparent 26%,rgba(255,255,255,.19) 48%,transparent 68%); transform:translateX(-135%); animation:bouquetShimmer 2.8s ease .38s 1 both; }
      #flowerAnimation.show #flowerAnimationCard { opacity:1; transform:translateY(0) scale(1); }
      #flowerAnimation.leaving { opacity:0; pointer-events:none; }
      #flowerAnimation.leaving #flowerAnimationCard { opacity:0; transform:translateY(-18px) scale(.975); }
      #flowerAnimationVideo { display:block; width:100%; height:min(540px,70vh); object-fit:cover; background:#101b30; }
      #snowLayer { position:fixed; inset:0; z-index:3; pointer-events:none; overflow:hidden; }
      .snowflake { position:absolute; top:-12px; color:#fff; opacity:.9; text-shadow:0 1px 5px #a5c9ff; animation:snowFall linear infinite; }
      @keyframes snowFall { to { transform:translate3d(var(--drift),115vh,0) rotate(220deg); opacity:.1; } }
      @keyframes bouquetShimmer { 0%{transform:translateX(-135%)} 58%,100%{transform:translateX(135%)} }
      @media (prefers-reduced-motion:reduce) { #flowerAnimation,#flowerAnimationCard{transition-duration:.15s} #flowerAnimationCard::after,.snowflake{animation:none} }
    `;
    document.head.appendChild(css);
    overlay = document.createElement('div');
    overlay.id = 'flowerAnimation';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '<section id="flowerAnimationCard" role="dialog" aria-modal="true"><video id="flowerAnimationVideo" muted playsinline preload="auto"></video></section><div id="snowLayer"></div>';
    document.body.appendChild(overlay);
    video = overlay.querySelector('#flowerAnimationVideo');
    video.addEventListener('ended', finish);
    const snow = overlay.querySelector('#snowLayer');
    for (let i = 0; i < 64; i += 1) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      flake.textContent = '❄';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.fontSize = `${7 + Math.random() * 11}px`;
      flake.style.animationDuration = `${3 + Math.random() * 5}s`;
      flake.style.animationDelay = `${-Math.random() * 10}s`;
      flake.style.setProperty('--drift', `${-55 + Math.random() * 110}px`);
      snow.appendChild(flake);
    }
  }

  function preserveDaisyCharacter() {
    try {
      if (localStorage.getItem('birthdayGardenFlower') !== 'Daisy' || localStorage.getItem('birthdayGardenDaisyCharacter')) return;
      const scripts = [...document.scripts];
      const source = scripts.map((script) => script.textContent || '').find((text) => text.includes('bouquetCharacterImages')) || '';
      const startMark = '"Daisy":"';
      const start = source.indexOf(startMark);
      const end = source.indexOf('","Sunflower"', start);
      if (start >= 0 && end > start) localStorage.setItem('birthdayGardenDaisyCharacter', source.slice(start + startMark.length, end));
    } catch (error) {
      console.warn('Could not preserve Daisy character', error);
    }
  }

  preserveDaisyCharacter();

  window.showFlowerAnimation = (type) => {
    try {
      activeType = type;
      closing = false;
      init();
      prepareBouquet();
      clearTimeout(timer);
      overlay.classList.remove('leaving');
      overlay.setAttribute('aria-hidden', 'false');
      video.pause();
      video.currentTime = 0;
      video.src = clips[type] || clips.Sunflower;
      video.load();
      let started = false;
      const reveal = () => {
        if (started) return;
        started = true;
        requestAnimationFrame(() => {
          overlay.classList.add('show');
          video.play().catch(() => {});
          // Start this timer with the visible video, not while it is still loading.
          bouquetTimer = window.setTimeout(switchBouquet, 5000);
        });
      };
      video.addEventListener('canplay', reveal, { once: true });
      window.setTimeout(reveal, 520);
      timer = window.setTimeout(finish, 30000);
    } catch (error) {
      console.warn('Animation card unavailable', error);
      finish();
    }
  };
})();
