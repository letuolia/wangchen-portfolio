const root = document.documentElement;
const world = document.querySelector('.world');
const cursor = document.querySelector('.cursor');
const preloader = document.querySelector('.preloader');
const preloaderCount = document.querySelector('.preloader__count');
const preloaderLine = document.querySelector('.preloader__line span');
const artifacts = [...document.querySelectorAll('.artifact')];
const projects = [...document.querySelectorAll('[data-project-panel]')];
const projectGuide = document.querySelector('[data-project-guide]');
const projectGuideContent = {
  pathfinder: {
    index: '01 / 03', title: '探路者', meta: 'BRAND / PACKAGING · 2026',
    description: '探索的不只是山川，<br />更是人与人的相遇。'
  },
  peng: {
    index: '02 / 03', title: '鹏蹲蹲', meta: 'CULTURAL IP / PRODUCT · 2024',
    description: '让大鹏金翅鸟进入<br />当代生活与传统声音。'
  },
  book: {
    index: '03 / 03', title: '砖瓦下的历史', meta: 'EDITORIAL / NARRATIVE · 2026',
    description: '一片瓦的诞生、见证、<br />破损与修复。'
  }
};
let activeGuideProject = 'pathfinder';
let guideTimer = null;
let openProject = null;
let lastProjectTrigger = null;
let holdFrame = null;
let holdStart = 0;
let activePointerId = null;
let dragOrigin = null;
let mouseX = innerWidth / 2;
let mouseY = innerHeight / 2;
let cursorX = mouseX;
let cursorY = mouseY;

const pengPanel = document.querySelector('[data-project-panel="peng"]');
const characterDetail = document.querySelector('[data-character-detail]');
const characterOverview = document.querySelector('#peng-character-overview');
let activeCharacterIndex = -1;
let lastCharacterTrigger = null;

const bookPanel = document.querySelector('[data-project-panel="book"]');
const bookScroll = bookPanel?.querySelector('.project__scroll');
const bookHero = bookPanel?.querySelector('[data-book-hero]');
const bookObject = bookPanel?.querySelector('[data-book-object]');
let bookScrollFrame = null;

