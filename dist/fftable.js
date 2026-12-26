var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/.pnpm/dayjs@1.11.23/node_modules/dayjs/dayjs.min.js
var require_dayjs_min = __commonJS({
  "node_modules/.pnpm/dayjs@1.11.23/node_modules/dayjs/dayjs.min.js"(exports, module) {
    !(function(t, e) {
      "object" == typeof exports && "undefined" != typeof module ? module.exports = e() : "function" == typeof define && define.amd ? define(e) : (t = "undefined" != typeof globalThis ? globalThis : t || self).dayjs = e();
    })(exports, (function() {
      "use strict";
      var t = 1e3, e = 6e4, n = 36e5, r = "millisecond", i = "second", s = "minute", u = "hour", a = "day", o = "week", c = "month", f = "quarter", h = "year", d = "date", l = "Invalid Date", $ = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/, y = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g, M = { name: "en", weekdays: "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), months: "January_February_March_April_May_June_July_August_September_October_November_December".split("_"), ordinal: function(t2) {
        var e2 = ["th", "st", "nd", "rd"], n2 = t2 % 100;
        return "[" + t2 + (e2[(n2 - 20) % 10] || e2[n2] || e2[0]) + "]";
      } }, m = function(t2, e2, n2) {
        var r2 = String(t2);
        return !r2 || r2.length >= e2 ? t2 : "" + Array(e2 + 1 - r2.length).join(n2) + t2;
      }, v = { s: m, z: function(t2) {
        var e2 = -t2.utcOffset(), n2 = Math.abs(e2), r2 = Math.floor(n2 / 60), i2 = n2 % 60;
        return (e2 <= 0 ? "+" : "-") + m(r2, 2, "0") + ":" + m(i2, 2, "0");
      }, m: function t2(e2, n2) {
        if (e2.date() < n2.date()) return -t2(n2, e2);
        var r2 = 12 * (n2.year() - e2.year()) + (n2.month() - e2.month()), i2 = e2.clone().add(r2, c), s2 = n2 - i2 < 0, u2 = e2.clone().add(r2 + (s2 ? -1 : 1), c);
        return +(-(r2 + (n2 - i2) / (s2 ? i2 - u2 : u2 - i2)) || 0);
      }, a: function(t2) {
        return t2 < 0 ? Math.ceil(t2) || 0 : Math.floor(t2);
      }, p: function(t2) {
        return { M: c, y: h, w: o, d: a, D: d, h: u, m: s, s: i, ms: r, Q: f }[t2] || String(t2 || "").toLowerCase().replace(/s$/, "");
      }, u: function(t2) {
        return void 0 === t2;
      } }, g = "en", D = {};
      D[g] = M;
      var p = "$isDayjsObject", S = function(t2) {
        return t2 instanceof _ || !(!t2 || !t2[p]);
      }, w = function t2(e2, n2, r2) {
        var i2;
        if (!e2) return g;
        if ("string" == typeof e2) {
          var s2 = e2.toLowerCase();
          D[s2] && (i2 = s2), n2 && (D[s2] = n2, i2 = s2);
          var u2 = e2.split("-");
          if (!i2 && u2.length > 1) return t2(u2[0]);
        } else {
          var a2 = e2.name;
          D[a2] = e2, i2 = a2;
        }
        return !r2 && i2 && (g = i2), i2 || !r2 && g;
      }, O = function(t2, e2) {
        if (S(t2)) return t2.clone();
        var n2 = "object" == typeof e2 ? e2 : {};
        return n2.date = t2, n2.args = arguments, new _(n2);
      }, b = v;
      b.l = w, b.i = S, b.w = function(t2, e2) {
        return O(t2, { locale: e2.$L, utc: e2.$u, x: e2.$x, $offset: e2.$offset });
      };
      var _ = (function() {
        function M2(t2) {
          this.$L = w(t2.locale, null, true), this.parse(t2), this.$x = this.$x || t2.x || {}, this[p] = true;
        }
        var m2 = M2.prototype;
        return m2.parse = function(t2) {
          this.$d = (function(t3) {
            var e2 = t3.date, n2 = t3.utc;
            if (null === e2) return /* @__PURE__ */ new Date(NaN);
            if (b.u(e2)) return /* @__PURE__ */ new Date();
            if (e2 instanceof Date) return new Date(e2);
            if ("string" == typeof e2 && !/Z$/i.test(e2)) {
              var r2 = e2.match($);
              if (r2) {
                var i2 = r2[2] - 1 || 0, s2 = (r2[7] || "0").substring(0, 3);
                return n2 ? new Date(Date.UTC(r2[1], i2, r2[3] || 1, r2[4] || 0, r2[5] || 0, r2[6] || 0, s2)) : new Date(r2[1], i2, r2[3] || 1, r2[4] || 0, r2[5] || 0, r2[6] || 0, s2);
              }
            }
            return new Date(e2);
          })(t2), this.init();
        }, m2.init = function() {
          var t2 = this.$d;
          this.$y = t2.getFullYear(), this.$M = t2.getMonth(), this.$D = t2.getDate(), this.$W = t2.getDay(), this.$H = t2.getHours(), this.$m = t2.getMinutes(), this.$s = t2.getSeconds(), this.$ms = t2.getMilliseconds();
        }, m2.$utils = function() {
          return b;
        }, m2.isValid = function() {
          return !(this.$d.toString() === l);
        }, m2.isSame = function(t2, e2) {
          var n2 = O(t2);
          return this.startOf(e2) <= n2 && n2 <= this.endOf(e2);
        }, m2.isAfter = function(t2, e2) {
          return O(t2) < this.startOf(e2);
        }, m2.isBefore = function(t2, e2) {
          return this.endOf(e2) < O(t2);
        }, m2.$g = function(t2, e2, n2) {
          return b.u(t2) ? this[e2] : this.set(n2, t2);
        }, m2.unix = function() {
          return Math.floor(this.valueOf() / 1e3);
        }, m2.valueOf = function() {
          return this.$d.getTime();
        }, m2.startOf = function(t2, e2) {
          var n2 = this, r2 = !!b.u(e2) || e2, f2 = b.p(t2), l2 = function(t3, e3) {
            var i2 = b.w(n2.$u ? Date.UTC(n2.$y, e3, t3) : new Date(n2.$y, e3, t3), n2);
            return r2 ? i2 : i2.endOf(a);
          }, $2 = function(t3, e3) {
            return b.w(n2.toDate()[t3].apply(n2.toDate("s"), (r2 ? [0, 0, 0, 0] : [23, 59, 59, 999]).slice(e3)), n2);
          }, y2 = this.$W, M3 = this.$M, m3 = this.$D, v2 = "set" + (this.$u ? "UTC" : "");
          switch (f2) {
            case h:
              return r2 ? l2(1, 0) : l2(31, 11);
            case c:
              return r2 ? l2(1, M3) : l2(0, M3 + 1);
            case o:
              var g2 = this.$locale().weekStart || 0, D2 = (y2 < g2 ? y2 + 7 : y2) - g2;
              return l2(r2 ? m3 - D2 : m3 + (6 - D2), M3);
            case a:
            case d:
              return $2(v2 + "Hours", 0);
            case u:
              return $2(v2 + "Minutes", 1);
            case s:
              return $2(v2 + "Seconds", 2);
            case i:
              return $2(v2 + "Milliseconds", 3);
            default:
              return this.clone();
          }
        }, m2.endOf = function(t2) {
          return this.startOf(t2, false);
        }, m2.$set = function(t2, e2) {
          var n2, o2 = b.p(t2), f2 = "set" + (this.$u ? "UTC" : ""), l2 = (n2 = {}, n2[a] = f2 + "Date", n2[d] = f2 + "Date", n2[c] = f2 + "Month", n2[h] = f2 + "FullYear", n2[u] = f2 + "Hours", n2[s] = f2 + "Minutes", n2[i] = f2 + "Seconds", n2[r] = f2 + "Milliseconds", n2)[o2], $2 = o2 === a ? this.$D + (e2 - this.$W) : e2;
          if (o2 === c || o2 === h) {
            var y2 = this.clone().set(d, 1);
            y2.$d[l2]($2), y2.init(), this.$d = y2.set(d, Math.min(this.$D, y2.daysInMonth())).$d;
          } else l2 && this.$d[l2]($2);
          return this.init(), this;
        }, m2.set = function(t2, e2) {
          return this.clone().$set(t2, e2);
        }, m2.get = function(t2) {
          return this[b.p(t2)]();
        }, m2.add = function(r2, f2) {
          var d2, l2 = this;
          r2 = Number(r2);
          var $2 = b.p(f2), y2 = function(t2) {
            var e2 = O(l2);
            return b.w(e2.date(e2.date() + Math.round(t2 * r2)), l2);
          };
          if ($2 === c) return this.set(c, this.$M + r2);
          if ($2 === h) return this.set(h, this.$y + r2);
          if ($2 === a) return y2(1);
          if ($2 === o) return y2(7);
          var M3 = (d2 = {}, d2[s] = e, d2[u] = n, d2[i] = t, d2)[$2] || 1, m3 = this.$d.getTime() + r2 * M3;
          return b.w(m3, this);
        }, m2.subtract = function(t2, e2) {
          return this.add(-1 * t2, e2);
        }, m2.format = function(t2) {
          var e2 = this, n2 = this.$locale();
          if (!this.isValid()) return n2.invalidDate || l;
          var r2 = t2 || "YYYY-MM-DDTHH:mm:ssZ", i2 = b.z(this), s2 = this.$H, u2 = this.$m, a2 = this.$M, o2 = n2.weekdays, c2 = n2.months, f2 = n2.meridiem, h2 = function(t3, n3, i3, s3) {
            return t3 && (t3[n3] || t3(e2, r2)) || i3[n3].slice(0, s3);
          }, d2 = function(t3) {
            return b.s(s2 % 12 || 12, t3, "0");
          }, $2 = f2 || function(t3, e3, n3) {
            var r3 = t3 < 12 ? "AM" : "PM";
            return n3 ? r3.toLowerCase() : r3;
          };
          return r2.replace(y, (function(t3, r3) {
            return r3 || (function(t4) {
              switch (t4) {
                case "YY":
                  return String(e2.$y).slice(-2);
                case "YYYY":
                  return b.s(e2.$y, 4, "0");
                case "M":
                  return a2 + 1;
                case "MM":
                  return b.s(a2 + 1, 2, "0");
                case "MMM":
                  return h2(n2.monthsShort, a2, c2, 3);
                case "MMMM":
                  return h2(c2, a2);
                case "D":
                  return e2.$D;
                case "DD":
                  return b.s(e2.$D, 2, "0");
                case "d":
                  return String(e2.$W);
                case "dd":
                  return h2(n2.weekdaysMin, e2.$W, o2, 2);
                case "ddd":
                  return h2(n2.weekdaysShort, e2.$W, o2, 3);
                case "dddd":
                  return o2[e2.$W];
                case "H":
                  return String(s2);
                case "HH":
                  return b.s(s2, 2, "0");
                case "h":
                  return d2(1);
                case "hh":
                  return d2(2);
                case "a":
                  return $2(s2, u2, true);
                case "A":
                  return $2(s2, u2, false);
                case "m":
                  return String(u2);
                case "mm":
                  return b.s(u2, 2, "0");
                case "s":
                  return String(e2.$s);
                case "ss":
                  return b.s(e2.$s, 2, "0");
                case "SSS":
                  return b.s(e2.$ms, 3, "0");
                case "Z":
                  return i2;
              }
              return null;
            })(t3) || i2.replace(":", "");
          }));
        }, m2.utcOffset = function() {
          return 15 * -Math.round(this.$d.getTimezoneOffset() / 15);
        }, m2.diff = function(r2, d2, l2) {
          var $2, y2 = this, M3 = b.p(d2), m3 = O(r2), v2 = (m3.utcOffset() - this.utcOffset()) * e, g2 = this - m3, D2 = function() {
            return b.m(y2, m3);
          };
          switch (M3) {
            case h:
              $2 = D2() / 12;
              break;
            case c:
              $2 = D2();
              break;
            case f:
              $2 = D2() / 3;
              break;
            case o:
              $2 = (g2 - v2) / 6048e5;
              break;
            case a:
              $2 = (g2 - v2) / 864e5;
              break;
            case u:
              $2 = g2 / n;
              break;
            case s:
              $2 = g2 / e;
              break;
            case i:
              $2 = g2 / t;
              break;
            default:
              $2 = g2;
          }
          return l2 ? $2 : b.a($2);
        }, m2.daysInMonth = function() {
          return this.endOf(c).$D;
        }, m2.$locale = function() {
          return D[this.$L];
        }, m2.locale = function(t2, e2) {
          if (!t2) return this.$L;
          var n2 = this.clone(), r2 = w(t2, e2, true);
          return r2 && (n2.$L = r2), n2;
        }, m2.clone = function() {
          return b.w(this.$d, this);
        }, m2.toDate = function() {
          return new Date(this.valueOf());
        }, m2.toJSON = function() {
          return this.isValid() ? this.toISOString() : null;
        }, m2.toISOString = function() {
          return this.$d.toISOString();
        }, m2.toString = function() {
          return this.$d.toUTCString();
        }, M2;
      })(), Y = _.prototype;
      return O.prototype = Y, [["$ms", r], ["$s", i], ["$m", s], ["$H", u], ["$W", a], ["$M", c], ["$y", h], ["$D", d]].forEach((function(t2) {
        Y[t2[1]] = function(e2) {
          return this.$g(e2, t2[0], t2[1]);
        };
      })), O.extend = function(t2, e2) {
        return t2.$i || (t2(e2, _, O), t2.$i = true), O;
      }, O.locale = w, O.isDayjs = S, O.unix = function(t2) {
        return O(1e3 * t2);
      }, O.en = D[g], O.Ls = D, O.p = {}, O;
    }));
  }
});

// src/js/fftable.js
var import_dayjs = __toESM(require_dayjs_min(), 1);

