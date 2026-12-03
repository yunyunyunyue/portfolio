/* 71® portfolio — spiral (WebGL) + works list + detail
   螺旋与列表效果提取自 pacomepertant.com（着色器与运动参数为原站源码） */

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ================= 作品数据 ================= */
const M = (p) => 'media/' + encodeURI(p);
const WORKS = [
  {
    title: '鹿王本生 AIGC动画', cat: 'AIGC 动画', year: '2025', img: 'assets/works/bailu.jpg',
    desc: '以“敦煌鹿王本生·古画新生”为主题，使用 AIGC 技术复刻敦煌壁画的色彩肌理与线条韵味，让千年壁画在动态影像里重新呼吸，面向对传统文化感兴趣的年轻群体与传播场景。',
    videos: [M('1鹿王本生/12月3日/12月3日.mp4')],
    images: [M('1鹿王本生/鹿王本生1.png'), M('1鹿王本生/鹿王本生2.png')],
  },
  {
    title: '心景漫游：情绪疗愈之旅', cat: '三维场景', year: '2025', img: 'assets/works/forest.jpg',
    desc: '一次低多边形风格的 3D 场景练习。以“情绪疗愈”为线索，把森林、溪流与光影串成一段缓慢的漫游，尝试用场景氛围传递平静的情绪。',
    videos: [M('2心景漫游/12月3日.mp4')],
    images: ['assets/works/forest-1.jpg', M('2心景漫游/宣传2_21963.jpg')],
  },
  {
    title: '丙马·潮启新岁', cat: '动态海报', year: '2026', img: 'assets/works/horse.jpg',
    desc: '以 2026 丙午马年为题制作的三张动态海报。把传统生肖意象拆成几何色块，用循环动效给“马”添一点当代的潮味。',
    videos: [M('3丙马/动态海报1.mp4'), M('3丙马/动态海报2.mp4'), M('3丙马/动态海报3.mp4')],
    images: [],
  },
  {
    title: '博物馆敲击 ASMR视频', cat: '声音视觉', year: '2025', img: 'assets/works/museum.jpg',
    desc: '一次声音与画面结合的短视频练习。在博物馆里边走边敲，收集器物与空间的声音，剪成一支 ASMR 向的观展记录。',
    videos: [M('4博物馆视频/博物馆asmr.mp4')],
    images: [M('4博物馆视频/65290cf8400aab3c5feccd166e3a605e.png'), M('4博物馆视频/b74cdf72821ab2a0d625b6f56621bba7.png')],
  },
  {
    title: '禾畔云助农UI', cat: 'UI 设计', year: '2024', img: 'assets/works/farm-app.jpg',
    desc: '助农主题的 UI 设计练习，围绕“认养”展开：农产品认养、果树认养、家禽认养，试着把田园的信任感做进界面里。',
    videos: [M('5禾畔云ui/ui视频介绍.mp4')],
    images: [],
  },
  {
    title: 'Imagine Dragons周边', cat: '周边设计', year: '2024', img: 'assets/works/sharks.jpg',
    desc: 'Imagine Dragons 主题的周边物料设计，从徽章、红包封面到视觉延展，做了一套应援感的小物。',
    videos: [M("6周边/sharks'.mp4")],
    images: [M('6周边/ed44ccb71a72365c00c915dce2d82ab5.png'), 'assets/works/merch.jpg'],
  },
];

/* ================= 鼠标状态 ================= */
let mx = innerWidth / 2, my = innerHeight / 2;
const dot = $('.cursor-dot');
const ring = $('.cursor-ring');
let rx = mx, ry = my;

addEventListener('mousemove', (e) => {
  mx = e.clientX;
  my = e.clientY;
  dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
});

document.addEventListener('mouseover', (e) => {
  if (e.target.closest('a, button, .works-list li, .spiral-canvas')) ring.classList.add('is-hover');
});
document.addEventListener('mouseout', (e) => {
  if (e.target.closest('a, button, .works-list li, .spiral-canvas')) ring.classList.remove('is-hover');
});

