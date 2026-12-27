/**
 * Denah lantai 3A AW Auto Cars, versi high poly.
 *
 * Isi denah sama seperti denah lama: tujuh petak lot 55, 59, 60i, 61, 62, 85,
 * dan 97 sampai 99, ketuk petak menyaring katalog, label HTML melayang.
 * Bedanya mobilnya sekarang detail tinggi semua:
 * - Lot 59 memakai model asli Lexus LX600 (model/v2/lx600).
 * - Lot 60i memakai model asli Evoque dan BMW X5 (model/v2/evoque, model/v2/bmwx5).
 * - Sembilan mobil lain dibangun prosedural detail di berkas ini: bodi extrude
 *   berbevel, kaca, velg jari jari, lampu, grille, spion, handle, trim krom,
 *   rel atap, bak double cabin, dan lain lain. Bukan kotak low poly lagi.
 * Model v2 tanpa meshopt dan tanpa Draco, tekstur berkas same-origin terpisah,
 * jadi aman di CSP webgampang.com yang memblokir wasm dan blob.
 *
 * Cara pakai dari koordinator (muat malas, sama seperti denah lama):
 *
 *   const wadah = document.getElementById('denah3d');
 *   wadah.innerHTML = '<canvas></canvas><div class="denah-label"></div>' +
 *     '<span class="denah3d-petunjuk">Seret untuk memutar denah, ketuk petak untuk menyaring stok</span>';
 *   const { initDenahHighPoly } = await import('./assets/denah3d.js?v=...');
 *   const denah = initDenahHighPoly(
 *     wadah.querySelector('canvas'),
 *     wadah.querySelector('.denah-label'),
 *     (kelompok, lot) => {
 *       document.querySelectorAll('.lot[data-kelompok]').forEach(el =>
 *         el.classList.toggle('aktif', el.dataset.kelompok === kelompok));
 *       dispatchEvent(new CustomEvent('aw-kelompok', { detail: kelompok }));
 *     });
 *   denah.siap.then(() => wadah.closest('.denah').classList.add('mode3d'));
 * Opsi ketiga yang berguna: { versiModel: '20261226c' } supaya URL model sama
 * dengan penampil detail dan cache peramban berbagi, { intro: false },
 * { pikselMaks: 1.5 }. Peringatan: wadah.innerHTML di atas menghapus petunjuk
 * lama, jadi petunjuk dimasukkan lagi seperti contoh. Lebih aman koordinator
 * menyiapkan canvas dan .denah-label langsung di HTML sejak awal.
 *
 * Syarat CSS: .denah3d position relative, canvas display block width/height 100%,
 * .denah-label position absolute inset 0, pointer-events none, dan tombol
 * .lot-label di dalamnya pointer-events auto. Kelas label sama seperti denah
 * lama, jadi CSS .lot-label yang sudah ada tetap berlaku.
 *
 * kelompok yang dikirim ke onPilihLot sama persis seperti denah lama:
 * 'mpv', 'suv', 'sedan', 'dcab', 'semua'.
 */

import * as THREE from './three.module.min.js';
import { GLTFLoader } from './gltf-loader.js';

/* Data lot sama persis dengan denah lama di index.html. */
export const LOTS_DENAH = [
  { no: 'Lot 55', nama: 'MPV premium', kelompok: 'mpv', x: -8.7, z: -4.1, lebar: 5.2,
    mobil: [
      { warna: 0xf2f0ea, jenis: 'mpv', geser: -1.25 },
      { warna: 0xe8e6e0, jenis: 'mpv', geser: 1.25 }
    ] },
  { no: 'Lot 59', nama: 'SUV', kelompok: 'suv', x: -2.9, z: -4.1, lebar: 5.2,
    mobil: [{ warna: 0x14161a, jenis: 'suv', geser: 0, model: 'lx600', panjang: 3.62 }] },
  { no: 'Lot 60i', nama: 'SUV', kelompok: 'suv', x: 2.9, z: -4.1, lebar: 5.2,
    mobil: [
      { warna: 0xf2f0ea, jenis: 'suv', geser: -1.25, model: 'evoque', panjang: 3.3 },
      { warna: 0xe9e7e1, jenis: 'suv', geser: 1.25, model: 'bmwx5', panjang: 3.48 }
    ] },
  { no: 'Lot 61', nama: 'Sedan', kelompok: 'sedan', x: 8.7, z: -4.1, lebar: 5.2,
    mobil: [{ warna: 0x14161a, jenis: 'sedan', geser: 0 }] },
  { no: 'Lot 62', nama: 'Double cabin', kelompok: 'dcab', x: -7.6, z: 4.1, lebar: 7,
    mobil: [{ warna: 0xd9a441, jenis: 'dcab', geser: 0 }] },
  { no: 'Lot 85', nama: 'SUV', kelompok: 'suv', x: 0, z: 4.1, lebar: 7,
    mobil: [
      { warna: 0x1b1e24, jenis: 'suv', geser: -1.7 },
      { warna: 0x23262c, jenis: 'suv', geser: 1.7 }
    ] },
  { no: 'Lot 97 sampai 99', nama: 'Semua unit', kelompok: 'semua', x: 7.6, z: 4.1, lebar: 7,
    mobil: [
      { warna: 0xf2f0ea, jenis: 'suv', geser: -2.1 },
      { warna: 0x14161a, jenis: 'sedan', geser: 0 },
      { warna: 0xd9a441, jenis: 'dcab', geser: 2.1 }
    ] }
];

const DALAM_PETAK = 4.6;

/* ------------------------------------------------------------------ */
/* Penggabung geometri: banyak detail kecil digabung per bahan, jadi   */
/* satu mobil prosedural hanya belasan mesh, bukan ratusan.            */
/* ------------------------------------------------------------------ */

function matriks(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Matrix4();
  m.compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz)
  );
  return m;
}