// src/js/i18n.js
var messages = {
  en: {
    // captions mirror the component defaults; a page overrides via
    // settings.captions regardless of locale
    captions: {
      Add: "New",
      Edit: "Edit",
      Delete: "Delete",
      Print: "Print",
      Search: "Search",
      Filter: "Filter",
      Apply: "Apply",
      Clear: "Clear",
      Select: "-- Select --",
      SelectAll: "Select all",
      SelectRow: "Select row",
      From: "From",
      To: "To",
      Enter: "Enter ",
      Ok: "Save",
      Cancel: "Cancel",
      Previous: "Previous",
      Next: "Next",
      Retry: "Retry",
      Dismiss: "Dismiss",
      LoadError: "Failed to load data",
      LoadErrorHint: "An error occurred while loading data",
      NoData: "No data available",
      Showing: "Showing",
      Of: "of",
      Required: "This field is required",
      InvalidEmail: "Invalid email format",
      InvalidFormat: "Invalid format",
      FieldsMatch: "Fields must match",
      InvalidValue: "Invalid value",
      ValidationFailed: "Validation failed",
      MinLength: (n) => `Minimum ${n} characters`,
      MaxLength: (n) => `Maximum ${n} characters`,
      MinValue: (n) => `Minimum ${n}`,
      MaxValue: (n) => `Maximum ${n}`,
      ConfirmDelete: "Delete this data?",
      Discard: "Discard changes?",
      DiscardMessage: "Unsaved changes on this form. Close it?",
      AnErrorOccurred: "An error occurred"
    },
    table: {
      showing: "Showing",
      of: "of",
      loading: "Loading",
      load_more: "Load more",
      columns: "Columns",
      select_row: "Select row",
      select_all: "Select all rows",
      toggle_group: "Toggle group",
      toggle_node: "Toggle branch",
      facet_clear: "Clear",
      facet_blank: "(blank)",
      pending_changes: "pending changes",
      commit: "Commit",
      discard: "Discard",
      undo: "Undo",
      filter_panel: "Filter panel",
      show_all: "Show all",
      pin: "Pin",
      no_data: "No data available",
      no_data_description: "Try adjusting your search or filter criteria",
      error_title: "Unable to load data",
      error_generic: "An unexpected error occurred while loading the table data",
      retry: "Retry",
      dismiss: "Dismiss",
      new_btn: "New",
      edit_btn: "Edit",
      delete_btn: "Delete",
      print_btn: "Print",
      search: "Search",
      quick_filter: "Quick filter",
      filter: "Filter",
      enter: "Enter",
      from: "From",
      to: "To",
      select: "Select",
      select_option: "Select an option",
      export_btn: "Export",
      export_csv: "Export as CSV",
      copy_selected: "Copy selected",
      export_excel: "Export as Excel",
      export_json: "Export as JSON",
      export_selected: "Export Selected",
      apply_filter: "Apply Filter",
      clear_filter: "Clear"
    }
  },
  id: {
    // Indonesian, verbatim from the framework's id.ini-era component defaults
    captions: {
      Add: "Baru",
      Edit: "Edit",
      Delete: "Hapus",
      Print: "Cetak",
      Search: "Cari",
      Filter: "Filter",
      Apply: "Terapkan",
      Clear: "Bersihkan",
      Select: "-- Pilih --",
      SelectAll: "Pilih semua",
      SelectRow: "Pilih baris",
      From: "Dari",
      To: "Sampai",
      Enter: "Isi ",
      Ok: "Simpan",
      Cancel: "Batal",
      Previous: "Sebelumnya",
      Next: "Berikutnya",
      Retry: "Coba lagi",
      Dismiss: "Tutup",
      LoadError: "Gagal memuat data",
      LoadErrorHint: "Terjadi kesalahan saat memuat data",
      NoData: "Tidak ada data",
      Showing: "Menampilkan",
      Of: "dari",
      Required: "Wajib diisi",
      InvalidEmail: "Format email tidak valid",
      InvalidFormat: "Format tidak valid",
      FieldsMatch: "Isian harus sama",
      InvalidValue: "Isian tidak valid",
      ValidationFailed: "Validasi gagal",
      MinLength: (n) => `Minimal ${n} karakter`,
      MaxLength: (n) => `Maksimal ${n} karakter`,
      MinValue: (n) => `Minimal ${n}`,
      MaxValue: (n) => `Maksimal ${n}`,
      ConfirmDelete: "Hapus data ini?",
      Discard: "Buang perubahan?",
      DiscardMessage: "Perubahan pada form ini belum disimpan. Tutup form?",
      AnErrorOccurred: "Terjadi kesalahan"
    },
    table: {
      showing: "Menampilkan",
      of: "dari",
      loading: "Memuat",
      load_more: "Muat lagi",
      columns: "Kolom",
      select_row: "Pilih baris",
      select_all: "Pilih semua baris",
      toggle_group: "Buka-tutup grup",
      toggle_node: "Buka-tutup cabang",
      facet_clear: "Bersihkan",
      facet_blank: "(kosong)",
      pending_changes: "perubahan menunggu",
      commit: "Simpan",
      discard: "Buang",
      undo: "Urungkan",
      filter_panel: "Panel filter",
      show_all: "Tampilkan semua",
      pin: "Sematkan",
      no_data: "Tidak ada data yang tersedia",
      no_data_description: "Coba sesuaikan kriteria pencarian atau filter Anda",
      error_title: "Tidak dapat memuat data",
      error_generic: "Terjadi kesalahan tak terduga saat memuat data tabel",
      retry: "Coba Lagi",
      dismiss: "Tutup",
      new_btn: "Baru",
      edit_btn: "Edit",
      delete_btn: "Hapus",
      print_btn: "Cetak",
      search: "Cari",
      quick_filter: "Filter cepat",
      filter: "Filter",
      enter: "Masukkan",
      from: "Dari",
      to: "Ke",
      select: "Pilih",
      select_option: "Pilih opsi",
      export_btn: "Ekspor",
      export_csv: "Ekspor sebagai CSV",
      copy_selected: "Salin yang dipilih",
      export_excel: "Ekspor sebagai Excel",
      export_json: "Ekspor sebagai JSON",
      export_selected: "Ekspor yang Dipilih",
      apply_filter: "Terapkan",
      clear_filter: "Bersihkan"
    }
  },
  ar: {
    captions: {
      Add: "\u0625\u0636\u0627\u0641\u0629",
      Edit: "\u062A\u0639\u062F\u064A\u0644",
      Delete: "\u062D\u0630\u0641",
      Print: "\u0637\u0628\u0627\u0639\u0629",
      Search: "\u0628\u062D\u062B",
      Filter: "\u062A\u0635\u0641\u064A\u0629",
      Apply: "\u062A\u0637\u0628\u064A\u0642",
      Clear: "\u0645\u0633\u062D",
      Select: "-- \u0627\u062E\u062A\u0631 --",
      SelectAll: "\u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0643\u0644",
      SelectRow: "\u062A\u062D\u062F\u064A\u062F \u0635\u0641",
      From: "\u0645\u0646",
      To: "\u0625\u0644\u0649",
      Enter: "\u0623\u062F\u062E\u0644 ",
      Ok: "\u062D\u0641\u0638",
      Cancel: "\u0625\u0644\u063A\u0627\u0621",
      Previous: "\u0627\u0644\u0633\u0627\u0628\u0642",
      Next: "\u0627\u0644\u062A\u0627\u0644\u064A",
      Retry: "\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629",
      Dismiss: "\u0625\u063A\u0644\u0627\u0642",
      LoadError: "\u0641\u0634\u0644 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A",
      LoadErrorHint: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0623\u062B\u0646\u0627\u0621 \u062A\u062D\u0645\u064A\u0644 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062C\u062F\u0648\u0644",
      NoData: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0628\u064A\u0627\u0646\u0627\u062A",
      Showing: "\u064A\u0639\u0631\u0636",
      Of: "\u0645\u0646",
      Required: "\u0647\u0630\u0627 \u0627\u0644\u062D\u0642\u0644 \u0645\u0637\u0644\u0648\u0628",
      InvalidEmail: "\u0635\u064A\u063A\u0629 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629",
      InvalidFormat: "\u0635\u064A\u063A\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629",
      FieldsMatch: "\u064A\u062C\u0628 \u0623\u0646 \u062A\u062A\u0637\u0627\u0628\u0642 \u0627\u0644\u062D\u0642\u0648\u0644",
      InvalidValue: "\u0642\u064A\u0645\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629",
      ValidationFailed: "\u0641\u0634\u0644 \u0627\u0644\u062A\u062D\u0642\u0642",
      MinLength: (n) => `\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 ${n} \u062D\u0631\u0641\u064B\u0627`,
      MaxLength: (n) => `\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 ${n} \u062D\u0631\u0641\u064B\u0627`,
      MinValue: (n) => `\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 ${n}`,
      MaxValue: (n) => `\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 ${n}`,
      ConfirmDelete: "\u062D\u0630\u0641 \u0647\u0630\u0647 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A\u061F",
      Discard: "\u062A\u062C\u0627\u0647\u0644 \u0627\u0644\u062A\u063A\u064A\u064A\u0631\u0627\u062A\u061F",
      DiscardMessage: "\u062A\u063A\u064A\u064A\u0631\u0627\u062A \u063A\u064A\u0631 \u0645\u062D\u0641\u0648\u0638\u0629 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0646\u0645\u0648\u0630\u062C. \u0647\u0644 \u062A\u0631\u064A\u062F \u0625\u063A\u0644\u0627\u0642\u0647\u061F",
      AnErrorOccurred: "\u062D\u062F\u062B \u062E\u0637\u0623"
    },
    table: {
      showing: "\u064A\u0639\u0631\u0636",
      of: "\u0645\u0646",
      loading: "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644",
      load_more: "\u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0645\u0632\u064A\u062F",
      columns: "\u0627\u0644\u0623\u0639\u0645\u062F\u0629",
      select_row: "\u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0635\u0641",
      select_all: "\u062A\u062D\u062F\u064A\u062F \u0643\u0644 \u0627\u0644\u0635\u0641\u0648\u0641",
      toggle_group: "\u0637\u064A/\u0641\u062A\u062D \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629",
      toggle_node: "\u0637\u064A/\u0641\u062A\u062D \u0627\u0644\u0641\u0631\u0639",
      facet_clear: "\u0645\u0633\u062D",
      facet_blank: "(\u0641\u0627\u0631\u063A)",
      pending_changes: "\u062A\u063A\u064A\u064A\u0631\u0627\u062A \u0645\u0639\u0644\u0642\u0629",
      commit: "\u062D\u0641\u0638",
      discard: "\u062A\u062C\u0627\u0647\u0644",
      undo: "\u062A\u0631\u0627\u062C\u0639",
      filter_panel: "\u0644\u0648\u062D\u0629 \u0627\u0644\u0641\u0644\u0627\u062A\u0631",
      show_all: "\u0625\u0638\u0647\u0627\u0631 \u0627\u0644\u0643\u0644",
      pin: "\u062A\u062B\u0628\u064A\u062A",
      no_data: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0628\u064A\u0627\u0646\u0627\u062A",
      no_data_description: "\u062D\u0627\u0648\u0644 \u062A\u0639\u062F\u064A\u0644 \u0645\u0639\u0627\u064A\u064A\u0631 \u0627\u0644\u0628\u062D\u062B \u0623\u0648 \u0627\u0644\u062A\u0635\u0641\u064A\u0629",
      error_title: "\u062A\u0639\u0630\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A",
      error_generic: "\u062D\u062F\u062B \u062E\u0637\u0623 \u063A\u064A\u0631 \u0645\u062A\u0648\u0642\u0639 \u0623\u062B\u0646\u0627\u0621 \u062A\u062D\u0645\u064A\u0644 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062C\u062F\u0648\u0644",
      retry: "\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629",
      dismiss: "\u0625\u063A\u0644\u0627\u0642",
      new_btn: "\u062C\u062F\u064A\u062F",
      edit_btn: "\u062A\u0639\u062F\u064A\u0644",
      delete_btn: "\u062D\u0630\u0641",
      print_btn: "\u0637\u0628\u0627\u0639\u0629",
      search: "\u0628\u062D\u062B",
      quick_filter: "\u0645\u0631\u0634\u062D \u0633\u0631\u064A\u0639",
      filter: "\u062A\u0635\u0641\u064A\u0629",
      enter: "\u0623\u062F\u062E\u0644",
      from: "\u0645\u0646",
      to: "\u0625\u0644\u0649",
      select: "\u0627\u062E\u062A\u0631",
      select_option: "\u0627\u062E\u062A\u0631 \u062E\u064A\u0627\u0631\u064B\u0627",
      export_btn: "\u062A\u0635\u062F\u064A\u0631",
      export_csv: "\u062A\u0635\u062F\u064A\u0631 \u0643\u0640 CSV",
      copy_selected: "\u0646\u0633\u062E \u0627\u0644\u0645\u062D\u062F\u062F",
      export_excel: "\u062A\u0635\u062F\u064A\u0631 \u0643\u0640 Excel",
      export_json: "\u062A\u0635\u062F\u064A\u0631 \u0643\u0640 JSON",
      export_selected: "\u062A\u0635\u062F\u064A\u0631 \u0627\u0644\u0645\u062D\u062F\u062F",
      apply_filter: "\u062A\u0637\u0628\u064A\u0642 \u0627\u0644\u062A\u0635\u0641\u064A\u0629",
      clear_filter: "\u0645\u0633\u062D"
    }
  },
  ja: {
    captions: {
      Add: "\u65B0\u898F",
      Edit: "\u7DE8\u96C6",
      Delete: "\u524A\u9664",
      Print: "\u5370\u5237",
      Search: "\u691C\u7D22",
      Filter: "\u7D5E\u308A\u8FBC\u307F",
      Apply: "\u9069\u7528",
      Clear: "\u30AF\u30EA\u30A2",
      Select: "-- \u9078\u629E --",
      SelectAll: "\u3059\u3079\u3066\u9078\u629E",
      SelectRow: "\u884C\u3092\u9078\u629E",
      From: "\u304B\u3089",
      To: "\u307E\u3067",
      Enter: "\u5165\u529B ",
      Ok: "\u4FDD\u5B58",
      Cancel: "\u30AD\u30E3\u30F3\u30BB\u30EB",
      Previous: "\u524D\u3078",
      Next: "\u6B21\u3078",
      Retry: "\u518D\u8A66\u884C",
      Dismiss: "\u9589\u3058\u308B",
      LoadError: "\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F",
      LoadErrorHint: "\u30C6\u30FC\u30D6\u30EB\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u4E2D\u306B\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F",
      NoData: "\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093",
      Showing: "\u8868\u793A",
      Of: "\u4EF6\u4E2D",
      Required: "\u3053\u306E\u9805\u76EE\u306F\u5FC5\u9808\u3067\u3059",
      InvalidEmail: "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u306E\u5F62\u5F0F\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093",
      InvalidFormat: "\u5F62\u5F0F\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093",
      FieldsMatch: "\u5165\u529B\u5185\u5BB9\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093",
      InvalidValue: "\u5024\u304C\u7121\u52B9\u3067\u3059",
      ValidationFailed: "\u691C\u8A3C\u306B\u5931\u6557\u3057\u307E\u3057\u305F",
      MinLength: (n) => `${n} \u6587\u5B57\u4EE5\u4E0A\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044`,
      MaxLength: (n) => `${n} \u6587\u5B57\u4EE5\u4E0B\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044`,
      MinValue: (n) => `${n} \u4EE5\u4E0A\u306E\u5024\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044`,
      MaxValue: (n) => `${n} \u4EE5\u4E0B\u306E\u5024\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044`,
      ConfirmDelete: "\u3053\u306E\u30C7\u30FC\u30BF\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F",
      Discard: "\u5909\u66F4\u3092\u7834\u68C4\u3057\u307E\u3059\u304B\uFF1F",
      DiscardMessage: "\u4FDD\u5B58\u3055\u308C\u3066\u3044\u306A\u3044\u5909\u66F4\u304C\u3042\u308A\u307E\u3059\u3002\u9589\u3058\u307E\u3059\u304B\uFF1F",
      AnErrorOccurred: "\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F"
    },
    table: {
      showing: "\u8868\u793A",
      of: "\u4EF6\u4E2D",
      loading: "\u8AAD\u307F\u8FBC\u307F\u4E2D",
      load_more: "\u3055\u3089\u306B\u8AAD\u307F\u8FBC\u3080",
      columns: "\u5217",
      select_row: "\u884C\u3092\u9078\u629E",
      select_all: "\u3059\u3079\u3066\u306E\u884C\u3092\u9078\u629E",
      toggle_group: "\u30B0\u30EB\u30FC\u30D7\u306E\u958B\u9589",
      toggle_node: "\u30D6\u30E9\u30F3\u30C1\u306E\u958B\u9589",
      facet_clear: "\u30AF\u30EA\u30A2",
      facet_blank: "(\u7A7A)",
      pending_changes: "\u4FDD\u7559\u4E2D\u306E\u5909\u66F4",
      commit: "\u78BA\u5B9A",
      discard: "\u7834\u68C4",
      undo: "\u5143\u306B\u623B\u3059",
      filter_panel: "\u30D5\u30A3\u30EB\u30BF\u30FC\u30D1\u30CD\u30EB",
      show_all: "\u3059\u3079\u3066\u8868\u793A",
      pin: "\u56FA\u5B9A",
      no_data: "\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093",
      no_data_description: "\u691C\u7D22\u6761\u4EF6\u3084\u30D5\u30A3\u30EB\u30BF\u30FC\u3092\u8ABF\u6574\u3057\u3066\u304F\u3060\u3055\u3044",
      error_title: "\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093",
      error_generic: "\u30C6\u30FC\u30D6\u30EB\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u4E2D\u306B\u4E88\u671F\u3057\u306A\u3044\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F",
      retry: "\u518D\u8A66\u884C",
      dismiss: "\u9589\u3058\u308B",
      new_btn: "\u65B0\u898F",
      edit_btn: "\u7DE8\u96C6",
      delete_btn: "\u524A\u9664",
      print_btn: "\u5370\u5237",
      search: "\u691C\u7D22",
      quick_filter: "\u30AF\u30A4\u30C3\u30AF\u30D5\u30A3\u30EB\u30BF\u30FC",
      filter: "\u7D5E\u308A\u8FBC\u307F",
      enter: "\u5165\u529B",
      from: "\u304B\u3089",
      to: "\u307E\u3067",
      select: "\u9078\u629E",
      select_option: "\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044",
      export_btn: "\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
      export_csv: "CSV\u3067\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
      copy_selected: "\u9078\u629E\u884C\u3092\u30B3\u30D4\u30FC",
      export_excel: "Excel \u3067\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
      export_json: "JSON \u3067\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
      export_selected: "\u9078\u629E\u9805\u76EE\u3092\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
      apply_filter: "\u30D5\u30A3\u30EB\u30BF\u30FC\u3092\u9069\u7528",
      clear_filter: "\u30AF\u30EA\u30A2"
    }
  },
  de: {
    captions: {
      Add: "Neu",
      Edit: "Bearbeiten",
      Delete: "L\xF6schen",
      Print: "Drucken",
      Search: "Suchen",
      Filter: "Filtern",
      Apply: "Anwenden",
      Clear: "Leeren",
      Select: "-- Ausw\xE4hlen --",
      SelectAll: "Alle ausw\xE4hlen",
      SelectRow: "Zeile ausw\xE4hlen",
      From: "Von",
      To: "bis",
      Enter: "Eingeben ",
      Ok: "Speichern",
      Cancel: "Abbrechen",
      Previous: "Zur\xFCck",
      Next: "Weiter",
      Retry: "Erneut versuchen",
      Dismiss: "Schlie\xDFen",
      LoadError: "Daten konnten nicht geladen werden",
      LoadErrorHint: "Beim Laden der Tabellendaten ist ein Fehler aufgetreten",
      NoData: "Keine Daten vorhanden",
      Showing: "Angezeigt",
      Of: "von",
      Required: "Dieses Feld ist erforderlich",
      InvalidEmail: "Ung\xFCltiges E-Mail-Format",
      InvalidFormat: "Ung\xFCltiges Format",
      FieldsMatch: "Eingaben m\xFCssen \xFCbereinstimmen",
      InvalidValue: "Ung\xFCltiger Wert",
      ValidationFailed: "Validierung fehlgeschlagen",
      MinLength: (n) => `Mindestens ${n} Zeichen`,
      MaxLength: (n) => `H\xF6chstens ${n} Zeichen`,
      MinValue: (n) => `Mindestens ${n}`,
      MaxValue: (n) => `H\xF6chstens ${n}`,
      ConfirmDelete: "Diese Daten l\xF6schen?",
      Discard: "\xC4nderungen verwerfen?",
      DiscardMessage: "Es gibt ungespeicherte \xC4nderungen. Formular schlie\xDFen?",
      AnErrorOccurred: "Ein Fehler ist aufgetreten"
    },
    table: {
      showing: "Angezeigt",
      of: "von",
      loading: "Wird geladen",
      load_more: "Mehr laden",
      columns: "Spalten",
      select_row: "Zeile ausw\xE4hlen",
      select_all: "Alle Zeilen ausw\xE4hlen",
      toggle_group: "Gruppe ein-/ausklappen",
      toggle_node: "Zweig ein-/ausklappen",
      facet_clear: "Leeren",
      facet_blank: "(leer)",
      pending_changes: "offene \xC4nderungen",
      commit: "\xDCbernehmen",
      discard: "Verwerfen",
      undo: "R\xFCckg\xE4ngig",
      filter_panel: "Filterbereich",
      show_all: "Alle anzeigen",
      pin: "Fixieren",
      no_data: "Keine Daten vorhanden",
      no_data_description: "Passen Sie Ihre Such- oder Filterkriterien an",
      error_title: "Daten konnten nicht geladen werden",
      error_generic: "Beim Laden der Tabellendaten ist ein unerwarteter Fehler aufgetreten",
      retry: "Erneut versuchen",
      dismiss: "Schlie\xDFen",
      new_btn: "Neu",
      edit_btn: "Bearbeiten",
      delete_btn: "L\xF6schen",
      print_btn: "Drucken",
      search: "Suchen",
      quick_filter: "Schnellfilter",
      filter: "Filtern",
      enter: "Eingeben",
      from: "Von",
      to: "bis",
      select: "Ausw\xE4hlen",
      select_option: "Bitte ausw\xE4hlen",
      export_btn: "Export",
      export_csv: "Als CSV exportieren",
      copy_selected: "Ausgew\xE4hlte Zeilen kopieren",
      export_excel: "Als Excel exportieren",
      export_json: "Als JSON exportieren",
      export_selected: "Auswahl exportieren",
      apply_filter: "Filter anwenden",
      clear_filter: "Leeren"
    }
  }
};
function translate(key, locale) {
  const resolve = (set) => {
    const flat = set[key];
    if (typeof flat === "string") return flat;
    const walked = key.split(".").reduce((o, part) => o == null ? o : o[part], set);
    return typeof walked === "string" ? walked : void 0;
  };
  return resolve(messages[locale ?? "en"] ?? messages.en) ?? resolve(messages.en) ?? key;
}
var rtlLocales = ["ar", "he", "fa", "ur"];
function isRtl(locale) {
  const lang = String(locale ?? "").toLowerCase().split("-")[0];
  return rtlLocales.includes(lang);
}