/* ================= 列表悬停：图片堆栈（UiCursorImage 移植） ================= */
const list = $('#worksList');
const items = $$('.works-list li');
const preview = $('#hoverPreview');
let previewOn = false;
const pTarget = { x: mx, y: my };
const pPos = { x: mx, y: my };
let pScale = 0;

const pushPreview = (src) => {
  const last = preview.lastElementChild;
  if (last && last.dataset.src === src) return;
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.dataset.src = src;
  if (preview.children.length >= 5) preview.firstElementChild.remove();
  preview.appendChild(img);
};

items.forEach((li) => {
  li.addEventListener('mouseenter', () => {
    previewOn = true;
    if (li.dataset.img) pushPreview(li.dataset.img);
  });
});
list.addEventListener('mouseleave', () => { previewOn = false; });

addEventListener('mousemove', (e) => {
  pTarget.x = e.clientX;
  pTarget.y = e.clientY;
}, { passive: true });

/* ================= 详情页（滑动） ================= */
const detail = $('#detail');
const dNum = $('#dNum'), dTitle = $('#dTitle'), dCat = $('#dCat'), dYear = $('#dYear');
const dMedia = $('#dMedia'), dDesc = $('#dDesc'), dGrid = $('#dGrid');
const dContent = $('#detailContent');
let current = 0;

function openDetail(i) {
  current = i;
  const w = WORKS[i];
  dNum.textContent = String(i + 1).padStart(2, '0');
  dTitle.textContent = w.title;
  dCat.textContent = w.cat;
  dYear.textContent = w.year;
  dDesc.textContent = w.desc;

  // 视频在最上方，完整显示
  dMedia.innerHTML = '';
  dMedia.classList.toggle('video-row', w.videos.length > 1);
  w.videos.forEach((src) => {
    const v = document.createElement('video');
    v.src = src;
    v.autoplay = true;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    dMedia.appendChild(v);
  });
  dMedia.style.display = w.videos.length ? '' : 'none';

  // 图片完整展示
  dGrid.innerHTML = '';
  w.images.forEach((src) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = w.title;
    dGrid.appendChild(img);
  });
  dGrid.style.display = w.images.length ? '' : 'none';

  detail.classList.add('open');
  detail.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  $('.detail-scroll').scrollTop = 0;
}

function closeDetail() {
  detail.classList.remove('open');
  detail.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  dMedia.innerHTML = ''; // 停止视频播放
}

items.forEach((li, i) => li.addEventListener('click', () => openDetail(i)));
$('#detailClose').addEventListener('click', closeDetail);
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDetail(); });

// 支持 #work-N 直达详情
const openFromHash = () => {
  const m = location.hash.match(/^#work-(\d)$/);
  if (m) {
    const n = parseInt(m[1], 10);
    if (n >= 1 && n <= WORKS.length) openDetail(n - 1);
  }
};
openFromHash();
addEventListener('hashchange', openFromHash);

$('#detailNext').addEventListener('click', () => {
  const next = (current + 1) % WORKS.length;
  dContent.classList.remove('fade');
  void dContent.offsetWidth;
  dContent.classList.add('fade');
  openDetail(next);
});

/* ================= 入场动效 ================= */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('in');
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.15 });
$$('.reveal').forEach((el) => io.observe(el));

/* 列表入场：逐条弹入（原站 stagger .05 参数） */
items.forEach((li, i) => li.querySelector('.w-title').style.setProperty('--i', i));
new IntersectionObserver((entries, obs) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      list.classList.add('in');
      obs.disconnect();
    }
  });
}, { rootMargin: '0px 0px -15% 0px' }).observe(list);

/* ================= WebGL 螺旋 ================= */
const track = $('#helixTrack');
const canvas = $('#spiralCanvas');
const hoverPill = $('#hoverPill');
const hoverPillThumb = $('#hoverPillThumb');
const hoverPillTitle = $('#hoverPillTitle');

let spiralActive = false;   // 轨道在视口内才渲染
let spiralRevealStarted = false;
let spiralAPI = null;