class Pengumpul {
  constructor() { this.perBahan = new Map(); }
  tambah(geo, bahan, m) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (m) g.applyMatrix4(m);
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    if (!this.perBahan.has(bahan)) this.perBahan.set(bahan, []);
    this.perBahan.get(bahan).push(g);
    return this;
  }
  bangun() {
    const hasil = {};
    for (const [bahan, daftar] of this.perBahan) {
      let total = 0;
      for (const g of daftar) total += g.attributes.position.count;
      const pos = new Float32Array(total * 3);
      const nor = new Float32Array(total * 3);
      const uv = new Float32Array(total * 2);
      let o = 0;
      for (const g of daftar) {
        pos.set(g.attributes.position.array, o * 3);
        nor.set(g.attributes.normal.array, o * 3);
        uv.set(g.attributes.uv.array, o * 2);
        o += g.attributes.position.count;
        g.dispose();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.computeBoundingSphere();
      hasil[bahan] = geo;
    }
    return hasil;
  }
}

/* Panel membulat menghadap depan atau belakang: lebar di sumbu z,
   tinggi di sumbu y, tebal di sumbu x. */
function panel(lebar, tinggi, tebal, r) {
  const s = new THREE.Shape();
  const w = lebar / 2, h = tinggi / 2;
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(tebal - 0.03, 0.01), bevelEnabled: true,
    bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 12
  });
  geo.translate(0, 0, -tebal / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

function garis(p, titik, r, bahan, tertutup = false, segmen = 28) {
  const kurva = new THREE.CatmullRomCurve3(
    titik.map(t => new THREE.Vector3(t[0], t[1], t[2])), tertutup, 'catmullrom', 0.08);
  p.tambah(new THREE.TubeGeometry(kurva, segmen, r, 8, tertutup), bahan);
}

/* ------------------------------------------------------------------ */
/* Mobil prosedural detail tinggi. Sumbu lokal: +x hidung, y atas,     */
/* z samping. Template geometri per jenis dipakai ulang semua mobil.   */
/* ------------------------------------------------------------------ */

const UKURAN = {
  mpv:   { L: 3.55, W: 1.52, belt: 0.94, atap: 1.44, hidung: 0.70, kap: 0.98,
           kacaDepan: 1.02, atapDepan: 0.52, atapBelakang: -1.28, kacaBelakang: -1.62,
           rodaX: 1.18, rodaR: 0.40, lengkungR: 0.49 },
  suv:   { L: 3.45, W: 1.54, belt: 0.96, atap: 1.38, hidung: 0.74, kap: 1.00,
           kacaDepan: 0.86, atapDepan: 0.34, atapBelakang: -1.02, kacaBelakang: -1.52,
           rodaX: 1.12, rodaR: 0.41, lengkungR: 0.50 },
  sedan: { L: 3.55, W: 1.50, belt: 0.82, atap: 1.18, hidung: 0.62, kap: 0.84,
           kacaDepan: 0.92, atapDepan: 0.30, atapBelakang: -0.72, kacaBelakang: -1.48,
           rodaX: 1.16, rodaR: 0.36, lengkungR: 0.44 },
  dcab:  { L: 3.60, W: 1.54, belt: 0.96, atap: 1.38, hidung: 0.76, kap: 1.02,
           kacaDepan: 0.88, atapDepan: 0.36, atapBelakang: -0.52, kacaBelakang: -0.66,
           rodaX: 1.16, rodaR: 0.41, lengkungR: 0.50 }
};

function profilBodi(u, jenis) {
  const s = new THREE.Shape();
  const d = u.L / 2, b = -u.L / 2;
  s.moveTo(b + 0.10, 0.17);
  s.quadraticCurveTo(b - 0.02, 0.34, b, u.belt - 0.16);
  s.quadraticCurveTo(b + 0.02, u.belt, b + 0.34, u.belt + 0.01);
  if (jenis === 'dcab') {
    s.lineTo(u.kacaBelakang - 0.04, u.belt + 0.01);
    s.lineTo(u.kacaDepan, u.kap);
  } else {
    s.quadraticCurveTo(0, u.belt + 0.03, u.kacaDepan, u.kap);
  }
  s.quadraticCurveTo(d - 0.42, u.kap - 0.05, d - 0.10, u.hidung);
  s.quadraticCurveTo(d + 0.03, u.hidung - 0.14, d, 0.40);
  s.quadraticCurveTo(d - 0.04, 0.22, d - 0.30, 0.17);
  s.lineTo(b + 0.10, 0.17);
  return s;
}

function profilKaca(u) {
  const s = new THREE.Shape();
  s.moveTo(u.kacaDepan, u.belt - 0.03);
  s.quadraticCurveTo(u.kacaDepan - 0.28, u.atap - 0.10, u.atapDepan, u.atap - 0.015);
  s.lineTo(u.atapBelakang, u.atap - 0.015);
  s.quadraticCurveTo(u.atapBelakang - 0.30, u.atap - 0.12, u.kacaBelakang, u.belt - 0.03);
  s.lineTo(u.kacaDepan, u.belt - 0.03);
  return s;
}

function extrudeProfil(bentuk, lebarTotal, bevelT, bevelS) {
  const geo = new THREE.ExtrudeGeometry(bentuk, {
    depth: lebarTotal - bevelT * 2, bevelEnabled: true,
    bevelThickness: bevelT, bevelSize: bevelS, bevelSegments: 4, curveSegments: 20
  });
  geo.translate(0, 0, -(lebarTotal - bevelT * 2) / 2);
  return geo;
}

function roda(p, u, cx, cz) {
  const arah = Math.sign(cz);
  const R = u.rodaR, rimR = R * 0.58, cy = R;
  // Ban dan dinding samping
  p.tambah(new THREE.TorusGeometry(R - 0.105, 0.105, 16, 40), 'ban', matriks(cx, cy, cz));
  p.tambah(new THREE.CylinderGeometry(R - 0.085, R - 0.085, 0.19, 36), 'ban',
    matriks(cx, cy, cz, Math.PI / 2));
  // Alur ban: cincin tipis berulang di tapak
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    p.tambah(new THREE.BoxGeometry(0.035, 0.018, 0.20), 'hitam',
      matriks(cx + Math.cos(a) * (R - 0.004), cy + Math.sin(a) * (R - 0.004), cz, 0, 0, a + Math.PI / 2));
  }
  // Cakram rem dan kaliper
  p.tambah(new THREE.CylinderGeometry(rimR - 0.03, rimR - 0.03, 0.028, 32), 'perak',
    matriks(cx, cy, cz + arah * 0.045, Math.PI / 2));
  p.tambah(new THREE.BoxGeometry(0.07, 0.13, 0.05), 'merah',
    matriks(cx - rimR * 0.55, cy + rimR * 0.45, cz + arah * 0.07, 0, 0, 0.5));
  // Pelek: bibir, jari jari ganda, hub, baut
  const zLuar = cz + arah * 0.095;
  p.tambah(new THREE.TorusGeometry(rimR, 0.024, 10, 40), 'perak', matriks(cx, cy, zLuar));
  p.tambah(new THREE.CylinderGeometry(rimR, rimR, 0.13, 36, 1, true), 'hitamGloss',
    matriks(cx, cy, cz, Math.PI / 2));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + (i % 2 ? 0.10 : -0.10);
    const panjang = rimR - 0.02;
    p.tambah(new THREE.BoxGeometry(0.042, panjang, 0.038), 'perak',
      matriks(cx + Math.cos(a) * panjang / 2, cy + Math.sin(a) * panjang / 2, zLuar, 0, 0, a - Math.PI / 2));
  }
  p.tambah(new THREE.CylinderGeometry(0.068, 0.068, 0.055, 28), 'perak',
    matriks(cx, cy, zLuar, Math.PI / 2));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    p.tambah(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 10), 'hitamGloss',
      matriks(cx + Math.cos(a) * 0.04, cy + Math.sin(a) * 0.04, zLuar + arah * 0.03, Math.PI / 2));
  }
}

