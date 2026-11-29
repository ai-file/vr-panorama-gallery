const scene = document.querySelector('a-scene');
const sky = document.querySelector('#sky');
const heading = document.querySelector('#title');
const status = document.querySelector('#status');
const gallery = document.querySelector('#gallery');
const share = document.querySelector('#share');
const file = document.querySelector('#file');

let entries = [];
let activeLink;
let currentImage;
let pendingImage;

function permalink(id) {
  const url = new URL(location.href);
  url.searchParams.set('p', id);
  url.hash = '';
  return url;
}

function show(title, src, link, temporary = false) {
  if (pendingImage) pendingImage.cancel();
  share.disabled = true;
  status.textContent = '正在加载全景图片…';

  const image = new Image();
  image.crossOrigin = 'anonymous';
  const release = () => { if (temporary) URL.revokeObjectURL(src); };
  let loadingTexture = false;

  function cleanup() {
    clearTimeout(timeout);
    image.onload = null;
    image.onerror = null;
    sky.removeEventListener('materialtextureloaded', onTextureLoaded);
    pendingImage = null;
  }

  function cancel() {
    cleanup();
    if (loadingTexture) sky.setAttribute('material', 'src', currentImage?.image ?? '');
    release();
  }

  function fail(message) {
    cancel();
    share.disabled = !activeLink;
    status.textContent = message;
  }

  function onTextureLoaded(event) {
    if (event.target !== sky || event.detail?.src !== image) return;
    cleanup();
    currentImage?.release();
    currentImage = { image, release };
    heading.textContent = title;
    document.title = title + ' · 环景';
    gallery.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if (link) gallery.querySelector('[href="' + CSS.escape(link.href) + '"]')?.setAttribute('aria-current', 'true');
    activeLink = link;
    share.disabled = !activeLink;
    status.textContent = '拖动查看四周。支持 WebXR 的头显可通过画面中的 VR 按钮进入沉浸模式。';
    if (Math.abs(image.naturalWidth / image.naturalHeight - 2) > 0.05) {
      status.textContent = '图片接近 2∶1 时显示效果最佳。' + status.textContent;
    }
  }

  const timeout = setTimeout(() => {
    fail('全景加载超时，请重试或检查网络连接。');
  }, 20000);
  pendingImage = { cancel };
  image.onload = () => {
    loadingTexture = true;
    // Clear the previous map so A-Frame emits an event for the new texture.
    sky.setAttribute('material', 'src', '');
    sky.addEventListener('materialtextureloaded', onTextureLoaded);
    // Pass the decoded image directly to avoid a second request for the texture.
    sky.setAttribute('material', { src: image, color: '#ffffff' });
  };
  image.onerror = () => {
    fail('全景图片加载失败，请检查文件格式、图片地址或跨域访问设置。');
  };
  image.src = src;
}

function openFromAddress() {
  const id = new URL(location.href).searchParams.get('p');
  const entry = id === null ? entries[0] : entries.find(item => item.id === id);
  if (!entry) {
    status.textContent = id ? '找不到该全景，请从图库选择。' : '图库暂无图片。';
    return;
  }
  show(entry.title, new URL(entry.src, location.href).href, permalink(entry.id));
}

async function initialize() {
  if (!window.AFRAME || !window.WebGLRenderingContext) {
    status.textContent = '全景渲染器不可用。请检查网络和浏览器的 WebGL 支持。';
    return;
  }
  if (!scene.hasLoaded) await new Promise(resolve => scene.addEventListener('loaded', resolve, { once: true }));
  try {
    const response = await fetch('panoramas.json');
    if (!response.ok) throw new Error('Gallery unavailable');
    entries = await response.json();
    for (const entry of entries) {
      const link = document.createElement('a');
      link.href = permalink(entry.id);
      link.textContent = entry.title;
      gallery.append(link);
    }
    openFromAddress();
  } catch {
    status.textContent = '图库读取失败。请通过 HTTP 或 HTTPS 打开页面，也可以选择本地图预览。';
  }
  document.querySelector('#open').addEventListener('click', () => file.click());
  file.addEventListener('change', () => {
    const selected = file.files[0];
    if (selected) show(selected.name, URL.createObjectURL(selected), null, true);
    file.value = '';
  });
  share.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(activeLink.href);
      status.textContent = '分享链接已复制。';
    } catch {
      status.textContent = '无法访问剪贴板。可在图库中打开这张照片，再复制地址栏链接。';
    }
  });
}

initialize();