// src/js/pager.js
function pagination(c, m) {
  let current = c;
  let last = m;
  let delta = 1;
  let left = current - delta;
  let right = current + delta + 1;
  let range = [];
  let rangeWithDots = [];
  let i;
  for (i = 1; i <= last; i++) {
    if (i == 1 || i == last || i >= left && i < right) {
      range.push(i);
    }
  }
  let l = 0;
  range.forEach((i2) => {
    if (l) {
      if (i2 - l === 2) {
        rangeWithDots.push(l + 1);
      } else if (i2 - l !== 1) {
        rangeWithDots.push("...");
      }
    }
    rangeWithDots.push(i2);
    l = i2;
  });
  return rangeWithDots;
}

// src/js/sort.js
var smallNumber = ["", "\xB9", "\xB2", "\xB3", "\u2074", "\u2075", "\u2076", "\u2077", "\u2078", "\u2079"];
function toggleSort(sort, col, sorting) {
  if (sorting == "multiple") {
    let idx = sort.findIndex((e) => e.col == col);
    if (idx > -1) {
      if (sort[idx].sort == "asc") {
        sort[idx].sort = "desc";
      } else {
        sort.splice(idx, 1);
      }
    } else {
      sort.push({ col, sort: "asc" });
    }
  } else if (sorting == "single") {
    if (sort[0]?.col == col) {
      if (sort[0].sort == "asc") {
        sort[0].sort = "desc";
      } else {
        sort = [];
      }
    } else {
      sort = [{ col, sort: "asc" }];
    }
  }
  return sort;
}
function sortIndex(sort, field, sorting) {
  if (sorting == "multiple" || sort.length > 1) {
    let idx = sort.findIndex((e) => e.col == field) + 1;
    return smallNumber[idx] ?? String(idx);
  } else {
    return "";
  }
}
function ariaSortValue(sort, col, sorting, sortable) {
  if (!sorting || sorting === "none" || !sortable[col]) return void 0;
  const row = sort.find((e) => e.col == col);
  return row ? row.sort === "asc" ? "ascending" : "descending" : "none";
}

// src/js/paging.js
function pageCount(total, size) {
  return Math.ceil(total / size);
}
function firstDisplayed(size, pos, total) {
  if (!total) return 0;
  return size * pos + 1;
}
function lastDisplayed(size, pos, count, total) {
  if (!total) return 0;
  let last = pos + 1 == count ? total : size * (pos + 1);
  return last;
}

// src/js/fetching.js
function localPage(data, sort, pos, size) {
  let rows = [...data];
  if (sort.length) {
    rows.sort((a, b) => {
      for (let sortField of sort) {
        let field = sortField.col;
        let sortOrder = sortField.sort;
        if (a[field] < b[field]) return sortOrder === "asc" ? -1 : 1;
        if (a[field] > b[field]) return sortOrder === "asc" ? 1 : -1;
      }
      return 0;
    });
  }
  let total = data.length;
  let count = Math.floor(total / size) + (total % size ? 1 : 0);
  const page = Math.max(0, Math.min(pos || 0, Math.max(0, count - 1)));
  rows = rows.slice(page * size, (page + 1) * size);
  return { rows, total, count, pos: page };
}
function decodeRows(rows, fields) {
  if (fields.some((e) => e.decoder)) {
    rows.forEach((r) => {
      fields.filter((e) => e.decoder).forEach((f) => {
        const decoder = f.decoder;
        if (decoder) r[f.name] = decoder(r[f.name], f.name, r);
      });
    });
  }
  return rows;
}
function quickMatch(rows, term, cols) {
  const terms = String(term ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0 || cols.length === 0) return rows;
  return rows.filter((r) => {
    const hay = cols.map((c) => String(r[c] ?? "").toLowerCase());
    return terms.every((t) => hay.some((h) => h.includes(t)));
  });
}
function localMatch(rows, params, fields) {
  const wireToName = new Map(
    fields.map((f) => [f.queryPrefix ? `${f.queryPrefix}.${f.name}` : f.name, f.name])
  );
  const keyOf = (entry) => entry.name ?? wireToName.get(entry.col) ?? entry.col;
  const numeric = (a, b) => {
    const na = Number(a);
    const nb = Number(b);
    return String(a).trim() !== "" && String(b).trim() !== "" && Number.isFinite(na) && Number.isFinite(nb) ? [na, nb] : null;
  };
  const cmp = (a, b) => {
    const pair = numeric(a, b);
    if (pair) return pair[0] < pair[1] ? -1 : pair[0] > pair[1] ? 1 : 0;
    const sa = String(a ?? "").toLowerCase();
    const sb = String(b ?? "").toLowerCase();
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  };
  const equals = (a, b) => cmp(a, b) === 0;
  const literal = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const like = (value, term, { front = false, back = false, negate = false, wild = false } = {}) => {
    const pattern = wild ? literal(term).replace(/%/g, "[\\s\\S]*").replace(/_/g, "[\\s\\S]") : literal(term);
    const rx = new RegExp(`${front ? "^" : ""}${pattern}${back ? "$" : ""}`, "i");
    return negate !== rx.test(String(value ?? ""));
  };
  const condition = (entry, wild = false) => {
    const value = String(entry.value ?? "").trim();
    const value2 = String(entry.value2 ?? "").trim();
    if (value === "") return () => true;
    const key = keyOf(entry);
    const op = String(entry.op || "LIKE").toUpperCase();
    switch (op) {
      case "LIKE":
      case "CONTAINS":
      case "CONTAIN":
        return (r) => like(r[key], value, { wild });
      case "NOT LIKE":
      case "NOT CONTAINS":
      case "NOT CONTAIN":
        return (r) => like(r[key], value, { negate: true, wild });
      case "STARTS":
      case "START":
        return (r) => like(r[key], value, { front: true, wild });
      case "ENDS":
      case "END":
        return (r) => like(r[key], value, { back: true, wild });
      case "IS NULL":
        return (r) => r[key] == null;
      case "IS NOT NULL":
        return (r) => r[key] != null;
      case "BETWEEN":
        return value2 === "" ? () => true : (r) => cmp(r[key], value) >= 0 && cmp(r[key], value2) <= 0;
      case "IN":
      case "NOT IN": {
        const items = value.split("|").map((s) => s.trim()).filter(Boolean);
        if (items.length === 0) return () => true;
        return (r) => items.some((item) => equals(r[key], item)) === (op === "IN");
      }
    }
    const c = op === "!=" ? "<>" : op;
    if (!["=", "<>", "<", "<=", ">", ">="].includes(c)) return () => true;
    switch (c) {
      case "=":
        return (r) => equals(r[key], value) || value2 !== "" && equals(r[key], value2);
      case "<>":
        return (r) => !equals(r[key], value) && (value2 === "" || !equals(r[key], value2));
      case "<":
        return (r) => cmp(r[key], value) < 0 || value2 !== "" && cmp(r[key], value2) > 0;
      case "<=":
        return (r) => cmp(r[key], value) <= 0 || value2 !== "" && cmp(r[key], value2) >= 0;
      case ">":
        return (r) => cmp(r[key], value) > 0 && (value2 === "" || cmp(r[key], value2) < 0);
      default:
        return (r) => cmp(r[key], value) >= 0 && (value2 === "" || cmp(r[key], value2) <= 0);
    }
  };
  let out = rows.filter((r) => (params.limit ?? []).every((entry) => condition(entry, true)(r)));
  out = out.filter((r) => (params.filter ?? []).every((entry) => condition(entry)(r)));
  const search = String(params.search ?? "").trim();
  if (search !== "") {
    const parts = (params.searchable ?? []).map((entry) => condition({ ...entry, value: search }));
    if (parts.length > 0) out = out.filter((r) => parts.some((part) => part(r)));
  }
  return out;
}
function pageFromResponse(response, size, requestedPos) {
  let total = response.total || 0;
  let count = Math.ceil(total / size);
  let pos = response.pos ?? requestedPos;
  return { total, count, pos };
}

// src/js/util.js
var isFunction = (f) => Boolean(f && typeof f === "function");
function secureRandom(max) {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  const maxUint32 = 4294967295;
  if (array[0] >= maxUint32 - maxUint32 % max) {
    return secureRandom(max);
  }
  return array[0] % max;
}
function ffOptions(option) {
  if (Array.isArray(option))
    return option.some((e) => typeof e === "string") ? option.map((e) => typeof e === "string" ? { value: e, label: e } : e) : option;
  if (!option) return [];
  let opts = option.split("|");
  if (opts[0].match(/#/)) {
    return opts.map((e) => {
      let [label, value] = e.split("#", 2);
      return { label, value };
    });
  } else {
    return opts.map((e) => ({ value: e, label: e }));
  }
}
function escapeHtml(value) {
  const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (c) => MAP[c]);
}
function saveAs(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}