function bangunTemplate(jenis) {
  const u = UKURAN[jenis];
  const p = new Pengumpul();
  const d = u.L / 2, b = -u.L / 2, sisi = u.W / 2;
  const lebarKaca = u.W - 0.26, sisiKaca = lebarKaca / 2;

  // Bodi bawah dan rumah kaca
  p.tambah(extrudeProfil(profilBodi(u, jenis), u.W, 0.085, 0.06), 'cat');
  p.tambah(extrudeProfil(profilKaca(u), lebarKaca, 0.06, 0.045), 'kaca');

  // Panel atap sewarna bodi di atas kaca
  const atapBentuk = new THREE.Shape();
  atapBentuk.moveTo(u.atapDepan + 0.16, u.atap - 0.075);
  atapBentuk.quadraticCurveTo(u.atapDepan + 0.05, u.atap + 0.015, u.atapDepan - 0.10, u.atap + 0.02);
  atapBentuk.lineTo(u.atapBelakang + 0.08, u.atap + 0.02);
  atapBentuk.quadraticCurveTo(u.atapBelakang - 0.10, u.atap + 0.01, u.atapBelakang - 0.16, u.atap - 0.075);
  atapBentuk.lineTo(u.atapDepan + 0.16, u.atap - 0.075);
  p.tambah(extrudeProfil(atapBentuk, lebarKaca + 0.06, 0.05, 0.035), 'cat');

  // Sunroof kaca gelap
  if (jenis !== 'dcab') {
    p.tambah(new THREE.SphereGeometry(1, 28, 14), 'kaca',
      matriks((u.atapDepan + u.atapBelakang) / 2, u.atap + 0.028, 0, 0, 0, 0,
        (u.atapDepan - u.atapBelakang - 0.35) / 2, 0.022, 0.39));
  }

  for (const s of [1, -1]) {
    const z = s * sisi, zK = s * sisiKaca;
    // Lengkung roda: bidang gelap dan flare
    const dy = 0.15 - u.rodaR;
    const aKanan = Math.asin(Math.max(-0.95, dy / u.lengkungR));
    const lengkung = new THREE.Shape();
    lengkung.moveTo(Math.cos(aKanan) * u.lengkungR, Math.sin(aKanan) * u.lengkungR);
    lengkung.absarc(0, 0, u.lengkungR, aKanan, Math.PI - aKanan, false);
    lengkung.closePath();
    for (const cx of [u.rodaX, -u.rodaX]) {
      p.tambah(new THREE.ShapeGeometry(lengkung, 24), 'hitam',
        matriks(cx, u.rodaR, z + s * 0.004, 0, s > 0 ? 0 : Math.PI));
      p.tambah(new THREE.TorusGeometry(u.lengkungR, jenis === 'sedan' || jenis === 'mpv' ? 0.028 : 0.042, 10, 32, Math.PI),
        jenis === 'sedan' || jenis === 'mpv' ? 'cat' : 'hitam',
        matriks(cx, u.rodaR, z + s * 0.012));
      roda(p, u, cx, s * (sisi - 0.105));
    }
    // Garis bahu krom, garis pintu, handle
    garis(p, [
      [d - 0.28, u.belt - 0.20, z + s * 0.008],
      [0.35, u.belt - 0.16, z + s * 0.012],
      [-0.65, u.belt - 0.15, z + s * 0.012],
      [b + 0.22, u.belt - 0.18, z + s * 0.008]
    ], 0.011, 'krom');
    const pintuX = jenis === 'dcab' ? [0.42, -0.28] : [0.38, -0.52];
    for (const px of pintuX) {
      garis(p, [[px, u.belt - 0.04, z + s * 0.006], [px - 0.02, 0.55, z + s * 0.010], [px - 0.03, 0.30, z + s * 0.006]],
        0.0075, 'hitam', false, 16);
      p.tambah(new THREE.CapsuleGeometry(0.016, 0.13, 4, 10), 'krom',
        matriks(px - 0.17, u.belt - 0.13, z + s * 0.018, 0, 0, Math.PI / 2));
    }
    if (jenis === 'mpv') {
      // Rel pintu geser
      garis(p, [[-0.55, u.belt - 0.10, z + s * 0.008], [-1.15, u.belt - 0.10, z + s * 0.010], [b + 0.18, u.belt - 0.12, z + s * 0.006]],
        0.009, 'hitam', false, 20);
    }
    // Rocker panel dan pijakan samping double cabin
    p.tambah(new THREE.BoxGeometry(u.rodaX * 2 - u.lengkungR * 1.55, 0.11, 0.045),
      jenis === 'suv' || jenis === 'dcab' ? 'hitam' : 'cat', matriks(0, 0.20, z + s * 0.008));
    if (jenis === 'dcab') {
      p.tambah(new THREE.BoxGeometry(1.55, 0.045, 0.17), 'hitam', matriks(0.08, 0.24, z + s * 0.07));
      p.tambah(new THREE.BoxGeometry(0.30, 0.30, 0.03), 'hitam', matriks(-u.rodaX - 0.44, 0.24, z - s * 0.05));
    }
    // Trim krom jendela dan pilar
    garis(p, [
      [u.kacaDepan - 0.06, u.belt + 0.01, zK + s * 0.01],
      [u.atapDepan + 0.02, u.atap - 0.07, zK + s * 0.012],
      [u.atapBelakang - 0.02, u.atap - 0.07, zK + s * 0.012],
      [u.kacaBelakang + 0.10, u.belt + 0.01, zK + s * 0.01]
    ], 0.012, 'krom');
    const pilarX = jenis === 'dcab' ? [0.02] : [0.02, -0.72];
    for (const px of pilarX) {
      if (px < u.kacaBelakang + 0.25) continue;
      p.tambah(new THREE.BoxGeometry(0.055, u.atap - u.belt - 0.04, 0.03), 'hitamGloss',
        matriks(px, (u.atap + u.belt) / 2, zK + s * 0.012, 0, 0, px === 0.02 ? 0.05 : -0.12));
    }
    // Spion: tangkai, rumah, kaca
    const mx = u.kacaDepan - 0.16, my = u.belt + 0.13;
    garis(p, [[mx + 0.05, my - 0.08, z - s * 0.05], [mx, my - 0.03, z + s * 0.07]], 0.02, 'cat', false, 10);
    p.tambah(new THREE.SphereGeometry(1, 24, 16), 'cat',
      matriks(mx - 0.02, my, z + s * 0.13, 0, 0, 0, 0.115, 0.072, 0.058));
    p.tambah(new THREE.CircleGeometry(0.052, 20), 'kaca',
      matriks(mx - 0.125, my, z + s * 0.13, 0, -Math.PI / 2, 0, 1, 1.25, 1));
    // Rel atap
    if (jenis === 'suv' || jenis === 'mpv') {
      garis(p, [
        [u.atapDepan - 0.02, u.atap + 0.055, s * (sisiKaca - 0.07)],
        [(u.atapDepan + u.atapBelakang) / 2, u.atap + 0.075, s * (sisiKaca - 0.07)],
        [u.atapBelakang + 0.04, u.atap + 0.055, s * (sisiKaca - 0.07)]
      ], 0.018, 'perak');
      for (const fx of [u.atapDepan - 0.08, u.atapBelakang + 0.10]) {
        p.tambah(new THREE.BoxGeometry(0.07, 0.05, 0.045), 'hitam',
          matriks(fx, u.atap + 0.03, s * (sisiKaca - 0.07)));
      }
    }
  }

  /* Depan */
  const grilleT = jenis === 'mpv' ? 0.46 : jenis === 'dcab' ? 0.36 : 0.28;
  const grilleY = jenis === 'mpv' ? 0.62 : 0.60;
  p.tambah(panel(u.W * 0.54, grilleT, 0.07, 0.07), 'hitamGloss', matriks(d + 0.015, grilleY, 0));
  const bilah = jenis === 'mpv' ? 7 : 4;
  for (let i = 0; i < bilah; i++) {
    const yy = grilleY - grilleT / 2 + 0.05 + (i * (grilleT - 0.10)) / Math.max(bilah - 1, 1);
    if (jenis === 'mpv') {
      p.tambah(new THREE.BoxGeometry(0.025, grilleT - 0.06, 0.028), 'krom',
        matriks(d + 0.055, grilleY, -u.W * 0.22 + i * (u.W * 0.44 / (bilah - 1))));
    } else {
      p.tambah(new THREE.BoxGeometry(0.025, 0.026, u.W * 0.48), 'krom', matriks(d + 0.055, yy, 0));
    }
  }
  p.tambah(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24), 'krom',
    matriks(d + 0.065, grilleY + grilleT * 0.22, 0, 0, 0, Math.PI / 2));
  for (const s of [1, -1]) {
    // Lampu depan dan DRL
    p.tambah(new THREE.SphereGeometry(1, 24, 16), 'lampuDepan',
      matriks(d - 0.06, u.belt - 0.17, s * u.W * 0.345, 0, s * -0.35, 0, 0.17, 0.068, 0.235));
    garis(p, [
      [d + 0.045, u.belt - 0.13, s * u.W * 0.20],
      [d + 0.055, u.belt - 0.12, s * u.W * 0.36],
      [d - 0.10, u.belt - 0.14, s * (sisi - 0.03)]
    ], 0.013, 'lampuDepan', false, 20);
    // Lampu kabut
    p.tambah(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20), 'lampuDepan',
      matriks(d + 0.02, 0.34, s * u.W * 0.36, 0, 0, Math.PI / 2));
  }
  p.tambah(panel(u.W * 0.74, 0.17, 0.06, 0.05), 'hitam', matriks(d - 0.01, 0.31, 0));
  if (jenis === 'suv' || jenis === 'dcab') {
    p.tambah(new THREE.BoxGeometry(0.20, 0.035, u.W * 0.56), 'perak', matriks(d - 0.05, 0.20, 0, 0, 0, -0.35));
  }
  p.tambah(panel(0.36, 0.115, 0.025, 0.02), 'plat', matriks(d + 0.045, 0.42, 0));

  /* Belakang */
  p.tambah(panel(u.W * 0.80, 0.075, 0.05, 0.03), 'lampuBelakang', matriks(b - 0.015, u.belt - 0.13, 0));
  p.tambah(new THREE.BoxGeometry(0.025, 0.028, u.W * 0.80), 'krom', matriks(b - 0.03, u.belt - 0.045, 0));
  p.tambah(panel(0.36, 0.115, 0.025, 0.02), 'plat', matriks(b - 0.04, 0.52, 0));
  p.tambah(panel(u.W * 0.78, 0.20, 0.06, 0.05), 'hitam', matriks(b + 0.01, 0.30, 0));
  const knalpotZ = jenis === 'dcab' ? [0.42] : [0.40, -0.40];
  for (const kz of knalpotZ) {
    p.tambah(new THREE.CylinderGeometry(0.042, 0.046, 0.16, 20), 'krom',
      matriks(b - 0.05, 0.24, kz, 0, 0, Math.PI / 2));
    p.tambah(new THREE.CircleGeometry(0.034, 20), 'hitam', matriks(b - 0.132, 0.24, kz, 0, -Math.PI / 2));
  }
  // Spoiler dan antena sirip
  if (jenis !== 'dcab') {
    p.tambah(new THREE.BoxGeometry(0.30, 0.035, lebarKaca * 0.92), 'cat',
      matriks(u.atapBelakang - 0.16, u.atap + 0.015, 0, 0, 0, jenis === 'sedan' ? 0.18 : 0.10));
  }
  p.tambah(new THREE.ConeGeometry(0.045, 0.11, 16), 'cat',
    matriks(u.atapBelakang + 0.18, u.atap + 0.07, 0, 0, 0, -0.5, 1.6, 1, 0.55));
  // Wiper depan dan belakang
  for (const s of [1, -1]) {
    p.tambah(new THREE.BoxGeometry(0.42, 0.014, 0.022), 'hitam',
      matriks(u.kacaDepan - 0.13, u.belt + 0.10, s * 0.30, 0, s * 0.25, 0.72));
  }
  if (jenis === 'suv' || jenis === 'mpv') {
    p.tambah(new THREE.BoxGeometry(0.34, 0.014, 0.022), 'hitam',
      matriks(u.kacaBelakang + 0.14, u.belt + 0.16, 0.12, 0, 0.2, -0.85));
  }

  /* Bak double cabin */
  if (jenis === 'dcab') {
    const bakDepan = u.kacaBelakang - 0.03, bakTengah = (bakDepan + b) / 2, bakPanjang = bakDepan - b;
    p.tambah(new THREE.BoxGeometry(bakPanjang - 0.06, 0.04, u.W - 0.22), 'hitam',
      matriks(bakTengah, u.belt - 0.20, 0));
    for (let i = 0; i < 6; i++) {
      p.tambah(new THREE.BoxGeometry(bakPanjang - 0.12, 0.018, 0.045), 'hitamGloss',
        matriks(bakTengah, u.belt - 0.175, -0.5 + i * 0.2));
    }
    for (const s of [1, -1]) {
      p.tambah(new THREE.BoxGeometry(bakPanjang, 0.36, 0.07), 'cat',
        matriks(bakTengah, u.belt - 0.02, s * (sisi - 0.075)));
      garis(p, [[bakDepan - 0.03, u.belt + 0.17, s * (sisi - 0.075)],
                [b + 0.06, u.belt + 0.17, s * (sisi - 0.075)]], 0.028, 'hitam', false, 8);
      // Roll bar
      garis(p, [
        [bakDepan - 0.16, u.belt + 0.10, s * (sisi - 0.14)],
        [bakDepan - 0.20, u.atap - 0.04, s * (sisi - 0.16)],
        [bakDepan - 0.42, u.atap - 0.02, s * (sisi - 0.16)]
      ], 0.032, 'hitamGloss', false, 20);
    }
    garis(p, [[bakDepan - 0.42, u.atap - 0.02, -(sisi - 0.16)],
              [bakDepan - 0.42, u.atap - 0.02, sisi - 0.16]], 0.032, 'hitamGloss', false, 8);
    p.tambah(new THREE.BoxGeometry(0.06, 0.36, u.W - 0.16), 'cat', matriks(b + 0.05, u.belt - 0.02, 0));
    p.tambah(new THREE.CapsuleGeometry(0.018, 0.20, 4, 10), 'hitamGloss',
      matriks(b + 0.005, u.belt + 0.08, 0, Math.PI / 2));
  }

  return p.bangun();
}