const pengCharacters = [
  {
    index: '01', slug: 'feather-play', nameZh: '羽戏', nameEn: 'FEATHER PLAY', image: 'assets/peng-folding.webp',
    tagline: '摘羽为球，以翼为戏。',
    paragraphs: [
      '大鹏以羽翼为最鲜明的形象特征，因此这一动作没有为角色额外添加新的道具，而是从它自身出发——摘下一羽，化作球戏。',
      '原本象征凌空与力量的羽毛，在这里变成了一件轻巧的玩物。神鸟不再只是高踞云端的传统意象，也会俯身追逐一片自己的羽毛。',
      '这一设计借用了中国传统审美中「游」与「戏」的轻松意味，将大鹏的神性暂时放下，以一种带有反差感的方式建立鹏蹲蹲顽皮、自在的性格。'
    ],
    note: '自己的羽毛，就是自己的球。'
  },
  {
    index: '02', slug: 'rest', nameZh: '小憩', nameEn: 'A MOMENT OF EASE', image: 'assets/peng-resting.webp',
    tagline: '收翼暂歇，自得其闲。',
    paragraphs: [
      '这一姿态刻意收起了大鹏振翅凌空时的力量感。角色席地而坐，身体微微后仰，翅羽自然垂落，让原本具有神性的形象进入一个极其普通的休息瞬间。',
      '中国传统绘画与人物题材中，并不只有庄严肃穆，也常通过闲坐、独处与小憩表现一种「闲」的状态。鹏蹲蹲在这里不再承担宏大的叙事，只是享受属于自己的片刻自在。',
      '也正因为这一瞬间足够普通，大鹏金翅鸟才从遥远的传统形象变成了一个真正具有情绪和生活感的角色。'
    ],
    note: '闲 · 逸 · 自在 · 收翼'
  },
  {
    index: '03', slug: 'sweeping', nameZh: '扫尘', nameEn: 'SWEEPING THE DUST', image: 'assets/peng-sweeping.webp',
    tagline: '振翼可凌云，俯身亦扫尘。',
    paragraphs: [
      '让大鹏金翅鸟拿起扫帚，是整组动作中最具有身份反差的一幕。能够振翼高飞的神鸟，此刻却低下身体，认真清扫眼前的一小片尘埃。',
      '「扫尘」本身也是极具东方生活意味的动作。尘既是真实存在于地面的微末之物，也常被中国传统文化赋予纷扰、杂念与俗世痕迹的意味。',
      '因此，这里的扫地并不需要被塑造成严肃的宗教行为，而更像一次轻巧的双关：扫的是地上的尘，也是在整理自己的片刻心境。通过这一普通甚至略显琐碎的动作，让鹏蹲蹲既保留神鸟身份，又真正落入日常生活。'
    ]
  },
  {
    index: '04', slug: 'cymbals', nameZh: '铙钹', nameEn: 'CYMBALS', image: 'assets/peng-instrument.webp', collaboration: '京音乐联动 / JING MUSIC',
    tagline: '双翼舒展，金声相和。',
    paragraphs: [
      '这一角色来自鹏蹲蹲与传统京音乐的联动设计。动作围绕铙钹类传统打击乐器展开。角色双翼向两侧舒展，双手持乐器相击，使翅膀、手臂与乐器共同形成一个向外扩张的动作结构。',
      '与前三只角色相同，这里依然从「动作」塑造人格，只是角色所进入的情境由日常生活自然延伸至传统音乐。',
      '传统器乐中的「击」具有明确的节奏感与仪式感。金属相击产生的声音清晰而有力量，也恰好与大鹏本身具有的威势形成呼应。'
    ],
    note: '神鸟的力量，转化为乐声的力量。'
  },
  {
    index: '05', slug: 'yunluo', nameZh: '云锣', nameEn: 'YUNLUO', image: 'assets/peng-board.webp', collaboration: '京音乐联动 / JING MUSIC',
    tagline: '一槌起落，众音相和。',
    paragraphs: [
      '云锣由多面小锣组合而成，不同锣面产生不同音高，因此它既是一件乐器，也具有非常鲜明的视觉秩序。这一角色设计保留了云锣排列形成的结构美感。',
      '鹏蹲蹲一手扶架，一手执槌，身体微微向演奏方向倾斜。角色展开的羽翼与云锣层层排列的圆形结构相互呼应，使乐器不只是附着于角色之外的道具，而真正进入整个造型的构图之中。',
      '相较于铙钹的力量感，这一动作更强调「序」与「和」。槌起槌落之间，不同声音依次响起。传统京音乐所具有的节奏、层次与秩序，也因此被转化成一个更加直观的角色动作。'
    ]
  },
  {
    index: '06', slug: 'dizi', nameZh: '横笛', nameEn: 'DIZI', image: 'assets/peng-flute.webp', collaboration: '京音乐联动 / JING MUSIC',
    tagline: '横笛引风，清音随翼。',
    paragraphs: [
      '最后一只角色以横笛吹奏作为动作原型。鹏蹲蹲单足而立，双翼向两侧展开，横笛形成稳定的水平线，而身体与羽翼则保持向外延伸的动态。',
      '与铙钹、云锣依靠敲击发声不同，笛声由气息而生。「气」「风」与大鹏本身的飞翔属性之间，也因此产生了自然的联系。',
      '风原本托举羽翼，此刻又穿过竹笛，化作声音。于是角色的「飞翔」与传统器乐的「吹奏」在同一个动作里发生联系。这一姿态作为六只角色的最后一个动作，也让整组设计从较强的动作感逐渐回到轻盈与舒展。'
    ],
    note: '羽翼未动，清音先行。'
  }
];

function runIntro() {
  const start = performance.now();
  const duration = 1200;
  const tick = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    preloaderCount.textContent = String(Math.round(eased * 100)).padStart(3, '0');
    preloaderLine.style.width = `${eased * 100}%`;
    if (p < 1) requestAnimationFrame(tick);
    else setTimeout(() => preloader.classList.add('is-done'), 160);
  };
  requestAnimationFrame(tick);
}

