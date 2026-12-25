import * as THREE from './three.module.min.js';

const canvas = document.getElementById('mesin3d');
const wadah = document.querySelector('.mesin');
try {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 0.86, 0.1, 100);
  camera.position.set(2.3, 1.0, 15.2);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xdff3ee, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-5, 7, 8); key.castShadow = true; scene.add(key);
  const rim = new THREE.PointLight(0x57c8bd, 60, 30); rim.position.set(6, -2, 6); scene.add(rim);
  const warm = new THREE.PointLight(0xe0a83c, 26, 24); warm.position.set(-6, -4, 5); scene.add(warm);

  const mesin = new THREE.Group(); scene.add(mesin);
  const badanMat = new THREE.MeshStandardMaterial({ color: 0x1d454b, roughness: 0.38, metalness: 0.35 });
  const gelapMat = new THREE.MeshStandardMaterial({ color: 0x0b2226, roughness: 0.5, metalness: 0.3 });
  const logamMat = new THREE.MeshStandardMaterial({ color: 0xc7d6d4, roughness: 0.18, metalness: 0.95 });
  const logamGelap = new THREE.MeshStandardMaterial({ color: 0x5f7a7e, roughness: 0.3, metalness: 0.9 });

  function kotakBulat(w, h, r, dalam, mat) {
    const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: dalam, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 4, curveSegments: 24 });
    g.center();
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
  }

  // Badan mesin
  const badan = kotakBulat(5.4, 6.6, 0.42, 3.1, badanMat); mesin.add(badan);
  // Panel atas
  const panel = kotakBulat(5.0, 1.05, 0.3, 0.28, gelapMat);
  panel.position.set(0, 2.62, 1.62); mesin.add(panel);
  // Laci deterjen kiri atas
  const laci = kotakBulat(1.25, 0.72, 0.14, 0.16, new THREE.MeshStandardMaterial({ color: 0x2b5a60, roughness: 0.45, metalness: 0.3 }));
  laci.position.set(-1.78, 2.62, 1.82); mesin.add(laci);
  const gagang = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.1), logamMat);
  gagang.position.set(-1.78, 2.42, 1.95); mesin.add(gagang);

  // LCD dengan teks mode yang bisa diganti tombol layanan
  const lcdCanvas = document.createElement('canvas'); lcdCanvas.width = 512; lcdCanvas.height = 160;
  const lcdCtx = lcdCanvas.getContext('2d');
  const lcdTex = new THREE.CanvasTexture(lcdCanvas);
  function gambarLcd(mode) {
    lcdCtx.fillStyle = '#04100f'; lcdCtx.fillRect(0, 0, 512, 160);
    lcdCtx.fillStyle = '#3f8f7d'; lcdCtx.font = '600 30px Inter, sans-serif';
    lcdCtx.fillText('MODE TERPILIH', 28, 52);
    lcdCtx.fillStyle = '#7ef0c9'; lcdCtx.font = '800 64px Archivo, sans-serif';
    lcdCtx.fillText(mode, 28, 128);
    lcdTex.needsUpdate = true;
  }
  gambarLcd('KILOAN');
  window.__amaliaLcd = gambarLcd;
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.64),
    new THREE.MeshBasicMaterial({ map: lcdTex }));
  lcd.position.set(0.05, 2.62, 1.92); mesin.add(lcd);

  // Kenop putar logam
  const kenop = new THREE.Group();
  const kenopBadan = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.34, 40), logamMat);
  kenopBadan.rotation.x = Math.PI / 2; kenop.add(kenopBadan);
  const penanda = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xd95d43, roughness: 0.4 }));
  penanda.position.set(0, 0.24, 0.2); kenop.add(penanda);
  kenop.position.set(1.95, 2.62, 1.95); mesin.add(kenop);
  // Tombol kecil dan lampu
  [-0.02, 0.34, 0.7].forEach(function (dx, i) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 24),
      i === 0 ? new THREE.MeshStandardMaterial({ color: 0x57c8bd, emissive: 0x1d7a70, roughness: 0.35 }) : logamGelap);
    t.rotation.x = Math.PI / 2; t.position.set(1.02 + dx, 2.35, 1.92); mesin.add(t);
  });

  // Drum dalam, cincin logam pintu, kaca
  const drumBelakang = new THREE.Mesh(new THREE.CircleGeometry(1.92, 56),
    new THREE.MeshStandardMaterial({ color: 0x0a2025, roughness: 0.85 }));
  drumBelakang.position.set(0, -0.55, 1.05); mesin.add(drumBelakang);
  const dindingDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.92, 0.85, 56, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x33585d, roughness: 0.55, metalness: 0.55, side: THREE.BackSide }));
  dindingDrum.rotation.x = Math.PI / 2; dindingDrum.position.set(0, -0.55, 1.45); mesin.add(dindingDrum);
  // Sirip pengangkat di dalam drum
  for (let i = 0; i < 3; i++) {
    const sirip = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.5, 0.5), logamGelap);
    const a = i * Math.PI * 2 / 3;
    sirip.position.set(Math.cos(a) * 1.62, -0.55 + Math.sin(a) * 1.62, 1.35);
    sirip.rotation.z = a + Math.PI / 2; mesin.add(sirip);
  }
  const cincin = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.3, 28, 80), logamMat);
  cincin.position.set(0, -0.55, 1.78); cincin.castShadow = true; mesin.add(cincin);
  const cincinDalam = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.1, 20, 72), logamGelap);
  cincinDalam.position.set(0, -0.55, 1.86); mesin.add(cincinDalam);
  // Engsel dan gagang pintu
  const engsel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 0.3), logamGelap);
  engsel.position.set(-2.22, -0.55, 1.72); mesin.add(engsel);
  const kaca = new THREE.Mesh(new THREE.CircleGeometry(1.82, 56),
    new THREE.MeshPhysicalMaterial({ color: 0xbfe8e2, transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0 }));
  kaca.position.set(0, -0.55, 1.94); mesin.add(kaca);

  // Pakaian 3D di dalam drum
  function kain(warna) { return new THREE.MeshStandardMaterial({ color: warna, roughness: 0.92, metalness: 0 }); }
  function extrude(shape, warna) {
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 4, curveSegments: 24 });
    g.center(); const m = new THREE.Mesh(g, kain(warna)); m.castShadow = true; return m;
  }
  function kaos(warna) {
    const s = new THREE.Shape();
    s.moveTo(-.42, 1.05); s.quadraticCurveTo(0, .72, .42, 1.05); s.lineTo(.78, .88); s.lineTo(1.28, .28);
    s.lineTo(.86, -.02); s.lineTo(.72, -1.05); s.lineTo(-.72, -1.05); s.lineTo(-.86, -.02);
    s.lineTo(-1.28, .28); s.lineTo(-.78, .88); s.closePath();
    const m = extrude(s, warna);
    const kerah = new THREE.Mesh(new THREE.TorusGeometry(.34, .07, 10, 28, Math.PI), kain(0x17383b));
    kerah.position.set(0, .92, .28); kerah.rotation.z = Math.PI; m.add(kerah); return m;
  }
  function celana(warna) {
    const s = new THREE.Shape();
    s.moveTo(-.72, 1.1); s.lineTo(.72, 1.1); s.lineTo(.86, -1.1); s.lineTo(.28, -1.1); s.lineTo(0, -.15);
    s.lineTo(-.28, -1.1); s.lineTo(-.86, -1.1); s.closePath();
    const m = extrude(s, warna);
    const ban = new THREE.Mesh(new THREE.BoxGeometry(1.5, .24, .56), kain(0x17383b));
    ban.position.set(0, 1.02, 0); m.add(ban); return m;
  }
  function gaun(warna) {
    const s = new THREE.Shape();
    s.moveTo(-.34, 1.15); s.quadraticCurveTo(0, .9, .34, 1.15); s.lineTo(.5, .25);
    s.quadraticCurveTo(1.05, -.7, 1.18, -1.12); s.lineTo(-1.18, -1.12);
    s.quadraticCurveTo(-1.05, -.7, -.5, .25); s.closePath();
    return extrude(s, warna);
  }
  function handuk(warna) {
    const g = new THREE.PlaneGeometry(1.9, 1.35, 28, 18); const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, Math.sin(x * 3.1) * .16 + Math.cos(y * 4.2) * .1);
    }
    g.computeVertexNormals();
    return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: warna, roughness: .95, side: THREE.DoubleSide }));
  }
  function kaosKaki(warna) {
    const s = new THREE.Shape();
    s.moveTo(-.3, 1); s.lineTo(.34, 1); s.lineTo(.34, -.25); s.quadraticCurveTo(.95, -.55, .9, -1);
    s.quadraticCurveTo(.86, -1.38, .3, -1.34); s.lineTo(-.3, -1.05); s.closePath();
    return extrude(s, warna);
  }
  const potong = [
    { m: kaos(0xf2e8d2), r: 1.02, a: .4, s: .78 },
    { m: celana(0x2f9d92), r: 1.06, a: 1.75, s: .74 },
    { m: gaun(0xe0a83c), r: .98, a: 3.0, s: .76 },
    { m: kaos(0xb3402e), r: 1.08, a: 4.25, s: .68 },
    { m: handuk(0x7d9fc4), r: .95, a: 5.45, s: .8 },
    { m: kaosKaki(0xf7f0dc), r: .38, a: 2.4, s: .52 }
  ];
  potong.forEach(function (p, i) { p.m.scale.setScalar(p.s); p.fase = i * 1.37; mesin.add(p.m); });
  const busa = new THREE.Group();
  for (let i = 0; i < 46; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(.045 + Math.random() * .085, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xeaf7f2, roughness: .25, transparent: true, opacity: .75 }));
    const a = Math.random() * Math.PI * 2, rr = .55 + Math.random() * 1.2;
    b.position.set(Math.cos(a) * rr, -0.55 + Math.sin(a) * rr, 1.25 + Math.random() * .55);
    busa.add(b);
  }
  mesin.add(busa);
  // Merek di bawah pintu
  const merekCanvas = document.createElement('canvas'); merekCanvas.width = 640; merekCanvas.height = 150;
  const mc = merekCanvas.getContext('2d');
  mc.fillStyle = '#f4ecd9'; mc.textAlign = 'center'; mc.font = '800 62px Archivo, sans-serif';
  mc.fillText('A M A L I A', 320, 62);
  mc.fillStyle = '#b9cdc9'; mc.font = '500 34px Inter, sans-serif';
  mc.fillText('CUCI KERING LIPAT', 320, 122);
  const merek = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.56),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(merekCanvas), transparent: true }));
  merek.position.set(0, -3.06, 1.74); mesin.add(merek);
  // Kaki mesin dan bayangan lantai
  [-2.15, 2.15].forEach(function (x) {
    const kaki = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.34, 24), gelapMat);
    kaki.position.set(x, -3.42, 0.9); mesin.add(kaki);
  });
  const lantai = new THREE.Mesh(new THREE.CircleGeometry(4.4, 48),
    new THREE.ShadowMaterial({ opacity: 0.34 }));
  lantai.rotation.x = -Math.PI / 2; lantai.position.y = -3.62; lantai.receiveShadow = true; scene.add(lantai);

  mesin.rotation.y = -0.16;
  let targetY = -0.16, targetX = 0;
  wadah.addEventListener('pointermove', function (e) {
    const r = wadah.getBoundingClientRect();
    targetY = -0.16 + ((e.clientX - r.left) / r.width - .5) * .38;
    targetX = ((e.clientY - r.top) / r.height - .5) * .14;
  });
  wadah.addEventListener('pointerleave', function () { targetY = -0.16; targetX = 0; });

  function ukuran() {
    const w = canvas.clientWidth || 460, h = canvas.clientHeight || 600;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(ukuran).observe(canvas); ukuran();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let terlihat = true, mulai = performance.now(), frameAwal = false;
  new IntersectionObserver(function (es) { terlihat = es[0].isIntersecting; }).observe(canvas);
  function gambar(t) {
    const detik = (t - mulai) / 1000, putar = detik * (Math.PI * 2 / 27);
    potong.forEach(function (p) {
      const a = p.a + putar;
      p.m.position.set(Math.cos(a) * p.r, -0.55 + Math.sin(a) * p.r, 1.42 + Math.sin(detik * .7 + p.fase) * .22);
      p.m.rotation.set(Math.sin(detik * .55 + p.fase) * .5, Math.cos(detik * .48 + p.fase) * .6,
        a + Math.PI / 2 + Math.sin(detik * .4 + p.fase) * .32);
    });
    busa.rotation.z = putar * .85;
    busa.position.y = 0.55 * (1 - Math.cos(putar * .85)) * 0 + Math.sin(detik * .8) * .04;
    kenop.rotation.z = Math.sin(detik * .35) * .5;
    mesin.rotation.y += (targetY - mesin.rotation.y) * .045;
    mesin.rotation.x += (targetX - mesin.rotation.x) * .045;
    mesin.position.y = Math.sin(detik * .9) * .045;
    renderer.render(scene, camera);
    if (!frameAwal) { frameAwal = true; wadah.classList.add('tiga-d'); }
  }
  if (reduce) { gambar(performance.now() + 4000); }
  else { (function loop(t) { if (terlihat) gambar(t); requestAnimationFrame(loop); })(performance.now()); }
} catch (e) { /* fallback CSS tetap tampil */ }