const templateCache = new Map();

/* Jumlah segitiga mobil prosedural per jenis dan bahan, untuk audit bobot. */
export function statistikTemplate() {
  const hasil = {};
  for (const jenis of Object.keys(UKURAN)) {
    hasil[jenis] = {};
    let total = 0;
    for (const [bahan, geo] of Object.entries(template(jenis))) {
      const n = geo.attributes.position.count / 3;
      hasil[jenis][bahan] = n;
      total += n;
    }
    hasil[jenis].total = total;
  }
  return hasil;
}
function template(jenis) {
  if (!templateCache.has(jenis)) templateCache.set(jenis, bangunTemplate(jenis));
  return templateCache.get(jenis);
}

function bahanBersama() {
  return {
    kaca: new THREE.MeshPhysicalMaterial({
      color: 0x101922, roughness: 0.06, metalness: 0.35, clearcoat: 1,
      clearcoatRoughness: 0.05, envMapIntensity: 1.6 }),
    hitam: new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.82, metalness: 0.08 }),
    hitamGloss: new THREE.MeshPhysicalMaterial({
      color: 0x0c0e12, roughness: 0.22, metalness: 0.25, clearcoat: 0.8, envMapIntensity: 1.2 }),
    krom: new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.12, metalness: 1, envMapIntensity: 1.5 }),
    perak: new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.28, metalness: 0.95, envMapIntensity: 1.3 }),
    ban: new THREE.MeshStandardMaterial({ color: 0x0a0b0d, roughness: 0.96, metalness: 0 }),
    lampuDepan: new THREE.MeshPhysicalMaterial({
      color: 0xdfeaf2, roughness: 0.08, metalness: 0.1, clearcoat: 1,
      emissive: 0xbfd9e8, emissiveIntensity: 0.55, envMapIntensity: 1.6 }),
    lampuBelakang: new THREE.MeshPhysicalMaterial({
      color: 0x7d0d14, roughness: 0.15, clearcoat: 1,
      emissive: 0xb01018, emissiveIntensity: 0.5, envMapIntensity: 1.2 }),
    merah: new THREE.MeshStandardMaterial({ color: 0xb01a20, roughness: 0.4, metalness: 0.2 }),
    plat: new THREE.MeshStandardMaterial({ color: 0xe9ebee, roughness: 0.5, metalness: 0.05 })
  };
}