function cursorLoop() {
  cursorX += (mouseX - cursorX) * .17;
  cursorY += (mouseY - cursorY) * .17;
  cursor.style.transform = `translate3d(${cursorX}px,${cursorY}px,0) translate(-50%,-50%)`;
  requestAnimationFrame(cursorLoop);
}

window.addEventListener('pointermove', (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
  root.style.setProperty('--mx', ((event.clientX / innerWidth) - .5).toFixed(3));
  root.style.setProperty('--my', ((event.clientY / innerHeight) - .5).toFixed(3));
});

function showCursor(label = 'HOLD / DRAG') {
  cursor.querySelector('.cursor__label').textContent = label;
  cursor.classList.add('is-hover');
}

function hideCursor() { cursor.classList.remove('is-hover'); }

function updateProjectGuide(name) {
  const content = projectGuideContent[name];
  if (!projectGuide || !content || activeGuideProject === name) return;
  activeGuideProject = name;
  clearTimeout(guideTimer);
  projectGuide.classList.add('is-changing');
  guideTimer = setTimeout(() => {
    projectGuide.querySelector('[data-guide-index]').textContent = content.index;
    projectGuide.querySelector('[data-guide-title]').textContent = content.title;
    projectGuide.querySelector('[data-guide-meta]').textContent = content.meta;
    projectGuide.querySelector('[data-guide-description]').innerHTML = content.description;
    projectGuide.classList.remove('is-changing');
  }, 170);
}

function openPanel(name, origin) {
  const panel = document.querySelector(`[data-project-panel="${name}"]`);
  if (!panel) return;
  if (name !== 'peng') closeCharacterDetail(false, false);
  if (!openProject) lastProjectTrigger = document.activeElement;
  const x = origin?.clientX ?? innerWidth / 2;
  const y = origin?.clientY ?? innerHeight / 2;
  panel.style.setProperty('--open-x', `${x}px`);
  panel.style.setProperty('--open-y', `${y}px`);
  projects.forEach((item) => {
    item.classList.remove('is-open');
    item.setAttribute('aria-hidden', 'true');
  });
  panel.classList.add('is-open');
  panel.setAttribute('aria-hidden', 'false');
  panel.querySelector('.project__scroll').scrollTop = 0;
  if (name === 'book') requestAnimationFrame(updateBookHero);
  document.body.classList.add('project-open');
  openProject = panel;
  requestAnimationFrame(() => panel.querySelector('.project__close')?.focus({ preventScroll: true }));
}

function updateBookHero() {
  if (!bookHero || !bookScroll) return;
  const range = Math.max(1, bookHero.offsetHeight - bookScroll.clientHeight);
  const progress = Math.min(1, Math.max(0, bookScroll.scrollTop / range));
  const eased = progress * progress * (3 - 2 * progress);
  bookHero.style.setProperty('--book-open', eased.toFixed(4));
}

bookScroll?.addEventListener('scroll', () => {
  if (bookScrollFrame) return;
  bookScrollFrame = requestAnimationFrame(() => {
    updateBookHero();
    bookScrollFrame = null;
  });
}, { passive: true });

bookHero?.addEventListener('pointermove', (event) => {
  if (!bookObject || event.pointerType === 'touch') return;
  const rect = bookObject.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  bookHero.style.setProperty('--book-ry', `${((x - .5) * 7).toFixed(2)}deg`);
  bookHero.style.setProperty('--book-rx', `${((.5 - y) * 5).toFixed(2)}deg`);
  bookHero.style.setProperty('--book-light-x', `${(x * 100).toFixed(1)}%`);
  bookHero.style.setProperty('--book-light-y', `${(y * 100).toFixed(1)}%`);
});

bookHero?.addEventListener('pointerleave', () => {
  bookHero.style.setProperty('--book-rx', '0deg');
  bookHero.style.setProperty('--book-ry', '0deg');
  bookHero.style.setProperty('--book-light-x', '50%');
  bookHero.style.setProperty('--book-light-y', '28%');
});

window.addEventListener('resize', updateBookHero);