// src/js/exporting.js
function toCsv(titles, cols, rows) {
  const cell = (v) => {
    if (v === void 0) return "";
    if (v === null) return "null";
    if (typeof v === "string") {
      if (/^[=+@]/.test(v)) v = "'" + v;
      return '"' + v.replace(/"/g, '""') + '"';
    }
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    return '"' + JSON.stringify(v).replace(/"/g, '""') + '"';
  };
  const header = titles.map(cell).join(",");
  const lines = rows.map((row) => {
    const values = cols.map((col) => cell(row[col]));
    return values.join(",");
  });
  return "\uFEFF" + header + "\n" + lines.join("\n");
}
function toTsv(titles, cols, rows) {
  const cell = (v) => String(v ?? "").replace(/[\t\n\r]+/g, " ");
  const header = titles.map(cell).join("	");
  const lines = rows.map((row) => cols.map((col) => cell(row[col])).join("	"));
  return [header, ...lines].join("\n");
}
function toJson(titles, cols, rows) {
  return rows.map((row) => {
    const obj = {};
    cols.forEach((col, i) => {
      obj[titles[i] || col] = row[col];
    });
    return obj;
  });
}
function toXlsHtml(titles, cols, rows) {
  const parts = ["\uFEFF<table><thead><tr>"];
  titles.forEach((t) => {
    parts.push("<th>" + t + "</th>");
  });
  parts.push("</tr></thead><tbody>");
  rows.forEach((row) => {
    parts.push("<tr>");
    cols.forEach((col) => {
      const val = row[col];
      parts.push(
        "<td>" + (val != null ? String(val).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : "") + "</td>"
      );
    });
    parts.push("</tr>");
  });
  parts.push("</tbody></table>");
  return parts.join("");
}

// src/js/http.js
function fetchData(url, data, json = true, csrfToken = null) {
  return new Promise((resolve, reject) => {
    let config = {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
      headers: {}
    };
    if (json) {
      config.headers["Content-Type"] = "application/json";
    }
    csrfToken ??= /** @type {any} */
    globalThis.csrfToken;
    if (!csrfToken) {
      reject("CSRF token is missing; request was not sent");
      return;
    }
    config.headers["X-CSRF-TOKEN"] = csrfToken;
    if (data instanceof FormData && !data.has("__RequestVerificationToken")) {
      data.append("__RequestVerificationToken", csrfToken);
    }
    fetch(url, config).then(async (response) => {
      const text = await response.text();
      try {
        const json2 = JSON.parse(text);
        return json2;
      } catch (err) {
        switch (response.status) {
          case 401:
            reject(
              `Unauthorized access. Your session may be expired, please relogin`
            );
            break;
          case 403:
            reject(`Access denied!`);
            break;
          case 400:
            if (text.includes("antiforgery")) {
              reject(
                `Invalid CSRF token. Your session may have expired, please refresh the page.`
              );
            } else {
              reject(`Bad request: ${text}`);
            }
            break;
          default:
            let match;
            if (match = text.match(/Your support ID is: (\w+)/)) {
              reject(`WAF rejection<br>${match[0]}`);
            } else if (match = text.match(
              /<span class="text-xl font-bold">Forbidden<\/span>/
            )) {
              reject(`403 - Access forbidden`);
            } else if (match = text.match(/input name="password" id="password"/)) {
              reject(`Session expired - please relogin`);
            } else if (match = text.match(/Error: (.*)/)) {
              reject(match[0]);
            } else {
              reject(`${response.status} - ${response.statusText}`);
            }
        }
      }
    }).then((json2) => {
      if (json2.code) {
        reject(json2.status + "<br/><br/>" + json2.text);
      } else if (json2.success) {
        resolve(json2.data);
      } else {
        const error = {
          message: json2.message || (typeof json2.data === "string" ? json2.data : "Request failed"),
          errors: json2.data && typeof json2.data === "object" && !Array.isArray(json2.data) ? json2.data : null,
          toString() {
            return this.message;
          }
        };
        reject(error);
      }
    }).catch((e) => reject(e));
  });
}

// src/templates/dialog.html
var dialog_default = '<div class="w-full max-w-md rounded-lg bg-white p-6 text-center shadow-xl">%ICONS%<h3 class="py-2 text-xl font-bold text-neutral-700">%TITLE%</h3><ul class="mx-2 mb-5 w-full list-disc text-start text-sm font-normal text-neutral-600 %ALIGN%">%MESSAGE%</ul><div class="mb-4 flex justify-center gap-2">%BUTTONS%</div></div>\n';

// src/js/dialog.js
var ICONS = {
  info: `<svg class="mx-auto text-ff-accent size-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
  warning: `<svg class="mx-auto text-amber-500 size-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
  error: `<svg class="mx-auto text-ff-danger size-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
  confirm: `<svg class="mx-auto text-neutral-500 size-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`
};
function openDialog(opts) {
  return new Promise((resolve) => {
    const el = (
      /** @type {HTMLDialogElement} */
      document.createElement("dialog")
    );
    el.className = "fixed inset-0 m-auto w-fit h-fit backdrop:bg-black/50";
    document.body.append(el);
    const buttons = opts.buttons ?? [
      { title: opts.okTitle ?? "Ok", type: "ok", onclick: opts.onOk },
      ...opts.cancelTitle ? [{ title: opts.cancelTitle, type: "cancel" }] : []
    ];
    el.innerHTML = dialog_default.replace("%ICONS%", ICONS[opts.type ?? "info"] ?? "").replace("%TITLE%", opts.title ?? "").replace("%ALIGN%", opts.align === "center" ? "text-center" : "").replace("%MESSAGE%", opts.message ?? "").replace("%BUTTONS%", buttons.map(
      (b, i) => `
                        <button type="button" data-ff-button="${i}" class="min-w-24 rounded-md border border-neutral-200 px-4 py-2 text-sm ${b.type === "ok" ? "bg-ff-accent text-white hover:bg-ff-accent/90" : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"}">${b.title}</button>`
    ).join(""));
    const ctrl = {
      close(value) {
        el.close(value === void 0 ? "" : value);
      }
    };
    el.querySelectorAll("button[data-ff-button]").forEach((btn) => {
      const def = buttons[Number(btn.getAttribute("data-ff-button"))];
      btn.addEventListener("click", () => {
        if (typeof def.onclick === "function") {
          def.onclick.call(ctrl);
        }
        if (!el.open) return;
        ctrl.close(def.type === "ok" ? "ok" : "cancel");
      });
    });
    el.addEventListener(
      "close",
      () => {
        el.remove();
        const value = el.returnValue;
        resolve(value === "ok" ? true : value === "cancel" ? false : value || void 0);
      },
      { once: true }
    );
    el.showModal();
  });
}
function showPopup(opt) {
  return openDialog(opt);
}
function popupDialog(title, message, onOk, _inputs) {
  return (
    /** @type {Promise<boolean | undefined>} */
    openDialog({
      title: title || "Konfirmasi",
      message,
      type: "confirm",
      okTitle: "Ok",
      cancelTitle: "Cancel",
      onOk
    })
  );
}
function renderMessage(message) {
  if (message && typeof message === "object") return message.message ?? "";
  return message ?? "";
}
function notice(type, fallbackTitle, message, title, onOk) {
  return (
    /** @type {Promise<boolean | undefined>} */
    openDialog({
      title: title || fallbackTitle,
      message: renderMessage(message),
      type,
      okTitle: type === "error" ? "Ok" : "Ok",
      onOk
    })
  );
}
function popupError(message, title, onOk) {
  return notice("error", "Error", message, title, onOk);
}
function popupWarning(message, title, onOk) {
  return notice("warning", "Warning", message, title, onOk);
}
function popupInfo(message, title, onOk) {
  return notice("info", "Information", message, title, onOk);
}

// src/js/fftable.js
var gridsOnPage = 0;
function FFTable(settings) {
  gridsOnPage += 1;
  const number = new Intl.NumberFormat(
    settings.locale ?? /** @type {any} */
    globalThis.LOCALE,
    {
      style: "decimal",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }
  );
  return {
    meta: {
      loading: false,
      saving: false,
      progressiveLoading: false
    },
    state: {
      total: 0,
      count: 0,
      pos: 0,
      lastSelectedIndex: -1,
      rowState: [],
      // UI state for each row - objects like {selected: boolean, highlighted: boolean, etc.}
      observers: /* @__PURE__ */ new Set(),
      eventListeners: /* @__PURE__ */ new Map(),
      cursorIndex: -1,
      // Track cursor position separately from selection
      pendingOps: [],
      // staged {oper, pk, data, before, row, index} transactions (see commitChanges)
      reqSeq: 0
      // id of the newest dispatched request; older responses are discarded
    },
    params: {
      pos: 0,
      size: 10,
      limit: 0,
      sort: [],
      searchable: [],
      filter: [],
      fields: []
    },
    // settings for the developer to override
    fields: [],
    // Every word the grid shows. Defaults are English (the neutral library
    // language); the `locale` option overlays the matching dictionary from
    // i18n.js, and a page overrides any entry last: captions: { Ok: 'Save' }
    captions: {
      Add: "New",
      Edit: "Edit",
      Delete: "Delete",
      Print: "Print",
      Search: "Search",
      Filter: "Filter",
      Apply: "Apply",
      Clear: "Clear",
      Select: "-- Select --",
      SelectAll: "Select all",
      SelectRow: "Select row",
      From: "From",
      To: "To",
      Enter: "Enter ",
      Ok: "Save",
      Cancel: "Cancel",
      Previous: "Previous",
      Next: "Next",
      Retry: "Retry",
      Dismiss: "Dismiss",
      LoadError: "Failed to load data",
      LoadErrorHint: "An error occurred while loading data",
      NoData: "No data available",
      Showing: "Showing",
      Of: "of",
      // Messages of the built-in validation rules. Those with a number take it as an argument.
      Required: "This field is required",
      InvalidEmail: "Invalid email format",
      InvalidFormat: "Invalid format",
      FieldsMatch: "Fields must match",
      InvalidValue: "Invalid value",
      ValidationFailed: "Validation failed",
      MinLength: (n) => `Minimum ${n} characters`,
      MaxLength: (n) => `Maximum ${n} characters`,
      MinValue: (n) => `Minimum ${n}`,
      MaxValue: (n) => `Maximum ${n}`,
      ConfirmDelete: "Delete this data?",
      Discard: "Discard changes?",
      DiscardMessage: "Unsaved changes on this form. Close it?",
      AnErrorOccurred: "An error occurred"
    },
    form: {
      id: "form_" + crypto.randomUUID(),
      modalId: "modal" + crypto.randomUUID(),
      onFirstLoad: null,
      // runs once, after the first fetch succeeds; populates form data and options
      onShow: null,
      // before show event
      onSubmitted: null,
      // after a successful submit
      watch: []
      // watch list of select/radio for cascading select purpose, e.g. list of city is depend on province value
    },
    table: {
      id: "table" + crypto.randomUUID(),
      masterId: "",
      // master table id, for master-slave tables
      onMasterChange: null,
      // master change handler, returns the wire limit conditions
      onFetched: null,
      // after every load
      onInit: null,
      // after the component is initialized
      containerId: "tabCont_" + crypto.randomUUID(),
      addable: true,
      editable: true,
      deletable: true,
      searchBox: true,
      printable: false,
      exportable: false,
      // CSV, JSON, XLS export dropdown in the toolbar (PHP fork feature)
      selection: "single",
      // none, single, multiple
      selectionCheckbox: false,
      sorting: "multiple",
      // single, multiple
      toolbar: [],
      limit: [],
      showToolbar: true,
      showFilter: false,
      sort: [],
      // initial sorting [{ col: colname, sort: 'asc' }]
      pageSize: 30,
      formatter: {},
      sortable: {},
      // default true, set this property to false to set unsortable
      noDataMessage: "",
      // empty → t('table.no_data') supplies the localized text
      noDataDescription: "",
      // empty → t('table.no_data_description')
      density: "normal",
      // compact tightens cell padding
      containerClass: "max-h-[60vh]",
      // extra class on the scroll container; pairs with containerId
      rowClass: "",
      width: "lg",
      // sm, md, lg, dynamic, full — page width of the table wrapper
      actions: {},
      // overrides: add(), edit(data), del(data), csv(rows), json(rows), excel(rows), print(rows)
      deferLoading: false,
      progressiveLoad: false,
      resizable: true,
      // drag the column edge to resize; double-click resets
      columnsMenu: false,
      // toolbar menu to show/hide columns
      stateKey: "",
      // stable localStorage key for the column layout
      transactional: false
      // wire grids: stage add/edit/del locally (protocol §4.3 bulk), commit or discard as one transaction
    },
    // built-in formatter
    // stores the ui state
    // stores the parameters passed in query string
    // table state
    queryColumns: {},
    // field name → wire column (from queryPrefix); built in init
    cols: [],
    // table columns
    titles: [],
    colWidths: {},
    // name → px; empty = auto layout, rendering identical to a page without widths
    paging: [],
    rows: [],
    // stores the table rows
    sort: [],
    // of { col, sort } e.g. { col: 'date', sort: 'asc' }
    // Get array of selected row indices for backward compatibility
    get selection() {
      return this.state.rowState.map((state, index) => state.selected ? index : null).filter((index) => index !== null);
    },
    // form
    data: {},
    errors: {},
    formModal: null,
    firstLoadDone: false,
    // form.onFirstLoad runs once, after the first fetch succeeds
    // initial setup before interaction
    init() {
      let coreField = ["fields", "table", "form", "captions"];
      coreField.forEach((section) => {
        if (section === "captions") {
          Object.assign(this[section], messages[settings.locale ?? this.locale]?.captions);
        }
        Object.assign(this[section], settings[section]);
      });
      Object.keys(settings).filter((k) => !coreField.includes(k)).forEach((k) => this[k] = settings[k]);
      this.data = {};
      this.errors = {};
      this.state.rowState = [];
      if (!this.form.pk) {
        this.table.deletable && console.warn(
          `FFTable: form.pk is not set, so the Delete button stays hidden (table ${this.table.id})`
        );
        this.table.deletable = false;
      } else if (typeof this.form.pk === "string") {
        this.form.pk = this.form.pk.split(/[\s,\|]+/);
      }
      this.fields.forEach((f) => {
        if (f.watch) this.form.watch.push(...f.watch);
        if (f.type?.match(/select|radio/) && !isFunction(f.formatter) && f.options) {
          f.formatter = (v) => ffOptions(f.options).find((e) => e.value == v)?.label;
        }
        if (f.type?.match(/uploader/)) {
          Object.assign(f, {
            raw: true,
            formatter: (v) => v?.downloadkey ? `<a href="/download?downloadkey=${encodeURIComponent(v.downloadkey)}" target="_blank">${escapeHtml(v.name)}</a>` : "",
            encoder: (v) => JSON.stringify(v),
            decoder: (v) => JSON.parse(v),
            default: {}
          });
        }
        if (f.formatter) this.table.formatter[f.name] = f.formatter;
        this.table.sortable[f.name] = typeof f.sortable === "boolean" ? f.sortable : true;
        f.visible = typeof f.visible === "boolean" ? f.visible : true;
        const prefix = f.queryPrefix ? `${f.queryPrefix}.` : "";
        this.queryColumns[f.name] = prefix + f.name;
        if (f.searchable) {
          this.params.searchable.push({
            col: prefix + f.name,
            op: f.searchable
          });
        }
        if (f.filter) {
          this.params.filter.push({
            title: f.title,
            col: prefix + f.name,
            name: f.name,
            op: f.filter?.op || "LIKE",
            value: "",
            facet: !!f.filter.facet
            // checkbox facet of distinct loaded values
          });
        }
        if (f.validation && typeof f.validation === "string") {
          f.validation = f.validation.split("|").reduce((acc, e) => {
            const [key, value] = e.split(":");
            acc[key] = key === "async" ? { url: value } : value;
            return acc;
          }, {});
        }
      });
      let fwOrder = this.fields.filter((e) => e.order);
      if (fwOrder.length) {
        let fwoOrder = this.fields.filter((e) => !e.order);
        if (fwoOrder) {
          let maxOrder = Math.max(...fwOrder.map((e) => e.order));
          fwoOrder.forEach((e, i) => e.order = maxOrder + i + 1);
        }
      }
      this.form.watch = [...new Set(this.form.watch)];
      this.quick = "";
      this.collapsedGroups = /* @__PURE__ */ new Set();
      this.expandedNodes = /* @__PURE__ */ new Set();
      this.childrenLoaded = /* @__PURE__ */ new Set();
      this.facets = {};
      if (this.table.parentKey && this.table.groupBy) {
        console.warn("FFTable: parentKey wins \u2014 groupBy is ignored in tree mode");
      }
      if (this.table.transactional && this.table.data) {
        console.warn("FFTable: transactional is wire-only \u2014 ignored on local grids");
      }
      this._fieldDefaults = this.fields.map((f) => ({ name: f.name, visible: f.visible, pin: f.pin }));
      if (this.table.stateKey) this.loadLayout();
      this.buildCols();
      this.form.fields = this.fields.filter((e) => !(e.virtual || e.hidden));
      this.params.fields = this.fields.filter((e) => !e.virtual).map((e) => e.queryPrefix ? e.queryPrefix + "." + e.name : e.name);
      this.params.size = this.table.pageSize;
      this.params.limit = this.table.limit;
      this.params.sort = this.table.sort;
      this.sort = this.table.sort.map((e) => ({ ...e }));
      this.pruneSort();
      if (isFunction(this.form.onFirstLoad) && this.table.deferLoading) {
        this.data = this.form.onFirstLoad(this.data);
      }
      this.urlState = gridsOnPage === 1 && !this.table.progressiveLoad;
      this.urlState && this.readUrl();
      if (isFunction(this.table.onInit)) {
        this.table.onInit(this.$data);
      }
      window.addEventListener("pagehide", () => this.cleanup());
      if (!this.table.deferLoading) {
        queueMicrotask(() => {
          const root = [...document.querySelectorAll("[data-fftable]")].find((el) => {
            const p = window.Alpine && window.Alpine.$data(el);
            return p && p.meta && p.table && p.table.containerId === this.table.containerId;
          });
          const proxy = root ? window.Alpine.$data(root) : this;
          proxy.fetch();
        });
      }
      if (this.rows.length > 0) {
        this.state.cursorIndex = 0;
        this.syncRowState();
      }
    },
    dispatch(name, detail = {}) {
      window.dispatchEvent(
        new CustomEvent(name, {
          detail,
          bubbles: true,
          // Allows events to pass the shadow DOM barrier.
          composed: true,
          cancelable: true
        })
      );
    },
    /**
     * Synchronize row state with actual rows for UI properties
     * Preserves existing UI state when possible
     */
    syncRowState() {
      const currentLength = this.state.rowState.length;
      const newLength = this.rows.length;
      if (newLength < currentLength) {
        this.state.rowState = this.state.rowState.slice(0, newLength);
      } else if (newLength > currentLength) {
        const newRowStates = Array(newLength - currentLength).fill(null).map(() => ({ selected: false }));
        this.state.rowState.push(...newRowStates);
      }
      for (let i = 0; i < newLength; i++) {
        if (!this.state.rowState[i]) {
          this.state.rowState[i] = { selected: false };
        } else if (typeof this.state.rowState[i].selected === "undefined") {
          this.state.rowState[i].selected = false;
        }
      }
      this.state.cursorIndex = this.state.cursorIndex < 0 ? newLength > 0 ? 0 : -1 : Math.min(this.state.cursorIndex, newLength - 1);
      if (this.table.parentKey) {
        const pk = this.form.pk;
        const byId = new Set(this.rows.map((r) => String(r[pk])));
        this._branchIds = new Set(
          this.rows.filter((r) => {
            const p = r[this.table.parentKey];
            return p != null && byId.has(String(p));
          }).map((r) => String(r[this.table.parentKey]))
        );
      }
    },
    /**
     * Clear all row selections. Selection is keyed by row index, so it must not
     * survive a fetch that replaces the row set (page/sort/filter changes).
     */
    clearSelection(dispatch = true) {
      const hadSelection = this.state.rowState.some((s) => s.selected);
      this.state.rowState.forEach((s) => s.selected = false);
      this.state.lastSelectedIndex = -1;
      if (hadSelection) {
        this.data = {};
        dispatch && this.dispatch("table-event", {
          event: "deselect",
          table: this.table.id
        });
      }
    },
    /**
     * Recompute page count and pagination after a local row mutation (add/delete)
     * so the footer and pager don't go stale until the next fetch.
     */
    syncPaging() {
      this.state.count = pageCount(this.state.total, this.params.size);
      this.paging = pagination(this.state.pos + 1, this.state.count);
    },
    /**
     * fetch and populate data using current state
     */
    async fetch() {
      if (this.table.data) {
        const matched = quickMatch(
          localMatch(this.table.data, this.params, this.fields),
          this.quick,
          this.cols
        );
        const { rows, total, count, pos } = localPage(
          matched,
          this.sort,
          this.params.pos,
          this.params.size
        );
        this.rows = rows;
        this.syncRowState();
        this.clearSelection();
        this.state.total = total;
        this.state.count = count;
        this.state.pos = pos;
        this.params.pos = pos;
        this.paging = pagination(this.currentPage, this.totalPages);
        setTimeout(() => {
          document.getElementById(this.table.containerId).scroll({ top: 0, left: 0, behavior: "auto" });
        }, 100);
        this._runFormInitOnce();
        isFunction(this.table.onFetched) && this.table.onFetched(this.params);
        this.saveLayout();
        this.urlState && this.writeUrl();
        return;
      }
      this.meta.loading = true;
      this.meta.error = null;
      const seq = ++this.state.reqSeq;
      try {
        const response = await fetchData(this.table.url, this.params);
        if (seq !== this.state.reqSeq) return;
        if (response) {
          let rows = decodeRows(response.subset || [], this.fields);
          if (this.table.progressiveLoad) {
            if (this.params.pos === 0) {
              this.rows = this.mergePending(rows);
              this.state.total = response.total || 0;
              this.state.count = Math.ceil(this.state.total / this.params.size);
              this.clearSelection();
            } else {
              this.rows.push(...this.mergePending(rows));
            }
            this.syncRowState();
          } else {
            this._rawRows = rows;
            rows = this.mergePending(rows);
            this.rows = quickMatch(this.applyFacets(rows), this.quick, this.cols);
            this.syncRowState();
            this.clearSelection();
            const { total, count, pos } = pageFromResponse(
              response,
              this.params.size,
              this.params.pos
            );
            this.state.total = total;
            this.state.count = count;
            this.state.pos = pos;
            this.params.pos = this.state.pos;
            this.paging = pagination(this.state.pos + 1, this.state.count);
          }
          this._runFormInitOnce();
          isFunction(this.table.onFetched) && this.table.onFetched(this.params);
          this.saveLayout();
          this.urlState && this.writeUrl();
        }
      } catch (error) {
        if (seq !== this.state.reqSeq) return;
        this.meta.error = { message: error?.message || String(error) };
        console.error("Error fetching data:", error);
      } finally {
        if (seq === this.state.reqSeq) this.meta.loading = false;
      }
    },
    // Ported from the PHP fork: recover from a failed fetch by clearing the
    // error state and trying again.
    retry() {
      this.meta.error = null;
      this.fetch();
    },
    // Runs form.onFirstLoad exactly once, after the first fetch succeeds; init() calls
    // it immediately instead when deferLoading skips fetching.
    _runFormInitOnce() {
      if (isFunction(this.form.onFirstLoad) && !this.firstLoadDone) {
        this.firstLoadDone = true;
        this.data = this.form.onFirstLoad(this.data);
      }
    },
    /**
     * Setup after FFTable construction
     */
    afterConstruct() {
      this.capturePinWidths();
      let modal = document.getElementById(this.form.modalId);
      if (modal) {
        this.formModal = modal;
      }
      this.fileUpload = this.$refs.fileUpload;
      const container = document.getElementById(this.table.containerId);
      if (container) {
        const root = container.closest("[data-fftable]");
        if (root && isRtl(this.locale) && !root.hasAttribute("dir")) {
          root.setAttribute("dir", "rtl");
        }
        this.addEventListener(container, "scroll", () => {
          const nearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 100;
          container.setAttribute(
            "data-near-bottom",
            nearBottom ? "true" : "false"
          );
          if (nearBottom && this.table.progressiveLoad && !this.meta.loading && !this.meta.progressiveLoading) {
            this.loadMore();
          }
        });
        if (this.table.progressiveLoad) {
          const observer = new IntersectionObserver(
            (entries) => {
              if (entries[0].isIntersecting && !this.meta.progressiveLoading) {
                this.loadMore();
              }
            },
            { threshold: 0.5 }
          );
          observer.observe(container);
          this.addObserver(observer);
        }
      }
      if (isFunction(this.form.onFirstLoad)) {
        this.data = this.form.onFirstLoad(this.data);
      }
    },
    /**
     * Get small number of index order to be displayed in the table
     * @param {string} field - name of the field
     * @returns {string} The small number index order
     */
    sidx(field) {
      return sortIndex(this.sort, field, this.table.sorting);
    },
    /**
     * Translate an i18n key with this table's locale (settings.locale).
     * @param {string} key
     * @returns {string}
     */
    t(key) {
      return translate(key, settings.locale);
    },
    /**
     * aria-sort attribute value for a column header
     * @param {string} col - column name
     * @returns {string | undefined} 'ascending', 'descending', 'none', or undefined
     */
    ariaSort(col) {
      return ariaSortValue(
        this.sort,
        col,
        this.table.sorting,
        this.table.sortable
      );
    },
    /**
     * Primary Key values
     * @returns {Object} The primary key values from current row
     */
    pk() {
      return this.form.pk && this.form.pk.reduce((obj, key) => {
        obj[key] = this.data[key];
        return obj;
      }, {});
    },
    /**
     * Get column definitions
     * @param {string} col - column name
     * @returns {Object} The field property for the given column
     */
    /**
     * Class string for one data row: selection state classes plus the
     * optional table.rowClass result (string, or function called per row).
     * Lives in JS (not the template) so it is unit-testable.
     * @param {number} idx - row index
     * @param {Record<string, any>} row - the row data
     * @returns {string}
     */
    rowClasses(idx, row) {
      const rc = this.table.rowClass;
      const extra = typeof rc === "function" ? String(rc(idx, row) ?? "") : String(rc ?? "");
      const base = this.state.rowState[idx]?.selected ? "bg-ff-accent-soft border-table-selected" : extra ? "border-ff-border" : "bg-white border-ff-border";
      return extra ? `${base} ${extra}` : base;
    },
    fprop(col) {
      this.fieldByName ??= new Map(this.fields.map((e) => [e.name, e]));
      return this.fieldByName.get(col) ?? this.fields.find((e) => e.name == col);
    },
    /**
     * Is this column watched?
     * @param {string} col - column name
     * @returns {boolean} True if the column is watched, false otherwise
     */
    isWatched(col) {
      return this.form.watch.indexOf(col) > -1;
    },
    /**
     * Which columns are watching this column
     * @param {string} col - column name
     * @returns {Array} The fields that are watching the given column
     */
    watcher(col) {
      return this.fields.filter((e) => e.watch?.includes(col));
    },
    get currentPage() {
      return this.state.pos + 1;
    },
    get totalPages() {
      return this.state.count;
    },
    get totalRows() {
      return this.state.total;
    },
    get firstDisplayedRow() {
      if (!this.state.total) return 0;
      return number.format(
        firstDisplayed(this.params.size, this.state.pos, this.state.total)
      );
    },
    get lastDisplayedRow() {
      if (!this.state.total) return 0;
      return number.format(
        lastDisplayed(
          this.params.size,
          this.state.pos,
          this.state.count,
          this.state.total
        )
      );
    },
    get totalDisplayedRow() {
      return number.format(this.totalRows);
    },
    /**
     * Sorting icon to be displayed in table header
     * @param {string} field - field name
     * @returns {string} The SVG icon element
     */
    getSortIcon(field) {
      const icons = {
        none: `<svg class="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 320 512">
  <path d="M27.66 224h264.7c24.6 0 36.89-29.78 19.54-47.12l-132.3-136.8c-5.406-5.406-12.47-8.107-19.53-8.107c-7.055 0-14.09 2.701-19.45 8.107L8.119 176.9C-9.229 194.2 3.055 224 27.66 224zM292.3 288H27.66c-24.6 0-36.89 29.77-19.54 47.12l132.5 136.8C145.9 477.3 152.1 480 160 480c7.053 0 14.12-2.703 19.53-8.109l132.3-136.8C329.2 317.8 316.9 288 292.3 288z"/>
</svg>`,
        asc: `<svg class="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 320 512">
  <path d="M27.66 224h264.7c24.6 0 36.89-29.78 19.54-47.12l-132.3-136.8c-5.406-5.406-12.47-8.107-19.53-8.107c-7.055 0-14.09 2.701-19.45 8.107L8.119 176.9C-9.229 194.2 3.055 224 27.66 224z"/>
</svg>`,
        desc: `<svg class="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 320 512">
  <path d="M292.3 288H27.66c-24.6 0-36.89 29.77-19.54 47.12l132.5 136.8C145.9 477.3 152.1 480 160 480c7.053 0 14.12-2.703 19.53-8.109l132.3-136.8C329.2 317.8 316.9 288 292.3 288z"/>
</svg>`
      };
      let icon = "none";
      let row = this.sort.filter((e) => e.col == field)[0];
      icon = row ? row.sort : "none";
      return icons[icon];
    },
    // toggle the sort state between 'null', 'asc' and 'desc'; shift+click
    // stacks the column into a multi-column sort regardless of the mode
    toggleSortColumn(col, multi = false) {
      this.sort = toggleSort(this.sort, col, multi ? "multiple" : this.table.sorting);
    },
    goFirstPage() {
      this.params.pos = 0;
      this.fetch();
    },
    goLastPage() {
      this.params.pos = this.state.count - 1;
      this.fetch();
    },
    goNextPage() {
      if (this.currentPage < this.totalPages) {
        this.params.pos = this.state.pos + 1;
        this.fetch();
      }
    },
    goPrevPage() {
      if (this.state.pos) {
        this.params.pos = this.state.pos - 1;
        this.fetch();
      }
    },
    goToPage(page) {
      if (page > 0 && page <= this.totalPages) {
        this.params.pos = page - 1;
        this.fetch();
      }
    },
    /**
     * The URL carries the page, sort, search and filter values (pos, q, sort=col:dir, f_<field>,
     * f2_<field>); other query parameters belong to the page and stay. Only the page's single
     * grid does this: one URL could not say which grid's state it holds.
     */
    readUrl() {
      const query = new URLSearchParams(location.search);
      const pos = query.get("pos");
      if (pos !== null) this.params.pos = Number(pos) || 0;
      const q = query.get("q");
      if (q !== null) this.params.search = q;
      const sorts = query.getAll("sort").map((entry) => {
        const [col, sort] = entry.split(":");
        return { col, sort: sort === "desc" ? "desc" : "asc" };
      }).filter(
        ({ col }) => this.fields.some((field) => field.name === col) && this.cols.includes(col)
      );
      if (sorts.length) {
        this.sort = sorts;
        this.params.sort = sorts.map((e) => ({
          ...e,
          col: this.queryColumns[e.col] ?? e.col
        }));
      }
      query.forEach((value, key) => {
        const prefix = key.startsWith("f2_") ? "f2_" : key.startsWith("f_") ? "f_" : null;
        const filter = prefix && this.params.filter.find((e) => e.name === key.slice(prefix.length));
        if (filter && prefix === "f2_") filter.value2 = value;
        else if (filter) filter.value = value;
        if (filter?.facet && filter.value !== "") filter.op = "IN";
      });
    },
    writeUrl() {
      const query = new URLSearchParams(location.search);
      [...query.keys()].filter((key) => ["pos", "q", "sort"].includes(key) || /^f2?_/.test(key)).forEach((key) => query.delete(key));
      if (this.params.pos) query.set("pos", this.params.pos);
      if (this.params.search) query.set("q", this.params.search);
      this.sort.forEach((s) => query.append("sort", `${s.col}:${s.sort}`));
      this.params.filter.forEach((f) => {
        if (f.value) query.set(`f_${f.name}`, f.value);
        if (f.value2) query.set(`f2_${f.name}`, f.value2);
      });
      const search = query.toString();
      history.replaceState(
        null,
        "",
        `${location.pathname}${search ? "?" + search : ""}${location.hash}`
      );
    },
    // Column layout: visibility + widths derive from fields (buildCols); with
    // table.stateKey set they persist under fftable.layout.<key>.
    buildCols() {
      const visible = this.fields.filter((e) => e.visible && !e.hidden).toSorted((a, b) => this.pinBand(a) - this.pinBand(b) || a.order - b.order);
      this.cols = visible.map((e) => e.name);
      this.titles = visible.map((e) => e.title);
      this.pruneSort();
    },
    pinBand(e) {
      return e.pin === "left" ? 0 : e.pin === "right" ? 2 : 1;
    },
    pruneSort() {
      this.sort = this.sort.filter((s) => this.cols.includes(s.col));
    },
    get menuFields() {
      return this.fields.filter((e) => !e.hidden).toSorted(
        (a, b) => this.pinBand(a) - this.pinBand(b) || (a.order ?? 0) - (b.order ?? 0)
      );
    },
    toggleColumn(name) {
      const field = this.fields.find((e) => e.name === name);
      if (!field) return;
      if (field.visible && this.cols.length <= 1) return;
      field.visible = !field.visible;
      this.buildCols();
      this.saveLayout();
    },
    showAllColumns() {
      this.fields.forEach((e) => {
        if (!e.hidden) e.visible = true;
      });
      this.buildCols();
      this.saveLayout();
    },
    loadLayout() {
      let raw;
      try {
        raw = localStorage.getItem("fftable.layout." + this.table.stateKey);
      } catch {
        return;
      }
      if (!raw) return;
      try {
        const saved = JSON.parse(raw);
        if (saved.v !== 1) return;
        for (const name of saved.hidden ?? []) {
          const field = this.fields.find((e) => e.name === name);
          if (field && !field.hidden) field.visible = false;
        }
        for (const [name, width] of Object.entries(saved.widths ?? {})) {
          if (this.fields.some((e) => e.name === name) && Number(width) > 0) {
            this.colWidths[name] = Number(width);
          }
        }
        for (const [name, side] of Object.entries(saved.pins ?? {})) {
          const field = this.fields.find((e) => e.name === name);
          if (field && !field.hidden && (side === "left" || side === "right")) {
            field.pin = side;
          }
        }
        const st = saved.state ?? {};
        const p = Number(st.pos);
        if (Number.isInteger(p) && p >= 0) this.params.pos = p;
        if (typeof st.search === "string") this.params.search = st.search;
        if (typeof st.quick === "string" && this.table.quickFilter) this.quick = st.quick;
        for (const entry of Array.isArray(st.filter) ? st.filter : []) {
          const target = this.params.filter.find((e) => e.name === entry.name);
          if (target) {
            target.value = String(entry.value ?? "");
            target.value2 = String(entry.value2 ?? "");
            if (target.facet && target.value !== "") target.op = "IN";
          }
        }
        if (st.facets && typeof st.facets === "object" && !Array.isArray(st.facets)) {
          const facetNames = new Set(this.params.filter.filter((e) => e.facet).map((e) => e.name));
          for (const [name, values] of Object.entries(st.facets)) {
            if (facetNames.has(name) && Array.isArray(values) && values.every((v) => typeof v === "string")) {
              this.facets[name] = values;
            }
          }
        }
      } catch {
      }
    },
    saveLayout() {
      if (!this.table.stateKey) return;
      const hidden = this.fields.filter((e) => !e.hidden && !e.visible).map((e) => e.name);
      const pins = {};
      for (const e of this.fields) {
        if (!e.hidden && e.pin) pins[e.name] = e.pin;
      }
      const state = {
        pos: this.state.pos ?? 0,
        search: String(this.params.search ?? ""),
        quick: String(this.quick ?? ""),
        filter: (this.params.filter ?? []).filter(
          (e) => String(e.value ?? "").trim() !== "" || String(e.value2 ?? "").trim() !== ""
        ).map(({ name, value, value2 }) => ({
          name,
          value: String(value ?? ""),
          value2: String(value2 ?? "")
        })),
        facets: this.table.data ? void 0 : Object.keys(this.facets ?? {}).length ? { ...this.facets } : void 0
      };
      try {
        localStorage.setItem(
          "fftable.layout." + this.table.stateKey,
          JSON.stringify({ v: 1, widths: this.colWidths, hidden, pins, state })
        );
      } catch {
      }
    },
    // Clear the saved layout + state (if any) and restore config defaults.
    resetState() {
      if (this.table.stateKey) {
        try {
          localStorage.removeItem("fftable.layout." + this.table.stateKey);
        } catch {
        }
      }
      for (const d of this._fieldDefaults ?? []) {
        const field = this.fields.find((e) => e.name === d.name);
        if (field) {
          field.visible = d.visible;
          field.pin = d.pin;
        }
      }
      this.colWidths = {};
      this.quick = "";
      this.params.search = "";
      for (const entry of this.params.filter) {
        entry.value = "";
        entry.value2 = "";
      }
      this.sort = this.table.sort.map((e) => ({ ...e }));
      this.pruneSort();
      this.params.sort = this.sort.map((e) => ({
        ...e,
        col: this.queryColumns[e.col] ?? e.col
      }));
      this.params.pos = 0;
      this.buildCols();
      this.fetch();
    },
    captureWidths() {
      document.querySelectorAll(`#${this.table.containerId} th[data-col]`).forEach((th) => {
        if (th.offsetWidth > 0) this.colWidths[th.dataset.col] = th.offsetWidth;
      });
    },
    // pinned columns need px widths; called from afterConstruct, where the DOM
    // is already rendered ($nextTick in the template), and from cyclePin — a
    // saved layout can predate a column, leaving its width undefined
    capturePinWidths() {
      if (!this.hasLeftPin && !this.hasRightPin) return;
      const missing = this.cols.some((c) => this.pinSide(c) && this.colWidths[c] == null) || this.hasLeftPin && this.selectionColumn && this.colWidths.__selection == null;
      if (missing) this.captureWidths();
    },
    startColumnResize(event, col) {
      if (event.button !== 0) return;
      event.preventDefault();
      if (this.colWidths[col] == null) this.captureWidths();
      const startX = event.clientX;
      const startWidth = this.colWidths[col] ?? 0;
      const dir = isRtl(this.locale) ? -1 : 1;
      const move = (e) => {
        if (!e.buttons) {
          up();
          return;
        }
        this.colWidths[col] = Math.min(800, Math.max(40, startWidth + dir * (e.clientX - startX)));
      };
      const up = () => {
        window.removeEventListener("mousemove", move);
        window.removeEventListener("mouseup", up);
        this.saveLayout();
      };
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
    },
    resetColumnWidth(col) {
      delete this.colWidths[col];
      this.saveLayout();
    },
    // ---- pinned columns ----------------------------------------------------
    // sticky cells need contiguous runs at the edges: pin is applied as a sort
    // band in buildCols, so offsets just sum the widths inside the run.
    get selectionColumn() {
      return !!(this.table.selection?.match(/single|multiple/) && this.table.selectionCheckbox);
    },
    get hasLeftPin() {
      return this.cols.some((c) => this.pinSide(c) === "left");
    },
    get hasRightPin() {
      return this.cols.some((c) => this.pinSide(c) === "right");
    },
    pinSide(col) {
      if (col === "__selection") return this.hasLeftPin ? "left" : "";
      return this.fields.find((e) => e.name === col)?.pin || "";
    },
    cyclePin(field) {
      field.pin = field.pin === "left" ? "right" : field.pin === "right" ? "" : "left";
      this.buildCols();
      this.capturePinWidths();
      this.saveLayout();
    },
    // sticky inset plus the seam shadow on the block's inner edge; "" when unpinned
    pinStyle(col) {
      const side = this.pinSide(col);
      if (!side) return "";
      if (col === "__selection") return "inset-inline-start: 0px";
      const widths = this.colWidths;
      const cols = this.cols;
      let px = 0;
      if (side === "left") {
        for (const c of cols) {
          if (c === col) break;
          if (this.pinSide(c) === "left") px += widths[c] ?? 0;
        }
        if (col !== "__selection" && this.selectionColumn) px += widths.__selection ?? 0;
      } else {
        let after = false;
        for (const c of cols) {
          if (c === col) after = true;
          else if (after && this.pinSide(c) === "right") px += widths[c] ?? 0;
        }
      }
      const at = cols.indexOf(col);
      const lastLeft = side === "left" && (at === -1 || !cols.slice(at + 1).some((c) => this.pinSide(c) === "left"));
      const firstRight = side === "right" && !cols.slice(0, Math.max(at, 0)).some((c) => this.pinSide(c) === "right");
      let style = side === "left" ? `inset-inline-start: ${px}px` : `inset-inline-end: ${px}px`;
      if (lastLeft || firstRight) {
        const dir = isRtl(this.locale) ? -1 : 1;
        const dx = side === "left" ? dir * 4 : dir * -4;
        style += `; box-shadow: ${dx}px 0 8px -4px rgba(0,0,0,0.15)`;
      }
      return style;
    },
    resizeColumnByKey(event, col) {
      const step = { ArrowLeft: -8, ArrowRight: 8 }[event.key];
      if (!step) return;
      event.preventDefault();
      if (this.colWidths[col] == null) this.captureWidths();
      this.colWidths[col] = Math.min(
        800,
        Math.max(40, (this.colWidths[col] ?? 0) + step * (isRtl(this.locale) ? -1 : 1))
      );
      this.saveLayout();
    },
    /**
     * Clear filter and reload
     */
    clearFilter() {
      this.params.filter.forEach((e) => {
        e.value = "";
        e.value2 = "";
      });
      this.facets = {};
      this.goFirstPage();
    },
    doSearch() {
      this.params.pos = 0;
      this.fetch();
    },
    // quick filter input: local mode re-runs the pipeline (it narrows the whole
    // dataset, so paging resets), server mode re-filters the loaded page without
    // a round trip
    applyQuickFilter() {
      if (this.table.data) {
        this.params.pos = 0;
        this.fetch();
        return;
      }
      this.rows = quickMatch(this.applyFacets(this.mergePending(this._rawRows ?? [])), this.quick, this.cols);
      this.syncRowState();
      this.clearSelection();
      this.saveLayout();
    },
    // ---- Set filter (facet checkboxes in the filter panel) ---------------
    // One feature, two honest modes: local grids filter the full dataset
    // through a params.filter IN entry (localMatch already implements IN);
    // wire grids narrow the loaded page client-side because protocol v1 has
    // no IN operator — the entry never goes out.
    // the currently checked values for one facet column, regardless of mode
    facetState(name) {
      if (this.table.data) {
        const entry = this.params.filter.find((e) => e.name === name);
        return entry ? String(entry.value || "").split("|").filter(Boolean) : [];
      }
      return this.facets[name] ?? [];
    },
    // distinct values with self-excluding counts: how many loaded rows each
    // value would gain if checked, given everything else already filtering
    facetValues(name) {
      let universe;
      if (this.table.data) {
        const params = { ...this.params, filter: this.params.filter.filter((e) => !(e.facet && e.name === name)) };
        universe = localMatch(this.table.data, params, this.fields);
      } else {
        const entries = Object.entries(this.facets).filter(([k]) => k !== name).map(([k, v]) => ({ name: k, op: "IN", value: v.join("|") }));
        universe = quickMatch(localMatch(this._rawRows ?? [], { filter: entries }, this.fields), this.quick, this.cols);
      }
      const counts = /* @__PURE__ */ new Map();
      universe.forEach((r) => {
        const key = String(r[name] ?? "");
        counts.set(key, (counts.get(key) ?? 0) + 1);
      });
      return [...counts.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value));
    },
    facetActiveCount() {
      return Object.values(this.facets ?? {}).filter((v) => v.length > 0).length;
    },
    setFacet(name, values) {
      if (this.table.data) {
        const entry = this.params.filter.find((e) => e.name === name);
        if (!entry) return;
        entry.op = "IN";
        entry.value = values.join("|");
      } else if (values.length) {
        this.facets[name] = values;
      } else {
        delete this.facets[name];
      }
      this.saveLayout();
    },
    toggleFacet(name, value) {
      const current = this.facetState(name);
      const next = current.includes(String(value)) ? current.filter((v) => v !== String(value)) : [...current, String(value)];
      this.setFacet(name, next);
      if (this.table.data) this.goFirstPage();
      else this.applyQuickFilter();
    },
    // Grouping is a pure render layer over this.rows: selection, keyboard and
    // export keep their index semantics untouched. Group order is
    // first-appearance; members keep the flat (sorted) order.
    get rowGroups() {
      if (this.table.parentKey) return this.treeEntries();
      const flat = this.rows.map((row, idx) => ({ row, idx }));
      const col = this.table.groupBy;
      if (!col) return [{ value: null, key: "", rows: flat, count: flat.length, sums: {}, collapsed: false }];
      const order = [];
      const byValue = /* @__PURE__ */ new Map();
      this.rows.forEach((row, idx) => {
        const key = row[col] == null ? "\0" : String(row[col]);
        if (!byValue.has(key)) {
          byValue.set(key, { value: row[col], key, rows: [] });
          order.push(byValue.get(key));
        }
        byValue.get(key).rows.push({ row, idx });
      });
      return order.map((group) => {
        const collapsed = this.collapsedGroups.has(group.key);
        return {
          ...group,
          count: group.rows.length,
          sums: this.groupSums(group.rows.map((r) => r.row)),
          collapsed,
          rows: collapsed ? [] : group.rows
        };
      });
    },
    // per-column sums over a group's members; a column that is not purely
    // numeric gets no sum (a blank cell, not a misleading 0)
    groupSums(members) {
      const sums = {};
      if (!members.length) return sums;
      for (const col of this.cols) {
        if (col === this.table.groupBy) continue;
        const nums = members.map((row) => Number(row[col]));
        if (nums.every(Number.isFinite)) sums[col] = nums.reduce((a, b) => a + b, 0);
      }
      return sums;
    },
    toggleGroup(key) {
      if (this.collapsedGroups.has(key)) this.collapsedGroups.delete(key);
      else this.collapsedGroups.add(key);
    },
    // ---- Tree data (table.parentKey) -------------------------------------
    // Same contract as grouping: a render layer over the flat this.rows.
    // Each visible node becomes a singleton group-shape entry so the grouped
    // template renders it unchanged; depth drives the chevron indent.
    treeEntries() {
      const pk = this.form.pk;
      const parentKey = this.table.parentKey;
      const byId = new Map(this.rows.map((row) => [String(row[pk]), row]));
      const childrenOf = /* @__PURE__ */ new Map();
      this.rows.forEach((row, idx) => {
        const p = row[parentKey];
        if (p == null || !byId.has(String(p))) return;
        const key = String(p);
        if (!childrenOf.has(key)) childrenOf.set(key, []);
        childrenOf.get(key).push({ row, idx });
      });
      const out = [];
      const walk = (entries, depth) => {
        for (const entry of entries) {
          const key = String(entry.row[pk]);
          out.push({ value: null, key, rows: [entry], count: 1, sums: {}, collapsed: false, depth });
          if (this.expandedNodes.has(key) && childrenOf.has(key)) walk(childrenOf.get(key), depth + 1);
        }
      };
      walk(
        this.rows.map((row, idx) => ({ row, idx })).filter(({ row }) => {
          const p = row[parentKey];
          return p == null || !byId.has(String(p));
        }),
        0
      );
      return out;
    },
    nodeId(row) {
      return String(row[this.form.pk]);
    },
    // show the expand chevron when we know children exist locally, or in wire
    // mode when children were never fetched (optimistic; empty answer → leaf)
    isBranch(row) {
      const key = this.nodeId(row);
      return this._branchIds?.has(key) || !this.table.data && !this.childrenLoaded.has(key);
    },
    nodeExpanded(row) {
      return this.expandedNodes.has(this.nodeId(row));
    },
    toggleNode(id) {
      const key = String(id);
      if (this.expandedNodes.has(key)) {
        this.expandedNodes.delete(key);
        return;
      }
      if (!this.childrenLoaded.has(key) && !this.table.data && this.table.url) {
        return this.loadChildren(id);
      }
      this.expandedNodes.add(key);
    },
    async loadChildren(id) {
      try {
        const field = this.fields.find((f) => f.name === this.table.parentKey);
        const col = field ? field.queryPrefix ? `${field.queryPrefix}.${field.name}` : field.name : this.table.parentKey;
        const payload = {
          ...this.params,
          pos: 0,
          // one shot: a node's children are not paged inside the tree, so ask
          // for the protocol's documented adapter clamp instead of pageSize
          // (30 default would silently truncate large sub-trees)
          size: 500,
          filter: [...this.params.filter || [], { col, op: "=", value: id }]
        };
        const response = await fetchData(this.table.url, payload);
        const rows = decodeRows(response?.subset || [], this.fields);
        this.rows.push(...this.mergePending(rows));
        this.childrenLoaded.add(String(id));
        this.expandedNodes.add(String(id));
        this.syncRowState();
      } catch (err) {
        popupError(err?.message || err);
      }
    },
    // a row inside a collapsed group or under a collapsed tree ancestor is
    // not rendered; arrows must skip it
    isRowHidden(index) {
      const row = this.rows[index];
      if (!row) return false;
      if (this.table.parentKey) {
        const pk = this.form.pk;
        const byId = new Map(this.rows.map((r) => [String(r[pk]), r]));
        let p = row[this.table.parentKey];
        while (p != null && byId.has(String(p))) {
          if (!this.expandedNodes.has(String(p))) return true;
          p = byId.get(String(p))[this.table.parentKey];
        }
        return false;
      }
      const col = this.table.groupBy;
      if (!col) return false;
      return this.collapsedGroups.has(String(row[col]));
    },
    stepCursor(dir) {
      let index = this.state.cursorIndex + dir;
      while (index >= 0 && index < this.rows.length && this.isRowHidden(index)) index += dir;
      this.moveCursor(index);
    },
    doSort(event, col) {
      this.toggleSortColumn(col, event?.shiftKey);
      this.params.sort = this.sort.map((e) => ({
        ...e,
        col: this.queryColumns[e.col]
      }));
      this.params.pos = 0;
      this.fetch();
    },
    /**
     * Core selection logic - handles all selection behaviors
     * @param {number} index - The row index
     * @param {object} options - Selection options
     * @param {boolean} options.isToggle - Whether this is a toggle operation
     * @param {boolean} options.isRange - Whether to perform range selection
     * @param {boolean} options.clearOthers - Whether to clear other selections
     * @param {boolean} options.dispatch - Whether to dispatch events
     */
    _performSelection(index, {
      isToggle = false,
      isRange = false,
      clearOthers = false,
      dispatch = true
    } = {}) {
      if (!this.table.selection || this.table.selection === "none" || !this.state.rowState[index])
        return;
      const rowState = this.state.rowState[index];
      if (this.table.selection === "single") {
        if (isToggle && rowState.selected) {
          rowState.selected = false;
        } else {
          this.state.rowState.forEach((s) => s.selected = false);
          rowState.selected = true;
        }
      } else if (this.table.selection === "multiple") {
        if (isRange && this.state.lastSelectedIndex !== -1 && this.state.lastSelectedIndex !== index) {
          const start = Math.min(this.state.lastSelectedIndex, index);
          const end = Math.max(this.state.lastSelectedIndex, index);
          for (let i = start; i <= end; i++) {
            if (this.state.rowState[i]) {
              this.state.rowState[i].selected = true;
            }
          }
        } else if (isToggle) {
          rowState.selected = !rowState.selected;
        } else if (clearOthers) {
          const selectedCount = this.state.rowState.filter(
            (s) => s.selected
          ).length;
          if (selectedCount === 1 && rowState.selected) {
            rowState.selected = false;
          } else {
            this.state.rowState.forEach((s) => s.selected = false);
            rowState.selected = true;
          }
        } else {
          rowState.selected = true;
        }
      }
      this.state.lastSelectedIndex = rowState.selected ? index : -1;
      this.updateSelectionData(dispatch);
    },
    doSelect(index, event = null, dispatch = true) {
      if (this.table.selection === "single") {
        const isAlreadySelected = this.state.rowState[index]?.selected;
        const shouldToggle = event?.ctrlKey || !event?.shiftKey && !event?.ctrlKey && !event?.metaKey && isAlreadySelected;
        this._performSelection(index, {
          isToggle: shouldToggle,
          dispatch
        });
      } else if (this.table.selection === "multiple") {
        this._performSelection(index, {
          isRange: event?.shiftKey,
          isToggle: event?.ctrlKey || event?.metaKey,
          clearOthers: !event?.shiftKey && !event?.ctrlKey && !event?.metaKey,
          dispatch
        });
      }
    },
    /**
     * Handle row click event - differentiates between checkbox clicks and row clicks
     * @param {Event} event - The click event
     * @param {number} index - The row index
     */
    handleRowClick(event, index) {
      if (event.target.matches(
        'input[type="checkbox"], input, select, textarea, button, a'
      )) {
        return;
      }
      this.moveCursor(index);
      this.doSelect(index, event);
    },
    /**
     * Update selection data and dispatch events based on current shadow row state
     * @param {boolean} dispatch - Whether to dispatch events
     */
    updateSelectionData(dispatch = true) {
      const selectedIndexes = this.selection;
      if (selectedIndexes.length) {
        const lastSelectedIndex = selectedIndexes[selectedIndexes.length - 1];
        this.data = { ...this.rows[lastSelectedIndex] };
        dispatch && this.dispatch("table-event", {
          event: "select",
          table: this.table.id,
          data: this.data,
          selectedIndexes
        });
      } else {
        dispatch && this.dispatch("table-event", {
          event: "deselect",
          table: this.table.id
        });
        this.data = {};
      }
    },
    /**
     * Handle checkbox change event for x-model binding
     * @param {number} index - The row index
     */
    handleCheckboxChange(index, event) {
      if (!this.table.selection || this.table.selection === "none" || !this.state.rowState[index])
        return;
      const rowState = this.state.rowState[index];
      if (this.table.selection === "single") {
        if (rowState.selected) {
          this.state.rowState.forEach((s, i) => {
            if (i !== index) s.selected = false;
          });
        }
      } else if (this.table.selection === "multiple") {
        const newState = event ? event.target.checked : !rowState.selected;
        rowState.selected = newState;
        if (newState && event?.shiftKey && this.state.lastSelectedIndex !== -1 && this.state.lastSelectedIndex !== index) {
          const start = Math.min(this.state.lastSelectedIndex, index);
          const end = Math.max(this.state.lastSelectedIndex, index);
          for (let i = start; i <= end; i++) {
            if (this.state.rowState[i]) {
              this.state.rowState[i].selected = true;
            }
          }
        }
      }
      this.state.lastSelectedIndex = rowState.selected ? index : -1;
      this.updateSelectionData();
    },
    toggleSelect() {
      const selectedCount = this.state.rowState.filter(
        (state) => state.selected
      ).length;
      const shouldSelectAll = selectedCount < this.rows.length;
      this.state.rowState.forEach((state) => {
        state.selected = shouldSelectAll;
      });
      this.state.lastSelectedIndex = -1;
      this.updateSelectionData();
    },
    // Progressive loading
    async loadMore() {
      if (this.meta.loading || !this.table.progressiveLoad) return;
      const currentPage = Math.floor(this.rows.length / this.params.size);
      if (currentPage >= this.state.count) return;
      this.meta.progressiveLoading = true;
      this.params.pos = currentPage;
      try {
        await this.fetch();
      } finally {
        this.meta.progressiveLoading = false;
      }
    },
    // Memory management
    addObserver(observer) {
      this.state.observers.add(observer);
      return () => this.state.observers.delete(observer);
    },
    addEventListener(element, event, handler) {
      const wrappedHandler = handler.bind(this);
      element.addEventListener(event, wrappedHandler);
      const listeners = this.state.eventListeners.get(element) || /* @__PURE__ */ new Map();
      const handlers = listeners.get(event) || /* @__PURE__ */ new Set();
      handlers.add(wrappedHandler);
      listeners.set(event, handlers);
      this.state.eventListeners.set(element, listeners);
      return () => {
        element.removeEventListener(event, wrappedHandler);
        handlers.delete(wrappedHandler);
        if (handlers.size === 0) listeners.delete(event);
        if (listeners.size === 0) this.state.eventListeners.delete(element);
      };
    },
    cleanup() {
      this.state.observers.forEach((observer) => observer.disconnect());
      this.state.observers.clear();
      this.state.eventListeners.forEach((listeners, element) => {
        listeners.forEach((handlers, event) => {
          handlers.forEach((handler) => {
            element.removeEventListener(event, handler);
          });
        });
      });
      this.state.eventListeners.clear();
      this.state.rowState = [];
      this.state.lastSelectedIndex = -1;
    },
    // Validation rules. Regular functions: validateField hands each rule the grid as `this`,
    // which is where the captions (and the data a `matches` rule compares with) live.
    validationRules: {
      required: function(value) {
        return value !== null && value !== void 0 && value !== "" || this.captions.Required;
      },
      email: function(value) {
        return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || this.captions.InvalidEmail;
      },
      minLength: function(value, min) {
        return !value || value.length >= min || this.captions.MinLength(min);
      },
      maxLength: function(value, max) {
        return !value || value.length <= max || this.captions.MaxLength(max);
      },
      min: function(value, min) {
        return !value || Number(value) >= min || this.captions.MinValue(min);
      },
      max: function(value, max) {
        return !value || Number(value) <= max || this.captions.MaxValue(max);
      },
      pattern: function(value, pattern) {
        return !value || new RegExp(pattern).test(value) || this.captions.InvalidFormat;
      },
      matches: function(value, field) {
        return value === this.data[field] || this.captions.FieldsMatch;
      }
      // No "custom" here: validateField runs a page's own function in its own branch below.
    },
    getFieldError(fieldName) {
      if (!this.form?.fields) return null;
      const field = this.form.fields.find((f) => f.name === fieldName);
      if (!field?.validation) return null;
      const error = this.errors?.[fieldName];
      return error ? String(error) : null;
    },
    hasErrors() {
      if (!this.form?.fields) return false;
      const validationFields = this.form.fields.filter((f) => f.validation);
      if (validationFields.length === 0) return false;
      return validationFields.some((field) => this.errors?.[field.name]);
    },
    async validateField(field, value) {
      if (!field.validation) return true;
      const errors = [];
      const asyncValidations = [];
      for (const [rule, config] of Object.entries(field.validation)) {
        if (rule === "async") {
          asyncValidations.push(this.validateFieldAsync(field, value));
          continue;
        }
        if (this.validationRules[rule]) {
          const ruleConfig = typeof config === "object" ? config.value : config;
          const message = typeof config === "object" ? config.message : void 0;
          const result = this.validationRules[rule].call(this, value, ruleConfig);
          if (result !== true) {
            errors.push(message || result);
          }
          continue;
        }
        if (rule === "custom") {
          const result = config(value);
          if (result !== true) {
            errors.push(typeof result === "string" ? result : this.captions.InvalidValue);
          }
        }
      }
      if (errors.length) {
        this.errors[field.name] = errors.join(", ");
        return false;
      }
      if (asyncValidations.length > 0) {
        try {
          const results = await Promise.all(asyncValidations);
          if (results.some((result) => !result)) {
            return false;
          }
        } catch (error) {
          this.errors[field.name] = this.captions.ValidationFailed;
          return false;
        }
      }
      delete this.errors[field.name];
      return true;
    },
    async validateFieldAsync(field, value) {
      if (!field.validation?.async) return true;
      try {
        const response = await fetchData(field.validation.async.url, {
          field: field.name,
          value
        });
        if (!response.valid) {
          this.errors[field.name] = response.message || this.captions.InvalidValue;
          return false;
        }
        delete this.errors[field.name];
        return true;
      } catch (error) {
        this.errors[field.name] = this.captions.ValidationFailed;
        return false;
      }
    },
    async validateForm() {
      this.errors = {};
      const validations = this.fields.map(
        (field) => this.validateField(field, this.data[field.name])
      );
      try {
        const results = await Promise.all(validations);
        return results.every((result) => result);
      } catch (error) {
        return false;
      }
    },
    /**
     * Open Add form
     */
    async addForm() {
      this.data = {};
      this.fields.forEach((f) => this.data[f.name] = f.default ?? "");
      this.errors = {};
      this.form.oper = "add";
      const modal = this.activeModal();
      modal.showModal();
      const modalBody = modal.querySelector('#modal-body, .modal-body, [class*="body"]') || modal;
      modalBody?.querySelector("input")?.focus();
      isFunction(this.form.onShow) && (this.data = await this.form.onShow(
        this.data,
        this.form.oper,
        this.params.filter
      ));
      this.syncFormInputs(modal, "add");
      this.form.snapshot = JSON.stringify(this.data);
    },
    /**
     * Open Edit form
     */
    async editForm() {
      if (!this.selection.length) return;
      this.errors = {};
      this.form.oper = "edit";
      const modal = this.activeModal();
      modal.showModal();
      const modalBody = modal.querySelector('#modal-body, .modal-body, [class*="body"]') || modal;
      modalBody?.querySelector("input")?.focus();
      this.fields.forEach((f) => {
        f.type == "date" && (this.data[f.name] = (0, import_dayjs.default)(this.data[f.name]).format("YYYY-MM-DD"));
        f.type == "datetime-local" && (this.data[f.name] = (0, import_dayjs.default)(this.data[f.name]).format(
          "YYYY-MM-DDTHH:mm"
        ));
      });
      isFunction(this.form.onShow) && (this.data = await this.form.onShow(
        this.data,
        this.form.oper,
        this.params.filter
      ));
      this.syncFormInputs(modal, "edit");
      this.form.snapshot = JSON.stringify(this.data);
    },
    /**
     * Open Delete dialog
     */
    deleteDialog() {
      if (!this.selection.length) return;
      const pk = this.pk();
      const delDisplay = isFunction(this.form.deleteDisplay) ? this.form.deleteDisplay(this.data) : Object.values(pk).join(", ");
      const { Delete, ConfirmDelete } = this.captions;
      this.confirmPopup(Delete, `${ConfirmDelete} ${delDisplay}`, () => {
        this.form.oper = "del";
        this.validate();
      });
    },
    /** A confirm popup in the grid's own words. onOk runs once the popup has closed. */
    confirmPopup(title, message, onOk) {
      showPopup({
        title,
        message,
        type: "confirm",
        buttons: [
          {
            title: "Ok",
            type: "ok",
            onclick() {
              this.close();
              onOk();
            }
          },
          {
            title: this.captions.Cancel,
            type: "cancel",
            onclick() {
              this.close();
            }
          }
        ]
      });
    },
    /**
     * The modal element hosting the current add/edit form.
     * Form fields must be looked up *inside* it: several grids can be rendered on
     * one page, so a global query would hit another table's form.
     */
    activeModal() {
      const modalId = this.form.oper === "add" && this.form.addFormModal ? this.form.addFormModal : this.form.oper === "edit" && this.form.editFormModal ? this.form.editFormModal : null;
      return modalId ? document.getElementById(modalId) : this.formModal;
    },
    closeForm() {
      this.activeModal()?.close();
    },
    /** Esc: a form nothing was typed into closes at once; typed input is asked about first. */
    cancelForm() {
      if (JSON.stringify(this.data) === this.form.snapshot) return this.closeForm();
      const { Discard, DiscardMessage } = this.captions;
      this.confirmPopup(Discard, DiscardMessage, () => this.closeForm());
    },
    /** Puts the cursor on the first field an error names, so the message is not missed. */
    focusFirstError() {
      const name = Object.keys(this.errors)[0];
      this.activeModal()?.querySelector(`[name="form_${name}"]`)?.focus();
    },
    /**
     * Apply data-driven state to the rendered form: initOptions for select/autocomplete,
     * and checkbox checked state (Alpine does not sync it through x-model). Shared by add/edit.
     */
    syncFormInputs(modal, oper) {
      this.fields.filter(
        (e) => e.type?.match(/select|autocomplete/) && isFunction(e.initOptions)
      ).forEach((e) => e.initOptions(this.data, oper));
      this.fields.filter((e) => e.type == "checkbox").forEach((e) => {
        const checkbox = modal.querySelector(`[name="form_${e.name}"]`);
        if (checkbox) checkbox.checked = Boolean(this.data[e.name]);
      });
    },
    /**
     * Validate data before submission
     */
    async validate() {
      if (this.meta.saving) return;
      this.meta.saving = true;
      try {
        if (this.form.oper !== "del" && !await this.validateForm()) {
          this.focusFirstError();
          return;
        }
        let requestData = null;
        const hasFileField = this.fields.some((field) => field.type === "file");
        isFunction(this.form.preSubmit) && (this.data = await this.form.preSubmit(this.data, this.form.oper));
        if (hasFileField) {
          let formData = new FormData();
          this.fields.filter((f) => !f.virtual).forEach((field) => {
            if (field.type === "file") {
              let files = Array.isArray(this.data[field.name]) ? this.data[field.name] : [this.data[field.name]];
              files.forEach((file, i) => {
                formData.append(
                  field.name + (files.length > 1 ? "#" + i : ""),
                  file,
                  file.name
                );
              });
            } else {
              let value = isFunction(field.encoder) ? field.encoder(this.data[field.name], field.name, this.data) : this.data[field.name] ?? "";
              formData.append(`data[${field.name}]`, value);
            }
          });
          formData.append("oper", this.form.oper);
          requestData = formData;
        } else {
          let dataObject = {};
          this.fields.filter((f) => !f.virtual).forEach((field) => {
            let value = isFunction(field.encoder) ? field.encoder(this.data[field.name], field.name, this.data) : this.data[field.name] ?? "";
            dataObject[field.name] = value;
          });
          requestData = {
            oper: this.form.oper,
            data: dataObject,
            csrf: this.form?.csrf
          };
        }
        if (this.table.transactional && !this.table.data) {
          this.stageFormOp(requestData);
          return;
        }
        const response = await fetchData(
          this.form.url,
          requestData,
          !hasFileField,
          this.form?.csrf
        );
        let idx = this.selection[0];
        let row = response;
        if (row) {
          this.fields.filter((e) => e.decoder).forEach((f) => {
            row[f.name] = f.decoder(row[f.name], f.name, row);
          });
        }
        document.querySelectorAll("#" + this.form.id + ' [type="file"]').forEach((el) => el.value = "");
        switch (this.form.oper) {
          case "add":
            this.rows.unshift(row);
            this.state.rowState.unshift({ selected: false });
            if (this.selection.length) {
              this.data = { ...this.rows[this.selection[0]] };
            }
            isFunction(this.form.onSubmitted) && await this.form.onSubmitted(row, this.form.oper);
            this.state.total++;
            this.syncPaging();
            if (this.form.continousInsert) {
              this.addForm();
              return;
            }
            break;
          case "edit":
            this.rows[idx] = row;
            this.data = { ...row };
            isFunction(this.form.onSubmitted) && (this.data = await this.form.onSubmitted(row, this.form.oper));
            break;
          case "del":
            this.rows.splice(idx, 1);
            this.state.rowState.splice(idx, 1);
            const remainingSelections = this.selection;
            if (remainingSelections.length > 0) {
              this.data = { ...this.rows[remainingSelections[0]] };
            } else {
              this.data = {};
            }
            this.state.total--;
            this.syncPaging();
            break;
          default:
            break;
        }
        this.closeForm();
      } catch (err) {
        const errorObj = typeof err === "object" && err !== null ? err : { message: err, errors: null };
        const message = errorObj.message || err || this.captions.AnErrorOccurred;
        if (errorObj.errors && typeof errorObj.errors === "object") {
          this.errors = errorObj.errors;
        } else {
          this.errors = {};
        }
        const shownInline = Object.keys(this.errors).some(
          (name) => (this.form.fields ?? this.fields).some((field) => field.name === name)
        );
        if (typeof message === "string" && !shownInline) {
          showPopup({ message, type: "error" });
        }
        this.focusFirstError();
      } finally {
        this.meta.saving = false;
      }
    },
    // Uploader
    deleteUrl: "",
    uploadUrl: "",
    downloadUrl: "",
    fileUpload: null,
    uploadProcess(description, callback, other) {
      if (!this.uploadUrl) {
        popupError("Uploader is not initialized");
        return;
      }
      this.fileUpload.click();
      this.fileUpload.setAttribute("data-description", description);
      this.fileUpload.setAttribute("data-callback", callback);
      if (other) this.fileUpload.setAttribute("data-other", other);
    },
    /** The hidden input's change handler: POST the file to uploadUrl. */
    uploadFile(event) {
      const input = event.target;
      const section = input.dataset.description;
      const file = input.files?.[0];
      if (!file || !section) return;
      const data = new FormData();
      data.append("file", file);
      data.append("section", section);
      const other = input.dataset.other;
      if (other) data.append("other", other);
      fetchData(this.uploadUrl, data, false, this.form?.csrf).then((res) => this.UploadCallback(res, section)).catch((err) => popupError(err?.message || err));
    },
    /**
     * Persist the current form data immediately (used by upload/delete auto-save in edit mode).
     * Sends the same request shape as validate() so the server sees oper + csrf.
     */
    async autoSave() {
      if (this.form.oper !== "edit") return;
      const dataObject = {};
      this.fields.filter((f) => !f.virtual).forEach((field) => {
        dataObject[field.name] = isFunction(field.encoder) ? field.encoder(this.data[field.name], field.name, this.data) : this.data[field.name] ?? "";
      });
      try {
        const row = await fetchData(
          this.form.url,
          { oper: this.form.oper, data: dataObject, csrf: this.form?.csrf },
          true,
          this.form?.csrf
        );
        const idx = this.selection[0];
        if (idx != null && this.rows[idx]) {
          this.fields.filter((e) => e.decoder).forEach((f) => {
            row[f.name] = f.decoder(row[f.name], f.name, row);
          });
          this.rows[idx] = row;
          this.data = { ...row };
        }
      } catch (err) {
        popupError(err?.message || err);
      }
    },
    // ---- Transactions (protocol §4.3): stage add/edit/del, commit as one
    // atomic bulk post. Wire-only; local grids already commit by definition.
    /** Row identity: every configured PK column must match (string-equal). */
    pkMatches(row, pk) {
      return Object.entries(pk ?? {}).every(
        ([k, v]) => String(row?.[k]) === String(v)
      );
    },
    /** Remove one row (and its rowState slot) from the flat view. */
    removeRowAt(i) {
      this.rows.splice(i, 1);
      this.state.rowState.splice(i, 1);
      this.state.total--;
      this.syncPaging();
    },
    /**
     * Re-apply uncommitted ops to freshly fetched rows. The server does not
     * know about staged ops yet, so any refetch (sort/page/filter/search)
     * must not wipe them off the screen.
     * @param {any[]} rows
     */
    mergePending(rows) {
      const ops = this.state.pendingOps ?? [];
      if (!ops.length) return rows;
      let out = rows.filter(
        (r) => !ops.some((o) => o.oper === "del" && this.pkMatches(r, o.pk))
      );
      for (const op of ops) {
        if (op.oper === "edit") {
          const row = out.find((r) => this.pkMatches(r, op.pk));
          if (row) Object.assign(row, op.data);
        } else if (op.oper === "add") {
          if (!out.includes(op.row)) out.push({ ...op.row, ...op.data });
        }
      }
      return out;
    },
    /**
     * Apply one staged op to the local rows and remember how to undo it.
     * `before`/`row`/`index` capture exactly what the post-success branch
     * of validate() mutates, so staging looks identical on screen.
     * @param {{ oper: string, data: any }} requestData - the §4 payload validate() built
     */
    stageFormOp(requestData) {
      const oper = requestData.oper;
      const data = requestData.data ?? {};
      if (oper === "add") {
        const seq = this.state.reqSeq++;
        const row = { ...data, __temp: seq };
        this.rows.unshift(row);
        this.state.rowState.unshift({ selected: false });
        this.state.total++;
        this.syncPaging();
        this.state.pendingOps.push({
          oper,
          pk: { __temp: seq },
          data,
          before: null,
          row
        });
        if (this.form.continousInsert) {
          this.addForm();
          return;
        }
        this.closeForm();
        return;
      }
      const idx = this.selection[0];
      if (idx == null || !this.rows[idx]) return;
      const stagedAdd = this.state.pendingOps.find(
        (o) => o.oper === "add" && (o.row === this.rows[idx] || this.pkMatches(this.rows[idx], o.pk))
      );
      if (oper === "del" && stagedAdd) {
        const i = this.rows.findIndex(
          (r) => r === stagedAdd.row || this.pkMatches(r, stagedAdd.pk)
        );
        if (i >= 0) this.removeRowAt(i);
        this.state.pendingOps.splice(this.state.pendingOps.indexOf(stagedAdd), 1);
        this.data = {};
        return;
      }
      const pk = {};
      (this.form.pk ?? []).forEach((k) => pk[k] = this.rows[idx][k]);
      if (oper === "edit" && stagedAdd) {
        Object.assign(stagedAdd.data, data);
        Object.assign(this.rows[idx], data);
        this.data = { ...this.rows[idx] };
        this.closeForm();
        return;
      }
      if (oper === "edit") {
        const before = { ...this.rows[idx] };
        Object.assign(this.rows[idx], data);
        this.data = { ...this.rows[idx] };
        this.state.pendingOps.push({ oper, pk, data, before, row: this.rows[idx] });
        this.closeForm();
      } else if (oper === "del") {
        const before = { ...this.rows[idx] };
        this.removeRowAt(idx);
        this.data = this.selection.length ? { ...this.rows[this.selection[0]] } : {};
        this.state.pendingOps.push({ oper, pk, data: { ...pk }, before, index: idx });
      }
    },
    /**
     * Stage one op from an app-owned editor (e.g. a Pro inline-edit hook).
     * The caller owns the on-screen mutation; this only records the op for
     * commitChanges()/undoChange(). Same shape commitChanges() posts.
     * @param {{ oper: "add" | "edit" | "del", pk: object, data: object, before?: object }} op
     */
    stageOp(op) {
      if (!op || !["add", "edit", "del"].includes(op.oper)) return;
      this.state.pendingOps.push({ ...op, row: op.row ?? null });
    },
    /** Pop the newest staged op and revert its on-screen effect. */
    undoChange() {
      const op = this.state.pendingOps.pop();
      if (!op) return;
      if (op.oper === "add") {
        const i = this.rows.findIndex((r) => r === op.row || this.pkMatches(r, op.pk));
        if (i >= 0) this.removeRowAt(i);
      } else if (op.oper === "edit") {
        const row = this.rows.find((r) => this.pkMatches(r, op.pk)) ?? op.row;
        if (row && op.before) Object.assign(row, op.before);
      } else if (op.oper === "del" && op.before) {
        const i = Math.min(op.index ?? this.rows.length, this.rows.length);
        this.rows.splice(i, 0, op.before);
        this.state.rowState.splice(i, 0, { selected: false });
        this.state.total++;
        this.syncPaging();
      }
    },
    /**
     * POST all staged ops as one §4.3 bulk transaction. On success the pending
     * list clears before the refresh fetch, so the refetch shows committed
     * server truth. On failure the ops stay staged and the first failing op's
     * field errors land in this.errors (same contract as the form post).
     */
    async commitChanges() {
      const ops = this.state.pendingOps;
      if (this.meta.saving || !ops.length) return;
      this.meta.saving = true;
      try {
        await fetchData(
          this.form.url,
          {
            oper: "bulk",
            ops: ops.map(({ oper, pk, data }) => ({
              oper,
              data: oper === "del" ? { ...pk } : { ...data }
            })),
            csrf: this.form?.csrf
          },
          true,
          this.form?.csrf
        );
        this.state.pendingOps = [];
        await this.fetch();
      } catch (err) {
        const errorObj = typeof err === "object" && err !== null ? err : { message: err, errors: null };
        const first = Object.values(errorObj.errors ?? {}).find(
          (e) => e && typeof e === "object"
        );
        this.errors = first ? { ...first } : {};
        const shownInline = Object.keys(this.errors).some(
          (name) => (this.form.fields ?? this.fields).some((field) => field.name === name)
        );
        if (!shownInline) popupError(errorObj.message || errorObj);
      } finally {
        this.meta.saving = false;
      }
    },
    /** Drop every staged op and refetch server truth. */
    discardChanges() {
      this.state.pendingOps = [];
      this.fetch();
    },
    UploadCallback(data, section) {
      this.data[section] = data;
      if (this.form.oper === "edit") this.autoSave();
      this.fileUpload.value = null;
    },
    DeleteFile(section) {
      if (!this.deleteUrl) {
        popupError("Uploader is not initialized");
        return;
      }
      const secVal = this.data[section];
      secVal.downloadkey && popupDialog("Delete file", `Delete file "${secVal.name}"?`, async () => {
        try {
          await fetchData(
            this.deleteUrl,
            { downloadkey: secVal.downloadkey },
            true,
            this.form?.csrf
          );
        } catch (err) {
          popupError(err?.message || err);
          return;
        }
        this.data[section] = {};
        if (this.form.oper === "edit") await this.autoSave();
      });
    },
    initUploader(uploadUrl, deleteUrl, downloadUrl, accept) {
      this.uploadUrl = uploadUrl;
      this.deleteUrl = deleteUrl;
      this.downloadUrl = downloadUrl;
      const fileUpload = document.createElement("input");
      fileUpload.setAttribute("type", "file");
      fileUpload.setAttribute("id", "fileUpload" + secureRandom(3));
      fileUpload.setAttribute("accept", accept);
      fileUpload.setAttribute("class", "hidden");
      fileUpload.addEventListener("change", () => {
        const selectedFile = fileUpload.files[0];
        if (selectedFile) {
          const callback = fileUpload.getAttribute("data-callback");
          const description = fileUpload.getAttribute("data-description");
          const other = fileUpload.getAttribute("data-other");
          const formData = new FormData();
          formData.append("description", description);
          formData.append("file", selectedFile);
          fetchData(uploadUrl, formData, false).then((data) => this[callback](data, other)).catch((err) => popupError(err));
        }
      });
      document.body.append(fileUpload);
      this.fileUpload = fileUpload;
    },
    /**
     * Setter for table footer. This method will search an element which
     * has `name` property = `prop`, and set `value` property with `newValue`.
     */
    setFooterVal(prop, newValue) {
      this.table.footerData?.forEach((row) => {
        row.every((item) => {
          if (item.name === prop) {
            item.value = newValue;
            return false;
          }
          return true;
        });
      });
    },
    // Footer rows may list only the columns they carry values for; this
    // resolves each rendered column to its cell (or an empty one) so the
    // sticky footer always spans the full table width.
    footerCell(row, name) {
      return row.find((item) => item?.name === name) || {};
    },
    // Export: CSV, JSON, XLS-as-HTML. Ported from the PHP fork; the toolbar
    // dropdown wiring (table.exportable, table.actions overrides) lands
    // with the neutral templates in phase 2.
    saveCsv() {
      const csv = toCsv(this.titles, this.cols, this.rows);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      saveAs(blob, (this.form.object || "Data") + ".csv");
    },
    getSelectedData() {
      return this.selection.map((idx) => this.rows[idx]);
    },
    saveJson() {
      const data = toJson(this.titles, this.cols, this.rows);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
      saveAs(blob, (this.form.object || "Data") + ".json");
    },
    saveCsvSelected() {
      const selectedRows = this.getSelectedData();
      if (!selectedRows.length) return;
      const csv = toCsv(this.titles, this.cols, selectedRows);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      saveAs(blob, (this.form.object || "Data") + "_selected.csv");
    },
    // Selected rows to the clipboard as TSV. The async clipboard API only
    // exists in secure contexts (https, localhost); intranet http deployments
    // fall back to the legacy execCommand path.
    copySelected() {
      const selectedRows = this.getSelectedData();
      if (!selectedRows.length) return;
      const text = toTsv(this.titles, this.cols, selectedRows);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => this._copyFallback(text));
      } else {
        this._copyFallback(text);
      }
    },
    _copyFallback(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    },
    saveExcel() {
      const selected = this.getSelectedData();
      const rows = selected.length ? selected : this.rows;
      const html = toXlsHtml(this.titles, this.cols, rows);
      const blob = new Blob([html], { type: "application/vnd.ms-excel" });
      saveAs(blob, (this.form.object || "Data") + ".xls");
    },
    /**
     * Event handler for "table-event" event
     * @param {object} event - event object
     */
    eventHandler(event) {
      if (event.table === this.table.id) {
        this.table.eventHandler?.(event.event, event.data);
      }
      if (event.table === this.table.masterId && isFunction(this.table.onMasterChange)) {
        this.params.limit = event.event === "select" ? this.table.onMasterChange(event.data) : this.table.limit;
        this.fetch();
      }
    },
    valueChange(event) {
      if (event.table === this.table.id) {
        this.watcher(event.field).forEach(
          (f) => isFunction(f.triggerChange) && f.triggerChange(this.data)
        );
      }
    },
    // wire pipeline step: narrow the loaded page by the checked facet values
    // (local grids do this inside localMatch via the IN filter entry)
    applyFacets(rows) {
      const entries = Object.entries(this.facets ?? {}).map(([name, values]) => ({
        name,
        op: "IN",
        value: values.join("|")
      }));
      if (!entries.length) return rows;
      return localMatch(rows, { filter: entries }, this.fields);
    },
    // Scroll management
    moveCursor(index, scrollBehavior = "smooth") {
      if (index < 0 || index >= this.rows.length) return;
      this.state.cursorIndex = index;
      const container = document.getElementById(this.table.containerId);
      const row = container?.querySelector(`tr[data-index="${index}"]`);
      if (container && row) {
        const containerRect = container.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();
        if (rowRect.top < containerRect.top || rowRect.bottom > containerRect.bottom) {
          row.scrollIntoView({ behavior: scrollBehavior, block: "nearest" });
        }
        row.focus({ preventScroll: true });
      }
    },
    handleKeyboardShortcut(event) {
      const container = document.getElementById(this.table.containerId);
      if (!container) return;
      switch (event.code) {
        case "Space":
          if (this.state.cursorIndex >= 0) {
            this.doSelect(this.state.cursorIndex, event);
            event.preventDefault();
          } else if (container.getAttribute("data-near-bottom") === "true" && this.table.progressiveLoad && this.rows.length < this.state.total) {
            this.loadMore();
            event.preventDefault();
          }
          break;
        case "Enter":
          if (this.state.cursorIndex >= 0) {
            this.doSelect(this.state.cursorIndex, event);
            event.preventDefault();
          }
          break;
        case "ArrowUp":
          this.stepCursor(-1);
          if (event.shiftKey && this.table.selection) {
            this.doSelect(this.state.cursorIndex, event);
          }
          event.preventDefault();
          break;
        case "ArrowDown":
          this.stepCursor(1);
          if (event.shiftKey && this.table.selection) {
            this.doSelect(this.state.cursorIndex, event);
          }
          event.preventDefault();
          break;
        case "PageUp":
          const pageUpIndex = Math.max(
            0,
            this.state.cursorIndex - Math.floor(container.clientHeight / 48)
          );
          this.moveCursor(pageUpIndex);
          event.preventDefault();
          break;
        case "PageDown":
          const pageDownIndex = Math.min(
            this.rows.length - 1,
            this.state.cursorIndex + Math.floor(container.clientHeight / 48)
          );
          this.moveCursor(pageDownIndex);
          event.preventDefault();
          break;
        case "Home":
          if (event.ctrlKey || event.metaKey) this.scrollToTop();
          this.moveCursor(0, "auto");
          if (this.isRowHidden(this.state.cursorIndex)) this.stepCursor(1);
          event.preventDefault();
          break;
        case "End":
          this.moveCursor(this.rows.length - 1, "auto");
          if (this.isRowHidden(this.state.cursorIndex)) this.stepCursor(-1);
          event.preventDefault();
          break;
        case "Escape":
          if (this.table.selection) {
            this.clearSelection();
            event.preventDefault();
          }
          break;
        case "KeyA":
          if ((event.ctrlKey || event.metaKey) && this.table.selection === "multiple") {
            this.toggleSelect();
            event.preventDefault();
          }
          break;
      }
    },
    scrollToTop() {
      const container = document.getElementById(this.table.containerId);
      if (container) {
        container.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };
}
export {
  FFTable,
  ffOptions,
  messages,
  popupDialog,
  popupError,
  popupInfo,
  popupWarning,
  showPopup
};