function mobilProsedural(jenis, warna, bahan) {
  const grup = new THREE.Group();
  const cat = new THREE.MeshPhysicalMaterial({
    color: warna, roughness: 0.30, metalness: 0.12, clearcoat: 1,
    clearcoatRoughness: 0.07, envMapIntensity: 1.25 });
  grup.userData.cat = cat;
  for (const [kunci, geo] of Object.entries(template(jenis))) {
    const mesh = new THREE.Mesh(geo, kunci === 'cat' ? cat : bahan[kunci]);
    mesh.frustumCulled = false;
    grup.add(mesh);
  }
  return grup;
}

/* ------------------------------------------------------------------ */
/* Model asli v2. Hidung model menghadap +z dan panjang di sumbu z,    */
/* terverifikasi dari tangkapan uji 27 Des 2026.                       */
/* ------------------------------------------------------------------ */

async function muatModelV2(nama, panjangTarget, basis, renderer, versi) {
  const url = new URL(`../model/v2/${nama}/${nama}.gltf`, basis).href + (versi ? '?v=' + versi : '');
  const hasil = await new GLTFLoader().loadAsync(url);
  const model = hasil.scene;
  // Buang bidang tanah tak terlihat bawaan model, misalnya di Evoque,
  // supaya kotak batas hanya mengukur mobilnya.
  const kotakTotal = new THREE.Box3().setFromObject(model);
  const ukuranTotal = kotakTotal.getSize(new THREE.Vector3());
  const buang = [];
  model.traverse(o => {
    if (!o.isMesh) return;
    const k = new THREE.Box3().setFromObject(o);
    const u = k.getSize(new THREE.Vector3());
    const tapak = u.x * u.z, tapakTotal = ukuranTotal.x * ukuranTotal.z;
    if (u.y <= Math.max(ukuranTotal.y * 0.01, 1e-6) && tapak > tapakTotal * 0.45) buang.push(o);
  });
  for (const o of buang) o.removeFromParent();

  const kotak = new THREE.Box3().setFromObject(model);
  const ukuran = kotak.getSize(new THREE.Vector3());
  const tengah = kotak.getCenter(new THREE.Vector3());
  const skala = panjangTarget / ukuran.z;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  model.traverse(o => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const daftar = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of daftar) {
      if ('envMapIntensity' in m) m.envMapIntensity = 1.15;
      // Transmission memaksa Three menggambar seluruh adegan dua kali per
      // bingkai. Dari jarak denah bedanya tidak terlihat, jadi dimatikan.
      if ('transmission' in m && m.transmission > 0) { m.transmission = 0; m.thickness = 0; }
      for (const kunci of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) {
        if (m[kunci]) m[kunci].anisotropy = aniso;
      }
    }
  });
  const dalam = new THREE.Group();
  dalam.rotation.y = Math.PI / 2; // hidung +z menjadi +x, sama seperti mobil prosedural
  dalam.scale.setScalar(skala);
  model.position.set(-tengah.x, -kotak.min.y, -tengah.z);
  dalam.add(model);
  const luar = new THREE.Group();
  luar.add(dalam);
  luar.userData.ukuran = {
    panjang: ukuran.z * skala, lebar: ukuran.x * skala, tinggi: ukuran.y * skala
  };
  return luar;
}