function closePanel() {
  if (!openProject) return;
  closeCharacterDetail(false, false);
  openProject.classList.remove('is-open');
  openProject.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('project-open');
  openProject = null;
  artifacts.forEach((item) => item.classList.remove('is-focus'));
  world.classList.remove('has-focus');
  if (lastProjectTrigger instanceof HTMLElement) lastProjectTrigger.focus({ preventScroll: true });
  lastProjectTrigger = null;
  if (location.hash.startsWith('#pengdundun/characters')) history.replaceState(null, '', `${location.pathname}${location.search}`);
}

function cancelHold(artifact) {
  cancelAnimationFrame(holdFrame);
  holdFrame = null;
  activePointerId = null;
  dragOrigin = null;
  artifact.classList.remove('is-holding');
  artifact.classList.remove('is-dragging');
  artifact.style.removeProperty('--drag-x');
  artifact.style.removeProperty('--drag-y');
  artifact.style.removeProperty('--drag-scale');
}

artifacts.forEach((artifact) => {
  artifact.addEventListener('pointerenter', () => {
    updateProjectGuide(artifact.dataset.project);
    showCursor('HOLD / DRAG');
    world.classList.add('has-focus');
    artifact.classList.add('is-focus');
  });
  artifact.addEventListener('focus', () => updateProjectGuide(artifact.dataset.project));
  artifact.addEventListener('pointerleave', () => {
    if (artifact.classList.contains('is-dragging')) return;
    hideCursor();
    world.classList.remove('has-focus');
    artifact.classList.remove('is-focus');
    cancelHold(artifact);
  });
  artifact.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') {
      openPanel(artifact.dataset.project, event);
      return;
    }
    event.preventDefault();
    artifact.focus({ preventScroll: true });
    activePointerId = event.pointerId;
    dragOrigin = { x: event.clientX, y: event.clientY };
    artifact.setPointerCapture(event.pointerId);
    holdStart = performance.now();
    artifact.classList.add('is-holding', 'is-dragging');
    const progress = (now) => {
      if (now - holdStart > 700) {
        cancelHold(artifact);
        openPanel(artifact.dataset.project, event);
        return;
      }
      holdFrame = requestAnimationFrame(progress);
    };
    holdFrame = requestAnimationFrame(progress);
  });
  artifact.addEventListener('pointermove', (event) => {
    if (event.pointerId !== activePointerId || !dragOrigin) return;
    const dx = event.clientX - dragOrigin.x;
    const dy = event.clientY - dragOrigin.y;
    const distance = Math.hypot(dx, dy);
    artifact.style.setProperty('--drag-x', `${dx * .38}px`);
    artifact.style.setProperty('--drag-y', `${dy * .38}px`);
    artifact.style.setProperty('--drag-scale', String(1 + Math.min(distance / 520, .17)));
    if (distance > 88) {
      cancelHold(artifact);
      openPanel(artifact.dataset.project, event);
    }
  });
  artifact.addEventListener('pointerup', () => cancelHold(artifact));
  artifact.addEventListener('pointercancel', () => cancelHold(artifact));
  artifact.addEventListener('dragstart', (event) => event.preventDefault());
  artifact.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPanel(artifact.dataset.project);
    }
  });
});

document.querySelectorAll('.project__close').forEach((button) => button.addEventListener('click', closePanel));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (characterDetail?.classList.contains('is-open')) closeCharacterDetail();
  else if (openProject) closePanel();
  else if (about.classList.contains('is-open')) toggleAbout(false);
});

document.querySelectorAll('[data-next]').forEach((button) => {
  button.addEventListener('click', () => openPanel(button.dataset.next));
});