new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    spiralActive = en.isIntersecting;
    if (en.isIntersecting && !spiralRevealStarted && spiralAPI) {
      spiralRevealStarted = true;
      spiralAPI.reveal();
    }
  });
}, { threshold: 0 }).observe(track);

async function initSpiral() {
  const THREE = await import('three');
  const { EffectComposer } = await import('three/addons/postprocessing/EffectComposer.js');
  const { RenderPass } = await import('three/addons/postprocessing/RenderPass.js');
  const { ShaderPass } = await import('three/addons/postprocessing/ShaderPass.js');

  /* ---- 着色器（原站源码，逐字） ---- */
  const vertexShader = `varying vec2 vUv;
varying vec3 vWorldPosition;
#define PI 3.14159265359

uniform float uScrollSpeed;

void main() {
  vec3 worldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  vec3 newPosition = position;
  newPosition.z = sin(uv.x * PI) * 0.2;

  vec4 modelPosition = modelMatrix * vec4(newPosition, 1.0);
  vec4 viewPosition = viewMatrix * modelPosition;
  viewPosition.x += pow(worldPosition.y, 2.0) * 0.1;
  viewPosition.x += sin(uv.y * PI) * uScrollSpeed * 2.0;
  vec4 projectedPosition = projectionMatrix * viewPosition;
  gl_Position = projectedPosition;

  vUv = uv;
}`;

  const fragmentShader = `uniform sampler2D uTexture;
uniform float uColorStrength;
uniform float uZoom;
uniform vec2 uPlaneSizes;
uniform vec2 uImageSizes;
uniform float uRevealProgress;

varying vec2 vUv;

float roundedRectSDF(vec2 uv, vec2 size, float radius) {
  vec2 d = abs(uv - 0.5) - size * 0.5 + radius;
  return length(max(d, 0.0)) - radius;
}

void main() {

  vec2 ratio = vec2(
    min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
    min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
  );

  vec2 uv = vec2(
    vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );

  vec2 zoomedUv = (uv - 0.5) / uZoom + 0.5;

  vec4 color;

  if (gl_FrontFacing) {
    color = texture2D(uTexture, zoomedUv);
    color = mix(color, vec4(0.0, 0.0, 0.0, 1.0), uColorStrength);
  } else {
    float offset = 40.0 / 1024.0;
    vec4 c = vec4(0.0);

    c += texture2D(uTexture, uv + vec2(-offset, -offset)) * 1.0;
    c += texture2D(uTexture, uv + vec2( 0.0,    -offset)) * 2.0;
    c += texture2D(uTexture, uv + vec2( offset, -offset)) * 1.0;
    c += texture2D(uTexture, uv + vec2(-offset,  0.0))   * 2.0;
    c += texture2D(uTexture, uv)                         * 4.0;
    c += texture2D(uTexture, uv + vec2( offset,  0.0))   * 2.0;
    c += texture2D(uTexture, uv + vec2(-offset,  offset)) * 1.0;
    c += texture2D(uTexture, uv + vec2( 0.0,     offset)) * 2.0;
    c += texture2D(uTexture, uv + vec2( offset,  offset)) * 1.0;
    c /= 16.0;

    color = c;
  }

  float reveal = clamp(uRevealProgress, 0.0, 1.0);
  vec2 revealSize = vec2(reveal);
  float baseRadius = 0.05;
  float radius = baseRadius * reveal;
  float sdf = roundedRectSDF(vUv, revealSize, radius);
  float edge = 0.002;
  float alpha = 1.0 - smoothstep(0.0, edge, sdf);
  alpha *= smoothstep(0.1, 1.0, uRevealProgress);

  gl_FragColor = vec4(color.rgb, alpha);
}`;

  const FadeShader = {
    uniforms: { tDiffuse: { value: null }, uFillColor: { value: null } },
    vertexShader: `varying vec2 vUv;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vUv = uv;
}`,
    fragmentShader: `uniform sampler2D tDiffuse;
uniform vec3 uFillColor;

varying vec2 vUv;

float remap(float value, float min1, float max1, float min2, float max2) {
  return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
}

void main()
{
    float linearGradientBottom = remap(vUv.y, 0.0, 0.2, 1.0, 0.0);
    float linearGradientTop = remap(vUv.y, 0.8, 1.0, 0.0, 1.0);
    linearGradientTop = clamp(linearGradientTop, 0.0, 1.0);
    linearGradientBottom = clamp(linearGradientBottom, 0.0, 1.0);

    float strength = linearGradientTop + linearGradientBottom;
    strength = clamp(strength, 0.0, 1.0);

    vec4 textureColor = texture2D(tDiffuse, vUv);
    vec3 finalColor = mix(textureColor.rgb, uFillColor, strength);

    gl_FragColor = vec4(finalColor, textureColor.a);
}`
  };

  /* ---- 场景 ---- */
  const sizes = {
    width: innerWidth,
    height: innerHeight,
    pixelRatio: Math.min(devicePixelRatio, 2),
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(sizes.width < 900 ? 45 : 35, sizes.width / sizes.height, 0.1, 100);
  camera.position.set(0, 0, 8);
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false, alpha: true });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(sizes.pixelRatio);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const fadePass = new ShaderPass(FadeShader);
  fadePass.material.uniforms.uFillColor.value = new THREE.Color('#444');
  composer.addPass(fadePass);
  composer.setSize(sizes.width, sizes.height);
  composer.setPixelRatio(sizes.pixelRatio);

  addEventListener('resize', () => {
    sizes.width = innerWidth;
    sizes.height = innerHeight;
    sizes.pixelRatio = Math.min(devicePixelRatio, 2);
    camera.aspect = sizes.width / sizes.height;
    camera.fov = sizes.width < 900 ? 45 : 35;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(sizes.pixelRatio);
    composer.setSize(sizes.width, sizes.height);
    composer.setPixelRatio(sizes.pixelRatio);
  });

  /* ---- 控制（原站数学：滚轮 → 速度 → 无限漂移） ---- */
  const controls = {
    easing: 0.1,
    minWheelSpeed: 0.002,
    wheelDirection: 1,
    wheelDeltaY: 0,
    targetWheelDeltaY: 0,
    scrollOffset: 0,
    normalizedMouse: new THREE.Vector2(0, 0),
    isTouchDevice: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    touchStartX: 0, lastTouchX: 0, touchVelocityX: 0,
    isDragging: false,
    DRAG_THRESHOLD: 8,
  };
  controls.update = () => {
    controls.wheelDeltaY += (controls.targetWheelDeltaY - controls.wheelDeltaY) * controls.easing;
    controls.scrollOffset += controls.wheelDeltaY;
    if (Math.abs(controls.targetWheelDeltaY) < controls.minWheelSpeed) {
      controls.targetWheelDeltaY = controls.wheelDirection * controls.minWheelSpeed;
    }
    controls.targetWheelDeltaY *= 0.9;
  };

  addEventListener('wheel', (e) => {
    if (!spiralActive) return;
    controls.targetWheelDeltaY += e.deltaY * 15e-5;
    controls.targetWheelDeltaY = clamp(controls.targetWheelDeltaY, -2, 2);
    controls.wheelDirection = e.deltaY > 0 ? 1 : -1;
  }, { passive: true });

  addEventListener('mousemove', (e) => {
    controls.normalizedMouse.x = (e.clientX / sizes.width) * 2 - 1;
    controls.normalizedMouse.y = -((e.clientY / sizes.height) * 2 - 1);
  }, { passive: true });

  if (controls.isTouchDevice) {
    canvas.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      if (!t) return;
      controls.touchStartX = t.clientX;
      controls.lastTouchX = t.clientX;
      controls.touchVelocityX = 0;
      controls.isDragging = false;
    }, { passive: true });
    canvas.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (!t) return;
      const dx = t.clientX - controls.touchStartX;
      if (!controls.isDragging && Math.abs(dx) > controls.DRAG_THRESHOLD) controls.isDragging = true;
      if (controls.isDragging) {
        e.preventDefault();
        const step = -(t.clientX - controls.lastTouchX) * 0.5;
        controls.targetWheelDeltaY -= step * 0.003;
        controls.targetWheelDeltaY = clamp(controls.targetWheelDeltaY, -2, 2);
        controls.wheelDirection = step < 0 ? 1 : -1;
        controls.touchVelocityX = step;
      }
      controls.lastTouchX = t.clientX;
    }, { passive: false });
    canvas.addEventListener('touchend', (e) => {
      if (controls.isDragging) {
        controls.targetWheelDeltaY -= controls.touchVelocityX * 0.002;
        controls.targetWheelDeltaY = clamp(controls.targetWheelDeltaY, -2, 2);
      } else {
        const t = e.changedTouches[0];
        if (t) {
          controls.normalizedMouse.set((t.clientX / sizes.width) * 2 - 1, -((t.clientY / sizes.height) * 2 - 1));
          const hit = pickPlane();
          if (hit) openDetail(hit.index % WORKS.length);
        }
      }
      controls.isDragging = false;
      controls.touchVelocityX = 0;
    });
  }

  /* ---- 卡片 ---- */
  const textureLoader = new THREE.TextureLoader();

  class ProjectPlane extends THREE.Mesh {
    constructor(project, index, projectsCount, geometry, texture) {
      super();
      this.geometry = geometry;
      this.project = project;
      this.index = index;
      this.projectsCount = projectsCount;
      this.centerIndex = Math.floor(projectsCount / 2);
      this.isHovered = false;
      this.hoverProgress = 0;
      this.hoverTarget = 0;
      this.baseScaleX = 1.7;
      this.baseScaleY = 1;
      this.isHidden = true;
      this.hiddenProgress = 1;
      this.hiddenTarget = 1;
      this.verticalGap = 0.5;
      this.angleGap = 0.85;
      this.baseRadius = 2;
      this.scale.set(this.baseScaleX, this.baseScaleY, 1);

      this.material = new THREE.ShaderMaterial({
        uniforms: {
          uTexture: new THREE.Uniform(texture),
          uColorStrength: new THREE.Uniform(0),
          uZoom: new THREE.Uniform(1),
          uPlaneSizes: new THREE.Uniform(new THREE.Vector2(1.7, 1)),
          uImageSizes: new THREE.Uniform(new THREE.Vector2(texture.image.width, texture.image.height)),
          uRevealProgress: new THREE.Uniform(0),
          uScrollSpeed: new THREE.Uniform(0),
        },
        vertexShader,
        fragmentShader,
        transparent: true,
        side: THREE.DoubleSide,
      });
      scene.add(this);
      this.update(16);
    }
    reveal() { this.isHidden = false; this.hiddenTarget = 0; }
    setHovered(v) { this.isHovered = v; this.hoverTarget = v ? 1 : 0; }
    update(delta) {
      const g = this.isHidden ? 1.5 : -1.5;
      const b = this.isHovered ? 0.09 : 0.07;
      const M = 1 - Math.pow(1 - b, delta * 0.2);
      this.hoverProgress = lerp(this.hoverProgress, this.hoverTarget, M);
      const D = 1 - Math.pow(1 - 0.05, delta * 0.15);
      this.hiddenProgress = lerp(this.hiddenProgress, this.hiddenTarget, D);

      let N = this.index - controls.scrollOffset;
      N = ((N % this.projectsCount) + this.projectsCount) % this.projectsCount;
      const B = N - this.centerIndex;
      const U = B * this.verticalGap - 0.8 - this.hiddenProgress * g;
      const G = this.baseRadius * (1 - this.hiddenProgress / 2);
      const V = B * this.angleGap;
      const H = Math.cos(V);
      const W = Math.sin(V);
      this.position.set(H * G, U, W * G);
      this.rotation.y = -V + Math.PI / 2;

      const K = this.material.uniforms;
      K.uColorStrength.value = 0.55 * this.hoverProgress;
      K.uZoom.value = 1 + 0.05 * this.hoverProgress;
      K.uRevealProgress.value = 1 - this.hoverProgress * 0.05;
      K.uRevealProgress.value *= 1 - this.hiddenProgress;
      K.uScrollSpeed.value = controls.wheelDeltaY;
    }
  }

  let projectPlanes = [];
  let hoveredPlane = null;
  const raycaster = new THREE.Raycaster();

  function pickPlane() {
    raycaster.setFromCamera(controls.normalizedMouse, camera);
    const hits = raycaster.intersectObjects(projectPlanes);
    if (!hits.length) return null;
    const hit = hits[0];
    const facing = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).dot(raycaster.ray.direction) < 0;
    return facing && hit.object.hiddenProgress < 0.01 ? hit.object : null;
  }

  function checkHovered() {
    if (controls.isTouchDevice) return;
    const hit = pickPlane();
    if (hit === hoveredPlane) return;
    hoveredPlane?.setHovered(false);
    hoveredPlane = hit;
    if (hoveredPlane) {
      hoveredPlane.setHovered(true);
      canvas.style.cursor = 'pointer';
      hoverPillThumb.src = hoveredPlane.project.img;
      hoverPillTitle.textContent = hoveredPlane.project.title;
      hoverPill.classList.remove('hidden');
    } else {
      canvas.style.cursor = 'default';
      hoverPill.classList.add('hidden');
    }
  }

  canvas.addEventListener('click', () => {
    if (hoveredPlane) openDetail(hoveredPlane.index % WORKS.length);
  });

  /* ---- 纹理与面片 ---- */
  const loaded = await Promise.all(WORKS.map((p) => new Promise((resolve, reject) => {
    textureLoader.load(p.img, (tex) => resolve({ project: p, tex }), undefined, reject);
  })));

  const MIN_PLANES = 12;
  const copies = Math.max(2, Math.ceil(MIN_PLANES / loaded.length));
  const doubled = Array.from({ length: copies }, () => loaded).flat();
  const geometry = new THREE.PlaneGeometry(1, 1, 8, 8);
  projectPlanes = doubled.map(({ project, tex }, i) => new ProjectPlane(project, i, doubled.length, geometry, tex));

  spiralAPI = {
    reveal() {
      projectPlanes.forEach((plane, i) => setTimeout(() => plane.reveal(), (i % 4) * 50));
    },
  };
  if (spiralActive && !spiralRevealStarted) {
    spiralRevealStarted = true;
    spiralAPI.reveal();
  }

  /* ---- 渲染循环（挂在主循环里） ---- */
  spiralAPI.render = (delta) => {
    controls.update();
    checkHovered();
    for (const plane of projectPlanes) plane.update(delta);
    composer.render();
  };
}

initSpiral().catch((err) => {
  console.error('spiral init failed:', err);
  track.style.height = '100vh'; // 降级：CDN/纹理失败时折叠螺旋区
});

/* ================= 主循环 ================= */
let lastTime = performance.now();
function loop() {
  const now = performance.now();
  const delta = Math.min(now - lastTime, 50);
  lastTime = now;

  // 光标圆环缓动
  rx += (mx - rx) * 0.16;
  ry += (my - ry) * 0.16;
  ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;

  // 列表预览图堆栈（lerp .1 / scale .07，原站参数）
  pPos.x = lerp(pPos.x, pTarget.x, 0.1);
  pPos.y = lerp(pPos.y, pTarget.y, 0.1);
  pScale = lerp(pScale, previewOn ? 1 : 0.5, 0.07);
  preview.classList.toggle('on', previewOn);
  preview.style.transform =
    `translate3d(${pPos.x}px, ${pPos.y}px, 0) translate(-25%, -75%) scale(${pScale})`;

  // 螺旋（仅在轨道可见时渲染）
  if (spiralActive && spiralAPI && spiralAPI.render) spiralAPI.render(delta);

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