/* Tekstur lantai ubin poles dan bayangan lembut, digambar di kanvas. */
function teksturLantai() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#1b232f'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.035})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  g.strokeStyle = 'rgba(200,164,93,0.20)'; g.lineWidth = 2;
  g.strokeRect(1, 1, 510, 510);
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 6.25);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function teksturBayangan() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 64, 8, 128, 64, 126);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)');
  grad.addColorStop(0.62, 'rgba(0,0,0,0.34)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.save(); g.translate(128, 64); g.scale(1, 0.5); g.translate(-128, -64);
  g.beginPath(); g.arc(128, 64, 126, 0, Math.PI * 2); g.fill(); g.restore();
  return new THREE.CanvasTexture(c);
}

/* Lingkungan pantulan showroom: softbox putih di atas, aksen emas di samping. */
function lingkungan(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x232c38);
  const tambah = (w, h, x, y, z, warna, rx = 0, ry = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: warna, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); scene.add(m);
  };
  tambah(16, 5, 0, 8, 0, 0xffffff, Math.PI / 2);
  tambah(10, 2.2, -9, 4, 0, 0xdfe8ff, 0, Math.PI / 2);
  tambah(10, 2.2, 9, 4, 0, 0xc8a45d, 0, -Math.PI / 2);
  tambah(14, 2.6, 0, 4.5, -9, 0x9fb4cc);
  tambah(14, 1.6, 0, 3.5, 9, 0xfff2dd, 0, Math.PI);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(scene, 0.04).texture;
  pm.dispose();
  return tex;
}

/* ------------------------------------------------------------------ */
/* Inisialisasi denah.                                                 */
/* ------------------------------------------------------------------ */

