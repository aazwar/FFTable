## Sesi 28 Des — simplify/harden/refactor/test inti menuju 1.0.0 (core saja, keputusan user: Pro tidak disentuh)
Baseline 262/262. Audit tiga jalur paralel (hardening, dead weight, test gap) + baca penuh
fftable.js; setiap temuan diverifikasi ke kode lewat probe sebelum diperbaiki. Hasil: 299/299,
tsc bersih, build oke, dist sinkron; src/js + template net −5 baris (fftable.js 2875 → 2857).
- [x] Simplify: hapus initUploader/secureRandom/isWatched/goLastPage/getFieldError/hasErrors/
      downloadUrl; satu pipeline wire (`_paint`/`_pipeline`), satu `_wireSort`, `_wireParams`,
      `_selectRange`, `_setRow`; komentar basi (fase 2, JSDoc nyasar) dirapikan.
- [x] Harden (yang paling terasa): checkbox multi-select tak pernah memilih (template tanpa
      $event); editForm menulis "Invalid Date"/now ke tanggal kosong; tulis non-transaksional
      dibatalkan repaint quick filter (_rawRows basi); pagehide membongkar grid bfcache;
      respons setelah cleanup menulis URL halaman lain + history.state dilapisi null;
      mount() di-init Alpine dua kali (insert+mount satu tick → TypeError, template tak terikat);
      onFirstLoad 2–3×; staged add memakai reqSeq → loading menggantung; facet Clear tak
      re-filter; master change mempertahankan pos; progressive append di semua fetch; quick
      filter mengosongkan grid progressive; resetState tak menghapus facets; children duplikat
      staged add / mendarat di halaman lain; siklus parent menggantung kursor; XSS di dialog
      delete (deleteDisplay, nama file); sortable.lock tertimpa; onSubmitted void; searchable:
      true → op:true; filter string; IN kosong; readUrl pos pecahan; decoder uploader "";
      scroll setelah unmount; toSorted (Safari 15); ffOptions tak ada di scope template;
      tombol toolbar tanpa show tersembunyi; noDataDescription tak terbaca; CSV guard - / tab.
- [x] Wire kini mengirim nilai ter-trim (spec 2.1) — CATATAN untuk Pro: golden fixture yang
      memuat nilai ber-spasi akan berubah payload-nya (hasil adapter sama, spec juga trim).
- [x] d.ts: show/action toolbar, footerData (sel), cellClass (nama kolom), state.pendingOps,
      meta.error, field filter, tipe hook, mount/unmount; docs: cakupan captions, daftar
      table.* lengkap, uploadUrl/locale level-atas, printTitle tanpa default.
- [x] Test 262 → 299: crud.test.js (jalur CRUD non-transaksional), validation.test.js (semua
      aturan), neutral.test.js kini menjalankan Alpine sungguhan (checkbox, mount/remount,
      StrictMode, toolbar show, RTL), kontrak template↔komponen, stale response, retry,
      bentuk request §2, keyboard Space/PageUp/Down, dsb.
- [x] Smoke browser nyata (WebKit): 15 halaman demo render tanpa error JS; checkbox multi-select
      memilih; progressive load hanya saat scroll; mount ulang 10× (route change + StrictMode) 0 error.
- Komit: a521faa (fix+test), 13115d2 (build dist), 5bc14ec (docs+CHANGELOG), 5fd3c63 (release
      1.0.0-rc.3) — SEMUA di-push 28 Des.
- [ ] Sisa di luar core (dilaporkan, tidak dikerjakan): demo toolbar.html & custom-form.html
      memakai `log` di luar scope Alpine (error ekspresi di halaman demo); server-side.html
      tanpa csrfToken → banner error; Pro manual menulis `table.uploadUrl` (core baca level-atas).

## 1.0.0 — TAYANG 28 Des (keputusan user: langsung final, Pro siap rilis)
- Sesi lanjutan: link Pro di README (83c0aa7) + baris locale basi (38a4b87) → push 38a4b87
      (8 komit user sejak rc.3 ikut). Sweep 17 halaman demo (WebKit): semua grid render, 0 error
      dari library; error demo `log` di luar scope Alpine diperbaiki (c6b283a).
- Rilis: CHANGELOG (7 perubahan sejak rc.3 + tanggal) + bump 1.0.0 (d2abb4d).
- Publish run PERTAMA (52291726814) GAGAL di `npm test`: test RTL di neutral.test.js flaky di
      runner CI — dua init grid lebih lama dari sleep 40 ms, asersi jalan sebelum timer
      afterConstruct. Diperbaiki: semua sleep tetap di neutral.test.js jadi `until(kondisi)`
      (e9b3914; 15× under CPU load 0 gagal, Node 24 5/5, suite 305/305). Tag v1.0.0 dipindah
      d2abb4d → e9b3914 (force-push tag; aman, 1.0.0 belum pernah tayang).
- Publish run 52292842314 SUKSES di e9b3914 (tag latest, provenance). GitHub Release v1.0.0
  = latest. Registry: `latest` = 1.0.0 terlihat ±8 menit setelah publish ("may take a few
  minutes to become available" — pemrosesan npm, bukan kegagalan). Tarbal 28 berkas, versi
  1.0.0, penanda print/popup/badge ada, tanpa test/.
- [ ] dist-tag `next` masih menunjuk rc.3 → `npm dist-tag add @aazwar/fftable@1.0.0 next`
      butuh login npm lokal (OIDC hanya di CI; `npm whoami` E401 di mesin ini).

## rc.3 — TAYANG 28 Des (keputusan user: soak sebagai rc.3, bukan langsung 1.0.0)
- [x] Tag v1.0.0-rc.3 = 5fd3c63 (package.json 1.0.0-rc.3, tag == versi paket); Publish run
      52183322815 sukses (25 dtk). Registry: `next` = 1.0.0-rc.3, `latest` = 0.8.0.
      Tarbal 28 berkas; semua penanda perbaikan ada di dist/fftable.js & fftable.min.js
      (`_wireParams`, `_paint`, `stagedSeq`, `mutateDom`, `$event` di checkbox), `initUploader`
      hilang. GitHub Release pre-release dibuat (`--prerelease --latest=false`).
- [ ] Promosi ke 1.0.0 final menunggu: (1) soak rc.3, (2) golden harness Pro dijalankan ulang
      terhadap payload ter-trim (di luar cakupan sesi ini).