function renderCharacter(characterIndex) {
  const character = pengCharacters[characterIndex];
  if (!character || !characterDetail) return;
  const previous = pengCharacters[(characterIndex - 1 + pengCharacters.length) % pengCharacters.length];
  const next = pengCharacters[(characterIndex + 1) % pengCharacters.length];
  characterDetail.querySelector('[data-character-index]').textContent = character.index;
  characterDetail.querySelector('[data-character-figure-number]').textContent = character.index;
  characterDetail.querySelector('[data-character-name-zh]').textContent = character.nameZh;
  characterDetail.querySelector('[data-character-name-en]').textContent = character.nameEn;
  characterDetail.querySelector('[data-character-tagline]').textContent = character.tagline;
  characterDetail.querySelector('[data-character-prev-name]').textContent = previous.nameZh;
  characterDetail.querySelector('[data-character-next-name]').textContent = next.nameZh;
  const collaboration = characterDetail.querySelector('[data-character-collab]');
  collaboration.hidden = !character.collaboration;
  collaboration.textContent = character.collaboration || '';
  const image = characterDetail.querySelector('[data-character-image]');
  image.src = character.image;
  image.alt = `${character.nameZh}角色设计`;
  const description = characterDetail.querySelector('[data-character-description]');
  description.replaceChildren();
  character.paragraphs.forEach((copy) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = copy;
    description.appendChild(paragraph);
  });
  if (character.note) {
    const note = document.createElement('p');
    const emphasis = document.createElement('strong');
    emphasis.textContent = character.note;
    note.appendChild(emphasis);
    description.appendChild(note);
  }
  activeCharacterIndex = characterIndex;
  characterDetail.scrollTop = 0;
}

function setCharacterRoute(slug, replace = false) {
  const url = `${location.pathname}${location.search}#pengdundun/characters/${slug}`;
  history[replace ? 'replaceState' : 'pushState']({ pengCharacter: slug }, '', url);
}

function openCharacter(slug, trigger, updateRoute = true) {
  const characterIndex = pengCharacters.findIndex((character) => character.slug === slug);
  if (characterIndex < 0 || !characterDetail || !pengPanel) return;
  if (openProject !== pengPanel) openPanel('peng');
  if (trigger instanceof HTMLElement) lastCharacterTrigger = trigger;
  const alreadyOpen = characterDetail.classList.contains('is-open');
  if (alreadyOpen && activeCharacterIndex !== characterIndex) {
    characterDetail.classList.add('is-changing');
    setTimeout(() => {
      renderCharacter(characterIndex);
      requestAnimationFrame(() => characterDetail.classList.remove('is-changing'));
    }, 180);
  } else {
    renderCharacter(characterIndex);
  }
  pengPanel.classList.add('has-character-open');
  characterDetail.classList.add('is-open');
  characterDetail.setAttribute('aria-hidden', 'false');
  if (updateRoute) setCharacterRoute(slug);
  requestAnimationFrame(() => characterDetail.querySelector('[data-character-back]')?.focus({ preventScroll: true }));
}

function closeCharacterDetail(restoreFocus = true, updateRoute = true) {
  if (!characterDetail || !pengPanel) return;
  const wasOpen = characterDetail.classList.contains('is-open');
  characterDetail.classList.remove('is-open', 'is-changing');
  characterDetail.setAttribute('aria-hidden', 'true');
  pengPanel.classList.remove('has-character-open');
  activeCharacterIndex = -1;
  if (updateRoute && location.hash.startsWith('#pengdundun/characters/')) {
    history.pushState({ pengOverview: true }, '', `${location.pathname}${location.search}#pengdundun/characters`);
  }
  if (wasOpen && restoreFocus && lastCharacterTrigger instanceof HTMLElement) lastCharacterTrigger.focus({ preventScroll: true });
  lastCharacterTrigger = null;
}

document.querySelectorAll('[data-character]').forEach((button) => {
  if (!button.hasAttribute('data-puppet-demo')) {
    button.addEventListener('pointerenter', () => showCursor(`VIEW ${button.querySelector('b')?.textContent || ''}`));
    button.addEventListener('pointerleave', hideCursor);
    button.addEventListener('click', () => openCharacter(button.dataset.character, button));
    return;
  }

  let tiltFrame = null;
  const updateCharacterTilt = (event) => {
    if (event.pointerType === 'touch') return;
    if (tiltFrame) cancelAnimationFrame(tiltFrame);
    tiltFrame = requestAnimationFrame(() => {
      const rect = button.getBoundingClientRect();
      const localX = (event.clientX - rect.left) / rect.width - .5;
      const localY = (event.clientY - rect.top) / rect.height - .5;
      button.style.setProperty('--tilt-x', `${(-localY * 7).toFixed(2)}deg`);
      button.style.setProperty('--tilt-y', `${(localX * 9).toFixed(2)}deg`);
    });
  };
  const resetCharacterTilt = () => {
    if (tiltFrame) cancelAnimationFrame(tiltFrame);
    button.style.setProperty('--tilt-x', '0deg');
    button.style.setProperty('--tilt-y', '0deg');
    button.classList.remove('is-performing');
  };
  button.addEventListener('pointerenter', () => showCursor(`VIEW ${button.querySelector('b')?.textContent || ''}`));
  button.addEventListener('pointermove', updateCharacterTilt);
  button.addEventListener('pointerleave', () => {
    hideCursor();
    resetCharacterTilt();
  });
  button.addEventListener('pointerdown', () => {
    button.classList.remove('is-performing');
    requestAnimationFrame(() => button.classList.add('is-performing'));
  });
  button.addEventListener('blur', resetCharacterTilt);
  button.addEventListener('click', () => {
    button.classList.remove('is-performing');
    void button.offsetWidth;
    button.classList.add('is-performing');
    window.setTimeout(() => {
      button.classList.remove('is-performing');
      openCharacter(button.dataset.character, button);
    }, 720);
  });
});