export function initDenahHighPoly(canvas, labelLayer, onPilihLot, opsi = {}) {
  const wadah = canvas.parentElement || labelLayer.parentElement;
  const kurangGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = innerWidth < 640;
  const basis = opsi.basis || import.meta.url;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opsi.pikselMaks || (mobile ? 1.5 : 1.75)));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0d1117, 30, 52);
  scene.environment = lingkungan(renderer);
  const kamera = new THREE.PerspectiveCamera(40, 1, 0.1, 140);

  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a140d, 0.9));
  const utama = new THREE.DirectionalLight(0xfff2dd, 2.1);
  utama.position.set(-8, 15, 8);
  scene.add(utama);
  const emas = new THREE.PointLight(0xc8a45d, 70, 44);
  emas.position.set(10, 7, 6);
  scene.add(emas);
  const pengisi = new THREE.DirectionalLight(0xbfd2ea, 0.85);
  pengisi.position.set(9, 10, -8);
  scene.add(pengisi);

  const grup = new THREE.Group();
  scene.add(grup);
  let terlihat = true;
  let bingkai = 0;
  let hancur = false;
  const bahan = bahanBersama();
  const bayanganTex = teksturBayangan();

  /* Lantai, koridor, tiang, lampu plafon */
  const lantaiTex = teksturLantai();
  const lantai = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.3, 15),
    new THREE.MeshStandardMaterial({ map: lantaiTex, roughness: 0.28, metalness: 0.32, envMapIntensity: 0.9 }));
  lantai.position.y = -0.15;
  grup.add(lantai);
  const tepi = new THREE.Mesh(
    new THREE.BoxGeometry(24.15, 0.07, 15.15),
    new THREE.MeshStandardMaterial({ color: 0xc8a45d, roughness: 0.35, metalness: 0.85 }));
  tepi.position.y = -0.27;
  grup.add(tepi);
  const koridor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 2.6),
    new THREE.MeshStandardMaterial({ color: 0x202936, roughness: 0.35, metalness: 0.25, envMapIntensity: 0.8 }));
  koridor.rotation.x = -Math.PI / 2;
  koridor.position.y = 0.012;
  grup.add(koridor);
  for (let i = 0; i < 11; i++) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xc8a45d }));
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(-10 + i * 2, 0.02, 0);
    grup.add(strip);
  }
  // Tiang hanya di tepi dan sudut, supaya tidak menutupi mobil dari kamera.
  const matTiang = new THREE.MeshStandardMaterial({ color: 0x2a323e, roughness: 0.45, metalness: 0.4 });
  const matGelang = new THREE.MeshStandardMaterial({ color: 0xc8a45d, roughness: 0.3, metalness: 0.9 });
  for (const x of [-11.4, 0, 11.4]) {
    for (const z of [-6.9, 6.9]) {
      const tiang = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.6, 0.38), matTiang);
      tiang.position.set(x, 2.3, z);
      grup.add(tiang);
      const gelang = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.44), matGelang);
      gelang.position.set(x, 3.1, z);
      grup.add(gelang);
    }
  }

  /* Petak, mobil, label */
  const lots = LOTS_DENAH.map(l => ({ ...l }));
  const label = [];
  const kotakSentuh = [];
  const statusModel = {};
  const janjiModel = [];

  function tambahBayangan(induk, panjang) {
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(panjang + 0.55, 2.05),
      new THREE.MeshBasicMaterial({ map: bayanganTex, transparent: true, depthWrite: false }));
    b.rotation.x = -Math.PI / 2;
    b.position.y = 0.018;
    b.renderOrder = 1;
    induk.add(b);
  }

  for (const lot of lots) {
    const alas = new THREE.Mesh(
      new THREE.PlaneGeometry(lot.lebar - 0.3, DALAM_PETAK),
      new THREE.MeshBasicMaterial({ color: 0xc8a45d, transparent: true, opacity: 0.05, depthWrite: false }));
    alas.rotation.x = -Math.PI / 2;
    alas.position.set(lot.x, 0.016, lot.z);
    alas.renderOrder = 1;
    grup.add(alas);
    lot.alas = alas;

    const hw = (lot.lebar - 0.3) / 2, hd = DALAM_PETAK / 2;
    const garisBahan = new THREE.MeshBasicMaterial({ color: 0xc8a45d, transparent: true, opacity: 0.75 });
    const pGaris = new Pengumpul();
    garis(pGaris, [
      [-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd]
    ], 0.024, 'garis', true, 64);
    const garisMesh = new THREE.Mesh(pGaris.bangun().garis, garisBahan);
    garisMesh.position.set(lot.x, 0.03, lot.z);
    grup.add(garisMesh);
    lot.garisBahan = garisBahan;

    const sentuh = new THREE.Mesh(
      new THREE.BoxGeometry(lot.lebar - 0.2, 1.7, DALAM_PETAK),
      new THREE.MeshBasicMaterial({ visible: false }));
    sentuh.position.set(lot.x, 0.85, lot.z);
    sentuh.userData.lot = lot;
    grup.add(sentuh);
    kotakSentuh.push(sentuh);

    for (const m of lot.mobil) {
      const tempat = new THREE.Group();
      tempat.position.set(lot.x + m.geser, 0, lot.z);
      tempat.rotation.y = lot.z < 0 ? Math.PI / 2 : -Math.PI / 2;
      grup.add(tempat);
      tambahBayangan(tempat, m.panjang || UKURAN[m.jenis].L);
      const prosedural = mobilProsedural(m.jenis, m.warna, bahan);
      tempat.add(prosedural);
      if (m.model) {
        statusModel[m.model] = 'memuat';
        janjiModel.push(
          muatModelV2(m.model, m.panjang, basis, renderer, opsi.versiModel)
            .then(asli => {
              tempat.remove(prosedural);
              if (prosedural.userData.cat) prosedural.userData.cat.dispose();
              tempat.add(asli);
              statusModel[m.model] = 'siap';
              jadwal();
            })
            .catch(e => {
              // Mobil prosedural tetap tampil, petak tidak pernah kosong.
              statusModel[m.model] = 'gagal, prosedural tetap tampil';
              console.warn('Model v2 ' + m.model + ' gagal dimuat:', e);
              jadwal();
            })
        );
      }
    }

    const tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'lot-label';
    tombol.dataset.kelompok = lot.kelompok;
    tombol.style.pointerEvents = 'auto';
    tombol.innerHTML = lot.no + '<small>' + lot.nama + '</small>';
    tombol.addEventListener('click', () => pilih(lot, true));
    labelLayer.appendChild(tombol);
    lot.label = tombol;
    label.push({ el: tombol, lot });
  }

  let lotAktif = null;
  function tandai(daftarLot) {
    for (const lot of lots) {
      const aktif = daftarLot.includes(lot);
      lot.alas.material.opacity = aktif ? 0.20 : 0.05;
      lot.garisBahan.opacity = aktif ? 1 : 0.75;
      lot.label.classList.toggle('aktif', aktif);
    }
  }
  function pilih(lot, panggil) {
    lotAktif = lot;
    tandai([lot]);
    jadwal();
    if (panggil && onPilihLot) {
      onPilihLot(lot.kelompok, { no: lot.no, nama: lot.nama, kelompok: lot.kelompok });
    }
  }

  /* Kamera, seret putar terbatas, ketuk petak */
  let azim = -0.2, azimTarget = -0.2;
  const jarakTarget = mobile ? 40 : 26;
  let jarak = kurangGerak || opsi.intro === false ? jarakTarget : jarakTarget + 9;
  function kameraUpdate() {
    kamera.position.set(Math.sin(azim) * jarak * 0.62, jarak * 0.78, Math.cos(azim) * jarak * 0.62);
    kamera.lookAt(0, 0, 0);
  }

  const ray = new THREE.Raycaster();
  let seret = null;
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => {
    seret = { x: e.clientX, y: e.clientY, azim, gerak: 0 };
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener('pointermove', e => {
    if (!seret) return;
    const dx = e.clientX - seret.x;
    seret.gerak = Math.max(seret.gerak, Math.abs(dx) + Math.abs(e.clientY - seret.y));
    azimTarget = Math.max(-0.85, Math.min(0.85, seret.azim - dx * 0.004));
    jadwal();
  });
  canvas.addEventListener('pointerup', e => {
    if (!seret) return;
    const ketuk = seret.gerak < 7;
    seret = null;
    if (!ketuk) return;
    const r = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, kamera);
    const kena = ray.intersectObjects(kotakSentuh, false);
    if (kena.length) pilih(kena[0].object.userData.lot, true);
  });
  canvas.addEventListener('pointercancel', () => { seret = null; });

  function ukuran() {
    const w = wadah.clientWidth, h = wadah.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.updateProjectionMatrix();
    jadwal();
  }
  const ro = new ResizeObserver(ukuran);
  ro.observe(wadah);
  ukuran();

  /* Render hanya saat terlihat dan masih ada gerakan. */
  const v = new THREE.Vector3();
  function gambar() {
    bingkai = 0;
    if (hancur || !terlihat) return;
    let lanjut = false;
    if (!kurangGerak) {
      if (Math.abs(azimTarget - azim) > 0.0004) { azim += (azimTarget - azim) * 0.09; lanjut = true; }
      else azim = azimTarget;
      if (Math.abs(jarakTarget - jarak) > 0.02) { jarak += (jarakTarget - jarak) * 0.05; lanjut = true; }
      else jarak = jarakTarget;
    } else {
      azim = azimTarget; jarak = jarakTarget;
    }
    kameraUpdate();
    renderer.render(scene, kamera);
    const w = wadah.clientWidth, h = wadah.clientHeight;
    for (const L of label) {
      v.set(L.lot.x, 1.95, L.lot.z).project(kamera);
      L.el.style.left = Math.max(52, Math.min(w - 52, (v.x * 0.5 + 0.5) * w)) + 'px';
      L.el.style.top = ((-v.y * 0.5 + 0.5) * h) + 'px';
    }
    if (lanjut) jadwal();
  }
  function jadwal() {
    if (!bingkai && terlihat && !hancur) bingkai = requestAnimationFrame(gambar);
  }
  const io = new IntersectionObserver(es => {
    terlihat = es[0].isIntersecting && !document.hidden;
    if (terlihat) jadwal();
  }, { threshold: 0.05 });
  io.observe(wadah);
  const saatSembunyi = () => {
    terlihat = !document.hidden;
    if (terlihat) jadwal();
  };
  document.addEventListener('visibilitychange', saatSembunyi);
  jadwal();

  const siap = Promise.allSettled(janjiModel).then(() => {
    jadwal();
    return statusModel;
  });

  return {
    siap,
    statusModel,
    /* Tandai petak dari luar, misalnya tombol denah 2D atau saringan katalog.
       Tidak memanggil onPilihLot, jadi tidak ada putaran balik. */
    setKelompok(kelompok) {
      tandai(lots.filter(l => l.kelompok === kelompok));
      jadwal();
    },
    pilihKelompok(kelompok) {
      const lot = lots.find(l => l.kelompok === kelompok);
      if (lot) pilih(lot, true);
    },
    statistik() {
      return {
        segitiga: renderer.info.render.triangles,
        panggilanGambar: renderer.info.render.calls,
        modelV2: { ...statusModel },
        lotAktif: lotAktif ? lotAktif.no : null,
        autoReset: renderer.info.autoReset,
        program: renderer.info.programs ? renderer.info.programs.length : null
      };
    },
    hancurkan() {
      hancur = true;
      if (bingkai) cancelAnimationFrame(bingkai);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', saatSembunyi);
      for (const L of label) L.el.remove();
      scene.traverse(o => {
        if (o.isMesh && o.geometry && !Object.values(templateCache).some(t => Object.values(t).includes(o.geometry))) {
          o.geometry.dispose();
        }
      });
      for (const b of Object.values(bahan)) b.dispose();
      lantaiTex.dispose();
      bayanganTex.dispose();
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
    }
  };
}

export default initDenahHighPoly;