document.querySelector('[data-character-back]')?.addEventListener('click', () => {
  closeCharacterDetail();
  characterOverview?.scrollIntoView({ block: 'start' });
});

document.querySelector('[data-character-prev]')?.addEventListener('click', () => {
  if (activeCharacterIndex < 0) return;
  const targetIndex = (activeCharacterIndex - 1 + pengCharacters.length) % pengCharacters.length;
  openCharacter(pengCharacters[targetIndex].slug);
});

document.querySelector('[data-character-next]')?.addEventListener('click', () => {
  if (activeCharacterIndex < 0) return;
  const targetIndex = (activeCharacterIndex + 1) % pengCharacters.length;
  openCharacter(pengCharacters[targetIndex].slug);
});

function syncCharacterRoute() {
  const match = location.hash.match(/^#pengdundun\/characters\/([^/]+)$/);
  if (match) openCharacter(match[1], null, false);
  else if (location.hash === '#pengdundun/characters') closeCharacterDetail(false, false);
}

window.addEventListener('popstate', syncCharacterRoute);
syncCharacterRoute();

const flavors = {
  peach: { title: '小桃红', slogan: '逃离城市', bottle: 'assets/pathfinder-peach.webp', contour: 'assets/contour-peach.svg' },
  pomelo: { title: '柚点野', slogan: '柚此出发', bottle: 'assets/pathfinder-pomelo.webp', contour: 'assets/contour-pomelo.svg' },
  plum: { title: '梅子青', slogan: '梅路也闯', bottle: 'assets/pathfinder-plum.webp', contour: 'assets/contour-plum.svg' },
  pear: { title: '梨谱', slogan: '梨想远方', bottle: 'assets/pathfinder-pear.webp?v=20260825', contour: 'assets/contour-pear.svg' }
};

document.querySelectorAll('[data-flavor]').forEach((button) => {
  button.addEventListener('click', () => {
    const stage = document.querySelector('.flavor-switcher__stage');
    const data = flavors[button.dataset.flavor];
    document.querySelectorAll('[data-flavor]').forEach((item) => item.classList.toggle('is-active', item === button));
    stage.classList.add('is-changing');
    setTimeout(() => {
      document.querySelector('[data-flavor-title]').textContent = data.title;
      document.querySelector('[data-flavor-slogan]').textContent = data.slogan;
      const bottle = document.querySelector('[data-flavor-bottle]');
      bottle.src = data.bottle;
      bottle.alt = `${data.title}酒瓶`;
      document.querySelector('[data-flavor-contour]').src = data.contour;
      stage.classList.remove('is-changing');
    }, 260);
  });
});

const about = document.querySelector('.about');
const scrim = document.querySelector('.scrim');
function toggleAbout(show) {
  about.classList.toggle('is-open', show);
  scrim.classList.toggle('is-open', show);
  about.setAttribute('aria-hidden', String(!show));
}
document.querySelector('.about-trigger').addEventListener('click', () => toggleAbout(true));
document.querySelector('.about__close').addEventListener('click', () => toggleAbout(false));
scrim.addEventListener('click', () => toggleAbout(false));

runIntro();
cursorLoop();
