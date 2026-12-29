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

// src/js/esm.js
import { Alpine as bundledAlpine } from "alpinejs";

// src/templates/table.html
var table_default = `<div
    class="w-full py-4 ff-scope"
    x-bind:class="{
    'max-w-(--breakpoint-lg)': table.width == 'lg',
    'max-w-(--breakpoint-md)': table.width == 'md',
    'max-w-(--breakpoint-sm)': table.width == 'sm',
    'max-w-full md:max-w-(--breakpoint-md) lg:max-w-(--breakpoint-lg)': table.width == 'dynamic',
    'w-full': table.width == 'full' || !table.width,
   }"
    x-on:table-event.window="eventHandler($event.detail)"
    x-on:value-change.window="valueChange($event.detail)"
    x-init="afterConstructLater()"
>
    <!-- Filter panel: collapsible, above the table card -->
<template x-if="params.filter.length">
    <div
        class="relative mb-4 rounded-lg border border-ff-border bg-white p-4 shadow-sm"
        x-bind:class="filterPanelClass"
        x-show="table.showFilter"
        x-cloak
        x-transition:enter="transition ease-out duration-200"
        x-transition:enter-start="opacity-0 -translate-y-2"
        x-transition:enter-end="opacity-100 translate-y-0"
    >
        <form class="grid w-full gap-3" x-bind:class="{ 'md:grid-cols-2': filterTwoCols }" x-on:submit.prevent="goFirstPage()">
            <template x-for="(field, index) in params.filter" :key="index">
                <div class="flex flex-col gap-2 py-1 sm:flex-row sm:items-center">
                    <label
                        :for="'filter_' + field.name"
                        class="shrink-0 text-sm font-medium text-ff-row sm:w-28 sm:text-end"
                        x-text="field.title"
                    ></label>
                    <div class="min-w-0 flex-1">
                        <!-- Facet: checkbox list of distinct loaded values with counts -->
                        <template x-if="field.facet">
                            <div class="flex flex-wrap items-center gap-x-4 gap-y-1" role="group" :aria-label="field.title || field.name">
                                <template x-for="opt in facetValues(field.name)" :key="opt.value">
                                    <label class="inline-flex cursor-pointer items-center gap-1.5 text-sm text-ff-row">
                                        <input
                                            type="checkbox"
                                            class="checkbox"
                                            :checked="facetState(field.name).includes(opt.value)"
                                            x-on:change="toggleFacet(field.name, opt.value)"
                                        />
                                        <span x-text="facetLabel(opt)"></span>
                                        <span class="ff-badge" x-text="opt.count"></span>
                                    </label>
                                </template>
                                <button
                                    type="button"
                                    x-show="facetState(field.name).length"
                                    class="text-xs text-ff-ring hover:underline"
                                    x-text="t('table.facet_clear')"
                                    x-on:click="setFacet(field.name, [])"
                                ></button>
                            </div>
                        </template>
                        <!-- Text/Number/Date inputs -->
                        <template x-if="isTextInputField(field)">
                            <input
                                :type="filterInputType(field)"
                                :id="'filter_' + field.name"
                                x-model="params.filter[index].value"
                                class="w-full rounded-md border border-ff-border bg-white px-3 py-1.5 text-sm text-ff-row placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-ff-ring"
                                :placeholder="t('table.enter') + ' ' + (field.title || field.name)"
                                autocomplete="off"
                                x-on:keyup.enter="goToPage(1)"
                            />
                        </template>
                        <!-- BETWEEN inputs -->
                        <template x-if="field.op == 'BETWEEN'">
                            <div class="flex items-center gap-2">
                                <template x-if="isTextInputType(field)">
                                    <input
                                        :type="filterInputType(field)"
                                        :id="'filter_' + field.name"
                                        x-model="params.filter[index].value"
                                        class="min-w-0 flex-1 rounded-md border border-ff-border bg-white px-3 py-1.5 text-sm text-ff-row placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-ff-ring"
                                        :placeholder="t('table.from')"
                                        autocomplete="off"
                                        x-on:keyup.enter="goToPage(1)"
                                    />
                                </template>
                                <span class="px-1 text-neutral-400">\u2013</span>
                                <template x-if="isTextInputType(field)">
                                    <input
                                        :type="filterInputType(field)"
                                        :id="'filter_' + field.name + '2'"
                                        x-model="params.filter[index].value2"
                                        class="min-w-0 flex-1 rounded-md border border-ff-border bg-white px-3 py-1.5 text-sm text-ff-row placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-ff-ring"
                                        :placeholder="t('table.to')"
                                        autocomplete="off"
                                        x-on:keyup.enter="goToPage(1)"
                                    />
                                </template>
                            </div>
                        </template>
                        <!-- Select (select/radio/checkbox field types) -->
                        <template x-if="isSelectFilter(field)">
                            <select
                                :id="'filter_' + field.name"
                                x-model="params.filter[index].value"
                                class="w-full rounded-md border border-ff-border bg-white px-3 py-1.5 text-sm text-ff-row focus:outline-none focus:ring-2 focus:ring-ff-ring"
                                x-on:change="goFirstPage()"
                                :aria-label="t('table.select') + ' ' + (field.title || field.name)"
                            >
                                <option value="" x-text="t('table.select_option')"></option>
                                <template x-for="option in ffOptions(fprop(field.name).options)">
                                    <option x-bind:value="option.value" x-text="option.label"></option>
                                </template>
                            </select>
                        </template>
                        <!-- Boolean filter -->
                        <template x-if="isBooleanFilter(field)">
                            <input
                                type="checkbox"
                                :id="'filter_' + field.name"
                                :checked="!!params.filter[index].value"
                                class="size-4 rounded border-ff-border"
                                x-on:change="toggleBooleanFilter(index)"
                            />
                        </template>
                    </div>
                </div>
            </template>
            <div class="mt-2 flex items-center gap-2">
                <button
                    type="submit"
                    class="inline-flex items-center gap-1.5 rounded-md bg-ff-accent px-3 py-1.5 text-sm text-white hover:bg-ff-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
                    :disabled="meta.loading || !filterHasValue"
                >
                    <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707l-7 7V21a1 1 0 01-2 0v-7.293l-7-7A1 1 0 013 6V4z" />
                    </svg>
                    <span x-text="t('table.apply_filter')"></span>
                </button>
                <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-md border border-ff-border bg-white px-3 py-1.5 text-sm text-ff-row hover:bg-ff-row-hover disabled:cursor-not-allowed disabled:opacity-50"
                    x-on:click="clearFilterFocus()"
                    :disabled="meta.loading"
                >
                    <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span x-text="t('table.clear_filter')"></span>
                </button>
                <template x-if="meta.loading">
                    <span class="ms-1 animate-spin text-ff-ring">
                        <svg class="size-5" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                        </svg>
                    </span>
                </template>
            </div>
        </form>
    </div>
</template>

    <!-- Table -->
        <div class="relative w-full print:w-full print:min-w-0 break-after-page printable">
            <input type="file" class="hidden" x-ref="fileUpload" x-on:change="uploadFile($event)" />
        <!-- only print a title a page actually named; x-show's inline style outranks print:block -->
        <div class="hidden my-2 print:block" x-show="form.printTitle || form.object" x-text="form.printTitle || form.object || ''"></div>
        <div
        class="w-full border border-ff-border shadow-md sm:rounded-lg isolate rounded-xl print:h-auto bg-white"
    >
        <!-- Toolbar: actions on the left, search and filter toggle on the right -->
        <div
            class="flex flex-wrap items-center justify-between gap-3 border-b border-ff-border px-4 py-3 print:hidden"
            x-show="table.showToolbar"
            x-cloak
        >
            <div class="flex flex-wrap items-center gap-2">
                <template x-for="button in toolbarFirst">
                    <button
                        type="button"
                        x-on:click="button.action(data, $data)"
                        x-show="!button.show || button.show(selection.length, $data.data)"
                        x-cloak
                        class="inline-flex items-center gap-1.5 rounded-md border border-ff-border bg-white px-2.5 py-1.5 text-sm text-ff-row hover:bg-ff-row-hover"
                    >
                        <span class="size-4 text-neutral-500" x-ff-html="button.icon"></span>
                        <span x-text="button.title"></span>
                    </button>
                </template>
                <button
                    type="button"
                    x-on:click="toolbarAdd()"
                    x-show="table.addable"
                    x-cloak
                    class="inline-flex items-center gap-1.5 rounded-md bg-ff-accent px-2.5 py-1.5 text-sm text-white hover:bg-ff-accent/90"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="12" y1="18" x2="12" y2="12"></line>
                        <line x1="9" y1="15" x2="15" y2="15"></line>
                    </svg>
                    <span x-text="t('table.new_btn')"></span>
                </button>
                <button
                    type="button"
                    x-on:click="toolbarEdit()"
                    x-show="table.editable && selection.length == 1"
                    x-cloak
                    class="inline-flex items-center gap-1.5 rounded-md border border-ff-border bg-white px-2.5 py-1.5 text-sm text-ff-row hover:bg-ff-row-hover"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" class="size-4 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                    <span x-text="t('table.edit_btn')"></span>
                </button>
                <button
                    type="button"
                    x-on:click="toolbarDel()"
                    x-show="table.deletable && selection.length == 1"
                    x-cloak
                    class="inline-flex items-center gap-1.5 rounded-md border border-ff-border bg-white px-2.5 py-1.5 text-sm text-ff-row hover:bg-ff-row-hover"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" class="size-4 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                    <span x-text="t('table.delete_btn')"></span>
                </button>
                <button
                    type="button"
                    x-on:click="toolbarPrint($event)"
                    x-show="table.printable"
                    x-cloak
                    class="inline-flex items-center gap-1.5 rounded-md border border-ff-border bg-white px-2.5 py-1.5 text-sm text-ff-row hover:bg-ff-row-hover"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" class="size-4 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 6 2 18 2 18 9"></polyline>
                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                        <rect x="6" y="14" width="12" height="8"></rect>
                    </svg>
                    <span x-text="t('table.print_btn')"></span>
                </button>
                <!-- Export dropdown -->
                <div class="relative" x-show="table.exportable" x-cloak>
                    <button
                        type="button"
                        x-on:click="toggleExportMenu()"
                        class="inline-flex items-center gap-1.5 rounded-md border border-ff-border bg-white px-2.5 py-1.5 text-sm text-ff-row hover:bg-ff-row-hover"
                        :class="meta.exportOpen ? 'bg-ff-row-hover' : ''"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" class="size-4 text-neutral-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                        </svg>
                        <span x-text="t('table.export_btn')"></span>
                        <svg class="size-3 transition-transform duration-200" :class="meta.exportOpen ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                    </button>
                    <div
                        x-show="meta.exportOpen"
                        x-on:click.away="meta.exportOpen = false"
                        x-cloak
                        class="absolute start-0 z-50 mt-2 w-48 origin-top-left rounded-md bg-white shadow-lg ring-1 ring-black/5"
                    >
                        <div class="py-1">
                            <button x-on:click="exportCsv()" class="flex w-full items-center gap-2 px-3 py-2 text-start text-sm text-ff-row hover:bg-ff-row-hover">
                                <svg class="size-4 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                <span x-text="t('table.export_csv')"></span>
                            </button>
                            <button x-show="selection.length" x-on:click="exportCopySelected()" class="flex w-full items-center gap-2 px-3 py-2 text-start text-sm text-ff-row hover:bg-ff-row-hover">
                                <svg class="size-4 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 9V5a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2h-2M5 9h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8a2 2 0 012-2z"></path>
                                </svg>
                                <span x-text="t('table.copy_selected')"></span>
                            </button>
                            <button x-on:click="exportExcel()" class="flex w-full items-center gap-2 px-3 py-2 text-start text-sm text-ff-row hover:bg-ff-row-hover">
                                <svg class="size-4 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                <span x-text="t('table.export_excel')"></span>
                            </button>
                            <button x-on:click="exportJson()" class="flex w-full items-center gap-2 px-3 py-2 text-start text-sm text-ff-row hover:bg-ff-row-hover">
                                <svg class="size-4 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
                                </svg>
                                <span x-text="t('table.export_json')"></span>
                            </button>
                            <template x-if="selection.length > 0">
                                <div class="my-1 border-t border-ff-border"></div>
                            </template>
                            <template x-if="selection.length > 0">
                                <button x-on:click="exportCsvSelected()" class="flex w-full items-center gap-2 px-3 py-2 text-start text-sm text-ff-row hover:bg-ff-row-hover">
                                    <svg class="size-4 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
                                    </svg>
                                    <span x-text="t('table.export_selected') + ' (' + selection.length + ')'"></span>
                                </button>
                            </template>
                        </div>
                    </div>
                </div>
                <!-- Column show/hide menu -->
                <div class="relative" x-show="table.columnsMenu" x-cloak>
                    <button
                        type="button"
                        x-on:click="toggleColsMenu()"
                        class="inline-flex items-center gap-1.5 rounded-md border border-ff-border bg-white px-2.5 py-1.5 text-sm text-ff-row hover:bg-ff-row-hover"
                    >
                        <svg class="size-4 text-neutral-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M4 5h4v14H4zM10 5h4v14h-4zM16 5h4v14h-4z" />
                        </svg>
                        <span x-text="t('table.columns')"></span>
                        <svg class="size-3 transition-transform duration-200" :class="meta.colsOpen ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                    </button>
                    <div
                        x-show="meta.colsOpen"
                        x-on:click.away="meta.colsOpen = false"
                        x-cloak
                        class="absolute start-0 z-50 mt-2 w-56 origin-top-left rounded-md bg-white shadow-lg ring-1 ring-black/5"
                    >
                        <div class="py-1 max-h-72 overflow-y-auto">
                            <template x-for="f in menuFields" :key="f.name">
                                <div class="flex items-center gap-1 px-3 py-2 text-sm hover:bg-ff-row-hover">
                                    <label class="flex flex-1 cursor-pointer items-center gap-2 text-ff-row">
                                        <input
                                            type="checkbox"
                                            :checked="f.visible"
                                            :disabled="f.visible && cols.length <= 1"
                                            x-on:change="toggleColumn(f.name)"
                                            class="rounded-sm outline-hidden size-4 bg-ff-input border-ff-border outline-0 focus:outline-hidden focus:ring-2 focus:ring-ff-ring"
                                        />
                                        <span x-text="f.title || f.name"></span>
                                    </label>
                                    <button
                                        type="button"
                                        :title="t('table.pin')"
                                        :aria-label="t('table.pin') + ' ' + (f.title || f.name)"
                                        x-on:click="cyclePin(f)"
                                        class="rounded p-0.5 outline-0 focus-visible:ring-2 focus-visible:ring-ff-ring"
                                        x-bind:class="f.pin ? 'text-ff-ring' : 'text-neutral-400 hover:text-ff-row'"
                                    >
                                        <svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" x-bind:class="f.pin === 'right' ? '-scale-x-100' : ''">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a1 1 0 0 0 0-2H8a1 1 0 0 0 0 2h1z" />
                                        </svg>
                                    </button>
                                </div>
                            </template>
                            <div class="my-1 border-t border-ff-border"></div>
                            <button
                                type="button"
                                x-on:click="showAllColumns()"
                                class="flex w-full items-center gap-2 px-3 py-2 text-start text-sm text-ff-row hover:bg-ff-row-hover"
                            >
                                <span x-text="t('table.show_all')"></span>
                            </button>
                        </div>
                    </div>
                </div>
                <template x-for="button in toolbarMain">
                    <button
                        type="button"
                        x-on:click="button.action(data, $data)"
                        x-show="!button.show || button.show(selection.length, $data.data)"
                        x-cloak
                        class="inline-flex items-center gap-1.5 rounded-md border border-ff-border bg-white px-2.5 py-1.5 text-sm text-ff-row hover:bg-ff-row-hover"
                    >
                        <span class="size-4 text-neutral-500" x-ff-html="button.icon"></span>
                        <span x-text="button.title"></span>
                    </button>
                </template>
            </div>
            <div class="flex items-center gap-2">
                <label for="table-quick" class="sr-only" x-text="t('table.quick_filter')"></label>
                <div class="relative" x-show="table.quickFilter" x-cloak>
                    <input
                        type="text"
                        id="table-quick"
                        class="w-36 rounded-md border border-ff-border bg-white py-1.5 pe-8 ps-3 text-sm text-ff-row placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-ff-ring"
                        :placeholder="t('table.quick_filter')"
                        x-model="quick"
                        x-on:input.debounce="applyQuickFilter()"
                        autocomplete="off"
                        spellcheck="false"
                    />
                    <svg class="pointer-events-none absolute inset-y-0 end-2.5 my-auto size-4 text-neutral-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M7 12h10m-7 6h4"></path>
                    </svg>
                </div>
                <label for="table-search" class="sr-only" x-text="t('table.search')"></label>
                <div class="relative" x-show="table.searchBox && params.searchable.length" x-cloak>
                    <input
                        type="text"
                        id="table-search"
                        class="w-48 rounded-md border border-ff-border bg-white py-1.5 pe-8 ps-3 text-sm text-ff-row placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-ff-ring md:w-60"
                        :placeholder="t('table.search')"
                        x-model="params.search"
                        x-on:input.debounce="doSearch()"
                        autocomplete="one-time-code"
                        spellcheck="false"
                    />
                    <svg class="pointer-events-none absolute inset-y-0 end-2.5 my-auto size-4 text-neutral-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"></path>
                    </svg>
                </div>
                    <button
                        type="button"
                        x-on:click="table.showFilter = !table.showFilter"
                        :aria-label="t('table.filter_panel')"
                        x-show="params.filter.length"
                    x-cloak
                    class="relative rounded-md border p-2 transition-colors hover:bg-ff-row-hover"
                    :class="table.showFilter ? 'border-ff-ring bg-ff-row-hover' : 'border-ff-border bg-white'"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="size-5 text-neutral-500">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                    </svg>
                    <span
                                                        x-show="filterBadgeOn"
                                                        class="ff-badge"
                                                        x-text="filterBadgeCount"
                    ></span>
                </button>
            </div>
        </div>

        <div class="w-full">
                <div
                    class="w-full overflow-auto"
                    x-bind:class="table.containerClass"
                    x-bind:id="table.containerId"
                    x-on:scroll="table.progressiveLoad && $event.target.scrollHeight - $event.target.scrollTop === $event.target.clientHeight && loadMore()"
                >
                    <table
                        class="w-full min-w-full border-separate overscroll-none border-spacing-0 text-ff-row"
                        role="grid"
                        :aria-rowcount="state.total"
                        x-bind:class="tableFixedClass"
                    >
                        <colgroup>
                            <template x-if="selectionCheckboxOn">
                                <col x-bind:style="colGroupStyle('__selection')" />
                            </template>
                            <template x-for="col in cols" :key="col">
                                <col x-bind:style="colGroupStyle(col)" />
                            </template>
                        </colgroup>
                        <thead class="sticky top-0 z-20">
                            <template x-if="!table.customHeader">
                                <tr role="row">
                                    <template
                                        x-if="selectionCheckboxOn"
                                    >
                                        <th
                                            data-col="__selection"
                                            class="ps-4 pe-3 text-sm font-semibold text-start border-b border-ff-border bg-ff-header text-ff-header-text lg:text-base"
                                            x-bind:class="hasLeftPin ? 'sticky z-30' : ''"
                                            x-bind:style="pinStyle('__selection')"
                                            role="columnheader"
                                            scope="col"
                                        >
                                            <input
                                                type="checkbox"
                                                :aria-label="t('table.select_all')"
                                                x-on:click.stop="toggleSelect()"
                                                :checked="selection.length > 0"
                                                :indeterminate="selection.length > 0 && selection.length < rows.length"
                                                class="rounded-sm outline-hidden size-4 bg-ff-input border-ff-border bg-ff-input outline-0 focus:outline-hidden focus:ring-2 focus:ring-ff-ring"
                                            />
                                        </th>
                                    </template>
                                    <template x-for="(col, index) in cols">
                                        <th
                                            :data-col="col"
                                            x-on:click="headerClick($event, col)"
                                            class="relative ps-4 pe-3 text-sm font-semibold text-start border-b border-ff-border bg-ff-header text-ff-header-text lg:text-base"
                                            x-bind:class="headerCellClass(col)"
                                            x-bind:style="pinStyle(col)"
                                            role="columnheader"
                                            scope="col"
                                            :aria-sort="table.sorting && table.sorting != 'none' && table.sortable[col] ? ariaSort(col) : undefined"
                                            :title="titles[index]"
                                        >
                                            <div class="flex items-center">
                                                <span x-text="sidx(col)" class="pe-0.5 text-ff-muted"></span>
                                                <span x-text="titles[index]" class="whitespace-nowrap"></span>
                                                <template
                                                    x-if="table.sorting && table.sorting != 'none' && table.sortable[col]"
                                                >
                                                    <button
                                                        class="w-3 h-3 ms-1 print:hidden focus:outline-hidden focus:ring-2 focus:ring-ff-ring"
                                                        :aria-label="colLabel(index, col)"
                                                        x-ff-html="getSortIcon(col)"
                                                    ></button>
                                                </template>
                                            </div>
                                            <div
                                                x-show="table.resizable"
                                                x-on:mousedown="startColumnResize($event, col)"
                                                x-on:dblclick="resetColumnWidth(col)"
                                                x-on:keydown="resizeColumnByKey($event, col)"
                                                tabindex="0"
                                                role="slider"
                                                aria-orientation="vertical"
                                                :aria-label="colLabel(index, col)"
                                                aria-valuemin="40"
                                                aria-valuemax="800"
                                                :aria-valuenow="resizeAriaValue($el, col)"
                                                class="absolute inset-y-0 end-0 w-1.5 cursor-col-resize hover:bg-ff-ring/30 print:hidden"
                                            ></div>
                                        </th>
                                    </template>
                                </tr>
                            </template>
                            <template x-if="table.customHeader">
                                <template x-for="row in table.customHeader">
                                    <tr role="row">
                                        <template x-for="col in row">
                                            <th
                                                class="px-4 text-sm font-semibold text-start border-b border-ff-border bg-ff-header text-ff-header-text lg:text-base"
                                                :class="customHeaderCellClass(col, row)"
                                                x-init="applyHeaderAttrs($el, col)"
                                                role="columnheader"
                                                scope="col"
                                            >
                                                <div class="flex items-center justify-center">
                                                    <span x-ff-html="col.title" class="whitespace-nowrap"></span>
                                                </div>
                                            </th>
                                        </template>
                                    </tr>
                                </template>
                            </template>
                        </thead>
                        <tbody>
                            <!-- Skeleton loader rows: first load (no rows yet) or
                                 progressive append. During page navigation the stale
                                 rows stay until replaced \u2014 skeleton + stale rows
                                 together double the height and flash a scrollbar. -->
                            <template x-if="meta.progressiveLoading || (meta.loading && rows.length === 0)">
                                <template x-for="n in (table.density == 'compact' ? 8 : 5)" :key="n">
                                    <tr role="row" aria-hidden="true" class="animate-pulse">
                                        <template
                                            x-if="selectionCheckboxOn"
                                        >
                                            <td
                                                role="cell"
                                                x-bind:class="{ 'py-2': table.density == 'compact', 'py-4': table.density != 'compact', 'sticky z-10 bg-white': hasLeftPin }"
                                                x-bind:style="pinStyle('__selection')"
                                                class="px-3 text-sm border-b border-ff-border lg:text-base"
                                            >
                                                <div class="w-4 h-4 rounded bg-ff-subtle"></div>
                                            </td>
                                        </template>
                                        <template x-for="(col, index) in cols" :key="col">
                                            <td
                                                role="cell"
                                                x-bind:class="{ 'py-2': table.density == 'compact', 'py-4': table.density != 'compact', 'sticky z-10 bg-white': pinSide(col) }"
                                                x-bind:style="pinStyle(col)"
                                                class="px-3 text-sm border-b border-ff-border lg:text-base"
                                            >
                                                <div
                                                    x-bind:class="{
                                                    'h-3': table.density == 'compact',
                                                    'h-4': table.density != 'compact'
                                                }"
                                                    x-bind:style="skeletonStyle(index)"
                                                    class="rounded bg-ff-subtle"
                                                ></div>
                                            </td>
                                        </template>
                                    </tr>
                                </template>
                            </template>
                        </tbody>
                        <!-- Data rows: one <tbody> per group (HTML allows many); a group
                             without groupBy renders as a single identity block. Grouping is a
                             render layer \u2014 this.rows stays flat for selection/keyboard/export. -->
                            <template x-for="group in rowGroups" :key="group.key">
                                <tbody>
                                    <template x-if="table.groupBy && !table.parentKey">
                                        <tr class="bg-ff-header/60" role="row">
                                            <template
                                                x-if="selectionCheckboxOn"
                                            >
                                                <td
                                                    x-bind:class="{ 'sticky z-10 bg-white': hasLeftPin }"
                                                    x-bind:style="pinStyle('__selection')"
                                                    class="px-3 py-1.5 text-sm border-b border-ff-border"
                                                    role="cell"
                                                ></td>
                                            </template>
                                            <template x-for="col in cols" :key="col">
                                                <td
                                                    x-bind:class="groupCellClass(col)"
                                                    x-bind:style="pinStyle(col)"
                                                    class="px-3 py-1.5 text-sm border-b border-ff-border"
                                                    role="cell"
                                                >
                                                    <template x-if="col === table.groupBy">
                                                        <button type="button" class="inline-flex items-center gap-1.5 hover:text-ff-row" :aria-expanded="groupAriaExpanded(group)" :aria-label="t('table.toggle_group')" x-on:click="toggleGroup(group.key)">
                                                            <svg class="size-3 transition-transform" x-bind:class="group.collapsed ? '' : 'rotate-90'" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                                                            </svg>
                                                            <span x-text="group.value"></span>
                                                            <span class="ff-badge ff-badge-inline" x-text="group.count"></span>
                                                        </button>
                                                    </template>
                                                    <template x-if="col !== table.groupBy && group.sums[col] != null">
                                                        <!-- formatters taking a row (documented (value, name, row) API) get the raw
                                                             number here: a sum has no single row, and calling with null would crash them -->
                                                        <div class="ff-num" x-text="table.formatter[col] && table.formatter[col].length < 3 ? valuing(table.formatter[col], group.sums[col], col, null) : group.sums[col]"></div>
                                                    </template>
                                                </td>
                                            </template>
                                        </tr>
                                    </template>
                                    <template x-for="r in group.rows" :key="r.row.id || r.idx">
                                        <tr
                                            x-bind:class="rowClasses(r.idx, r.row)"
                                            :data-index="r.idx"
                                            x-on:click="handleRowClick($event, r.idx)"
                                            x-on:keydown="handleKeyboardShortcut"
                                            :tabindex="state.cursorIndex === r.idx ? 0 : -1"
                                            :aria-selected="rowAriaSelected(r)"
                                            class="group relative transition-colors duration-150 border-b focus:outline-hidden focus:ring-2 focus:ring-ff-ring focus:ring-inset hover:bg-ff-subtle"
                                            role="row"
                                        >
                                            <template
                                                x-if="selectionCheckboxOn"
                                            >
                                                <td
                                                    x-bind:class="{ 'py-2': table.density == 'compact', 'py-4': table.density != 'compact', 'sticky z-10 bg-white': hasLeftPin }"
                                                    x-bind:style="pinStyle('__selection')"
                                                    class="px-3 text-sm border-b border-ff-border lg:text-base"
                                                    role="cell"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        class="checkbox"
                                                        :aria-label="t('table.select_row')"
                                                        x-model="state.rowState[r.idx].selected"
                                                        x-on:change="handleCheckboxChange(r.idx, $event)"
                                                        x-on:click.stop
                                                    />
                                                </td>
                                            </template>
                                            <template x-for="(col, cidx) in cols">
                                                <td
                                                x-bind:class="dataCellClass(r, col, cidx)"
                                                    valign="top"
                                                    x-bind:style="pinStyle(col)"
                                                    class="max-w-xs px-3 text-sm truncate border-b border-ff-border lg:text-base"
                                                    role="cell"
                                                    :title="cellTooltip(r, col)"
                                                x-on:dblclick="inlineEditStart(r, col)"
                                                >
                                                    <!-- tree indent + expand chevron on the first column; the tree
                                                         entry rides the group loop as a singleton, so group.depth is the node depth -->
                                                    <template x-if="table.parentKey && cidx === 0 && group.depth > 0">
                                                        <span class="inline-block shrink-0" x-bind:style="'width:' + (group.depth * 16) + 'px'"></span>
                                                    </template>
                                                    <template x-if="table.parentKey && cidx === 0 && isBranch(r.row)">
                                                        <button type="button" class="shrink-0 rounded hover:bg-ff-row-hover focus:outline-hidden focus:ring-2 focus:ring-ff-ring" :aria-expanded="nodeAriaExpanded(r.row)" :aria-label="t('table.toggle_node')" x-on:click.stop="toggleNode(r.row[form.pk])">
                                                            <svg class="size-3 transition-transform" x-bind:class="nodeExpanded(r.row) ? 'rotate-90' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                                                            </svg>
                                                        </button>
                                                    </template>
                                                    <template x-if="state.editingCell && state.editingCell.key === r.idx + ':' + col">
                                                        <div class="w-full">
                                                            <template x-if="isTextareaField(col)">
                                                                <textarea data-inline-input class="w-full px-2 py-1 text-sm border rounded-md border-ff-border" x-model="state.editingCell.value" x-on:keydown.enter.stop="inlineEditCommit($event, r, col)" x-on:keydown.escape.stop="inlineEditCancel()" x-on:blur="inlineEditCommit($event, r, col)"></textarea>
                                                            </template>
                                                            <template x-if="!isTextareaField(col)">
                                                                <input data-inline-input class="w-full px-2 py-1 text-sm border rounded-md border-ff-border" x-bind:type="inlineInputType(col)" x-model="state.editingCell.value" x-on:keydown.enter.stop="inlineEditCommit($event, r, col)" x-on:keydown.escape.stop="inlineEditCancel()" x-on:blur="inlineEditCommit($event, r, col)" />
                                                            </template>
                                                        </div>
                                                    </template>
                                                    <template x-if="editingOff(r, col) && cellPlain(col)">
                                                        <div x-text="valuing(table.formatter[col], r.row[col], col, r.row)"></div>
                                                    </template>
                                                    <template x-if="editingOff(r, col) && cellRaw(col)">
                                                        <div x-ff-html="valuing(table.formatter[col], r.row[col], col, r.row)"></div>
                                                    </template>
                                                </td>
                                            </template>
                                        </tr>
                                    </template>
                                </tbody>
                            </template>
                            <template x-if="rows.length == 0 && !meta.loading">
                                <tbody>
                                <tr role="row">
                                    <td
                                        x-bind:class="{ 'py-8': table.density == 'compact', 'py-12': table.density != 'compact' }"
                                        class="px-3 text-sm border-b border-ff-border lg:text-base text-center"
                                        x-bind:colspan="emptyColspan"
                                        role="cell"
                                    >
                                        <div class="flex flex-col items-center justify-center gap-3">
                                            <svg
                                                class="w-12 h-12 text-ff-muted"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    stroke-linecap="round"
                                                    stroke-linejoin="round"
                                                    stroke-width="1"
                                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                ></path>
                                            </svg>
                                            <div class="text-center">
                                                <p
                                                    class="text-ff-muted font-medium"
                                                    x-text="table.noDataMessage || t('table.no_data')"
                                                ></p>
                                                <p
                                                    class="text-sm text-ff-muted mt-1"
                                                    x-text="table.noDataDescription || t('table.no_data_description')"
                                                ></p>
                                            </div>
                                        </div>
                                     </td>
                                 </tr>
                                </tbody>
                             </template>
                         <template x-if="table.footerData">
                            <tfoot class="sticky -bottom-1 z-10 bg-ff-header">
                                <template x-for="row in table.footerData">
                                    <tr role="row">
                                        <td
                                            x-show="selectionCheckboxOn"
                                            class="px-3 text-sm border-b border-ff-border lg:text-base"
                                            role="cell"
                                        ></td>
                                        <template x-for="fcol in cols">
                                            <td
                                                x-bind:class="footerCellClass(row, fcol)"
                                                class="px-3 text-sm border-b border-ff-border lg:text-base"
                                                role="cell"
                                            >
                                                <template x-if="footerPlain(row, fcol)">
                                                    <div x-text="valuing(footerCell(row, fcol).formatter, footerCell(row, fcol).value)"></div>
                                                </template>
                                                <template x-if="footerRaw(row, fcol)">
                                                    <div x-ff-html="valuing(footerCell(row, fcol).formatter, footerCell(row, fcol).value)"></div>
                                                </template>
                                            </td>
                                        </template>
                                    </tr>
                                </template>
                            </tfoot>
                        </template>
                    </table>
                </div>


                <!-- Error state -->
                <div
                    x-show="meta.error && !meta.loading"
                    x-cloak
                    class="flex items-center justify-center p-8 bg-surface"
                >
                    <div class="text-center max-w-md">
                        <div class="mb-4">
                            <svg
                                class="w-12 h-12 mx-auto text-ff-danger"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="1"
                                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                                ></path>
                            </svg>
                        </div>
                        <h3
                            class="text-lg font-medium text-ff-row mb-2"
                            x-text="t('table.error_title')"
                        ></h3>
                        <p
                            class="text-sm text-ff-muted mb-4"
                            x-text="errorMessage"
                        ></p>
                        <div class="flex gap-2 justify-center">
                            <button
                                x-on:click="retry()"
                                class="px-4 py-2 text-sm font-medium text-white bg-ff-accent hover:brightness-110 rounded-lg transition-colors"
                                x-text="t('table.retry')"
                            ></button>
                            <button
                                x-on:click="meta.error = null"
                                class="px-4 py-2 text-sm font-medium text-ff-muted bg-ff-subtle hover:bg-ff-row-hover rounded-lg transition-colors"
                                x-text="t('table.dismiss')"
                            ></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Footer -->
    <div class="flex flex-col gap-4 pt-4 print:hidden">
        <!-- Pending transactions bar (\xA74.2): staged ops await commit or discard -->
        <template x-if="state.pendingOps.length">
            <div class="flex items-center justify-between rounded-lg border border-ff-border bg-ff-accent-soft px-4 py-2 text-sm print:hidden" role="status" :aria-label="t('table.pending_changes')">
                <span class="flex items-center gap-2 text-ff-row">
                    <span class="ff-badge" x-text="state.pendingOps.length"></span>
                    <span x-text="t('table.pending_changes')"></span>
                </span>
                <span class="flex items-center gap-3">
                    <button type="button" class="text-xs text-ff-muted hover:underline" x-on:click="undoChange()" x-text="t('table.undo')"></button>
                    <button type="button" class="text-xs text-ff-muted hover:underline" x-on:click="discardChanges()" x-text="t('table.discard')"></button>
                    <button type="button" class="rounded-md bg-ff-accent px-3 py-1 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50" x-on:click="commitChanges()" :disabled="meta.saving" x-text="t('table.commit')"></button>
                </span>
            </div>
        </template>
        <!-- Record count and loading indicator - always visible on screen -->
        <div class="flex items-center justify-between text-ff-muted print:hidden">
            <div class="flex items-center gap-2">
                <span class="text-sm font-normal">
                    <template x-if="table.progressiveLoad">
                        <span>
                            <span x-text="t('table.showing')"></span>
                            <span class="font-semibold" x-text="rows.length"></span>
                            <span x-text="t('table.of')"></span>
                            <span class="font-semibold" x-text="state.total"></span>
                        </span>
                    </template>
                    <template x-if="!table.progressiveLoad">
                        <span>
                            <span x-text="t('table.showing')"></span>
                            <span class="font-semibold" dir="ltr">
                                <span x-text="firstDisplayedRow"></span>
                                -
                                <span x-text="lastDisplayedRow"></span>
                            </span>
                            <span x-text="t('table.of')"></span>
                            <span class="font-semibold" x-text="totalDisplayedRow"></span>
                        </span>
                    </template>
                </span>

            </div>

            <!-- Load More button - only visible in progressive load mode when there's more data -->
            <button
                x-show="table.progressiveLoad && rows.length < state.total"
                x-on:click="loadMore()"
                :disabled="meta.progressiveLoading"
                class="px-4 py-2 text-sm font-medium rounded-lg bg-ff-subtle hover:bg-ff-row-hover disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <span x-show="!meta.progressiveLoading" x-text="t('table.load_more')"></span>
                <span x-show="meta.progressiveLoading" x-text="t('table.loading') + '...'"></span>
            </button>
        </div>

        <!-- Pagination controls - only visible when progressive load is disabled -->
        <div
            x-show="!table.progressiveLoad && table.paging !== false"
            class="flex items-center justify-between print:hidden"
            role="group"
            aria-label="Table navigation"
        >
            <ul
            class="inline-flex items-center -space-x-px bg-white text-ff-row print:hidden"
            x-show="state.total > params.size"
                x-cloak
            >
                <li>
                    <a
                        x-on:click="goPrevPage()"
                        class="block px-3 py-2 ms-0 leading-tight border rounded-s-lg bg-white border-ff-border hover:bg-ff-row-hover"
                    >
                        <span class="sr-only" x-text="t('table.previous')"></span>
                        <svg
                            class="size-5"
                            aria-hidden="true"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                fill-rule="evenodd"
                                d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                                clip-rule="evenodd"
                            ></path>
                        </svg>
                    </a>
                </li>
                <template x-for="(p, i) in paging" :key="i">
                    <li>
                        <a
                            x-on:click="pageClick(p)"
                            :class="paging[i] == currentPage ? 'z-10 text-ff-accent bg-ff-accent-soft border-ff-border hover:bg-ff-row-hover ' : 'bg-white border-ff-border hover:bg-ff-row-hover '"
                            class="px-3 py-2 leading-tight border"
                            x-text="p"
                        ></a>
                    </li>
                </template>
                <li>
                    <a
                        x-on:click="goNextPage()"
                        class="block px-3 py-2 leading-tight border rounded-e-lg bg-white border-ff-border hover:bg-ff-row-hover"
                    >
                        <span class="sr-only" x-text="t('table.next')"></span>
                        <svg
                            class="size-5"
                            aria-hidden="true"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                fill-rule="evenodd"
                                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                                clip-rule="evenodd"
                            ></path>
                        </svg>
                    </a>
                </li>
            </ul>
        </div>
    </div>
</div>
`;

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
      previous: "Previous",
      next: "Next",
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
      previous: "Sebelumnya",
      next: "Berikutnya",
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
      previous: "\u0627\u0644\u0633\u0627\u0628\u0642",
      next: "\u0627\u0644\u062A\u0627\u0644\u064A",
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
      previous: "\u524D\u3078",
      next: "\u6B21\u3078",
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
      previous: "Zur\xFCck",
      next: "Weiter",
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
function comparisonOf(op) {
  switch (op) {
    case "EQ":
      return "=";
    case "NEQ":
    case "!=":
      return "<>";
    case "LT":
      return "<";
    case "LTE":
      return "<=";
    case "GT":
      return ">";
    case "GTE":
      return ">=";
    default:
      return op;
  }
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
    const blank = entry.blank === true;
    const value = String(entry.value ?? "").trim();
    const value2 = String(entry.value2 ?? "").trim();
    if (value === "" && !blank) return () => true;
    const key = keyOf(entry);
    const op = String(entry.op || "LIKE").toUpperCase();
    const notNull = (test) => (r) => r[key] != null && test(r);
    switch (op) {
      case "LIKE":
      case "CONTAINS":
      case "CONTAIN":
        return (r) => like(r[key], value, { wild });
      case "NOT LIKE":
      case "NOT CONTAINS":
      case "NOT CONTAIN":
        return notNull((r) => like(r[key], value, { negate: true, wild }));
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
        return value2 === "" ? () => true : notNull((r) => cmp(r[key], value) >= 0 && cmp(r[key], value2) <= 0);
      case "IN":
      case "NOT IN": {
        const items = value.split("|").map((s) => s.trim()).filter(Boolean);
        if (items.length === 0 && !blank) {
          console.warn(`FFTable: an IN list with nothing in it (protocol 2.1) \u2014 the entry matches nothing`);
          return () => false;
        }
        const hit = (r) => (blank || r[key] != null) && (blank && (r[key] == null || r[key] === "") || items.some((item) => equals(r[key], item)));
        return op === "IN" ? hit : notNull((r) => !hit(r));
      }
    }
    const c = comparisonOf(op);
    if (!["=", "<>", "<", "<=", ">", ">="].includes(c)) {
      console.warn(`FFTable: unsupported filter operator "${op}" (protocol 2.1) \u2014 the entry matches nothing`);
      return () => false;
    }
    switch (c) {
      case "=":
        return notNull((r) => equals(r[key], value) || value2 !== "" && equals(r[key], value2));
      case "<>":
        return notNull((r) => !equals(r[key], value) && (value2 === "" || !equals(r[key], value2)));
      case "<":
        return notNull((r) => cmp(r[key], value) < 0 || value2 !== "" && cmp(r[key], value2) > 0);
      case "<=":
        return notNull((r) => cmp(r[key], value) <= 0 || value2 !== "" && cmp(r[key], value2) >= 0);
      case ">":
        return notNull((r) => cmp(r[key], value) > 0 && (value2 === "" || cmp(r[key], value2) < 0));
      default:
        return notNull((r) => cmp(r[key], value) >= 0 && (value2 === "" || cmp(r[key], value2) <= 0));
    }
  };
  const standing = (params.limit ?? []).map((entry) => condition(entry, true));
  const panel = (params.filter ?? []).map((entry) => condition(entry));
  const search = String(params.search ?? "").trim();
  const parts = search === "" ? [] : (params.searchable ?? []).map((entry) => condition({ ...entry, value: search }));
  return rows.filter(
    (r) => standing.every((test) => test(r)) && panel.every((test) => test(r)) && (parts.length === 0 || parts.some((part) => part(r)))
  );
}
function pageFromResponse(response, size, requestedPos) {
  let total = response.total || 0;
  const limit = response.limit;
  const applied = typeof limit === "number" && limit > 0 ? limit : size;
  let count = Math.ceil(total / applied);
  let pos = response.pos ?? requestedPos;
  return { total, count, pos, size: applied };
}

// src/js/util.js
var isFunction = (f) => Boolean(f && typeof f === "function");
function functioning(a, b) {
  if (typeof a === "function") {
    return (...args) => a(...args, b);
  } else if (a === null || a === void 0) {
    return () => null;
  } else {
    return () => a;
  }
}
function valuing(a, b, ...args) {
  if (typeof a == "function") {
    return a(b, ...args);
  } else {
    return b;
  }
}
function alpining(...args) {
  const result = {};
  args.forEach((arg) => {
    if (typeof arg === "object" && arg !== null) {
      Object.keys(arg).forEach((e) => {
        if (arg[e]) result[e] = arg[e];
      });
    } else {
      if (arg) result[arg] = true;
    }
  });
  return result;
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
function injectTemplate(el, fallbackHtml) {
  const tpl = el.querySelector(":scope > template");
  el.innerHTML = tpl ? tpl.innerHTML : fallbackHtml;
  if (el.id) el.removeAttribute("id");
}

// src/js/exporting.js
function toCsv(titles, cols, rows) {
  const cell = (v) => {
    if (v === void 0) return "";
    if (v === null) return "null";
    if (typeof v === "string") {
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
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
var dialog_default = '<div class="ff-popup-card w-full max-w-md rounded-lg bg-white p-6 text-center shadow-xl">%ICONS%<h3 class="py-2 text-xl font-bold text-neutral-700">%TITLE%</h3><ul class="mx-2 mb-5 w-full list-disc text-start text-sm font-normal text-neutral-600 %ALIGN%">%MESSAGE%</ul><div class="mb-4 flex justify-center gap-2">%BUTTONS%</div></div>\n';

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
    el.className = "ff-popup ff-scope fixed inset-0 m-auto w-fit h-fit";
    document.body.append(el);
    const buttons = opts.buttons ?? [
      { title: opts.okTitle ?? "Ok", type: "ok", onclick: opts.onOk },
      ...opts.cancelTitle ? [{ title: opts.cancelTitle, type: "cancel" }] : []
    ];
    el.innerHTML = dialog_default.replace("%ICONS%", ICONS[opts.type ?? "info"] ?? "").replace("%TITLE%", opts.title ?? "").replace("%ALIGN%", opts.align === "center" ? "text-center" : "").replace("%MESSAGE%", opts.message ?? "").replace("%BUTTONS%", buttons.map(
      (b, i) => `
                        <button type="button" data-ff-button="${i}" class="ff-popup-btn ${b.type === "ok" ? "ff-popup-btn-primary" : ""} min-w-24 rounded-md px-4 py-2 text-sm">${b.title}</button>`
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
      okTitle: "Ok",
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
var DEFAULT_PAGE_SIZE = 30;
var gridsOnPage = 0;
var alpineRef = null;
function setAlpine(alpine2) {
  alpineRef = alpine2;
}
var alpine = () => alpineRef ?? /** @type {any} */
globalThis.Alpine;
function registerFFDirectives(alpine2) {
  if (!alpine2 || alpine2._fftableDirectives || typeof alpine2.directive !== "function") return;
  alpine2._fftableDirectives = true;
  alpine2.directive("ff-html", (el, { expression }, { effect, evaluateLater }) => {
    const evaluate = evaluateLater(expression);
    effect(
      () => {
        evaluate((value) => {
          if (el.innerHTML === value) return;
          alpine2.mutateDom(() => {
            Array.from(el.children).forEach((child) => alpine2.destroyTree(child));
            el.innerHTML = value != null ? value : "";
            el._x_ignoreSelf = true;
            alpine2.initTree(el);
            delete el._x_ignoreSelf;
          });
        });
      },
      { priority: "structural" }
    );
  });
}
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
      progressiveLoading: false,
      exportOpen: false,
      // export dropdown visibility (CSP template can't inline x-data)
      colsOpen: false
      // column show/hide menu visibility (same)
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
      reqSeq: 0,
      // id of the newest dispatched request; older responses are discarded
      stagedSeq: 0
      // source of the temporary key a staged add carries until the server assigns one
    },
    params: {
      pos: 0,
      size: 10,
      limit: [],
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
      pageSize: DEFAULT_PAGE_SIZE,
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
            // a row without a file carries "" (or nothing): an empty value is an empty descriptor
            decoder: (v) => v === "" || v == null ? {} : typeof v === "string" ? JSON.parse(v) : v,
            default: {}
          });
        }
        if (f.formatter) this.table.formatter[f.name] = f.formatter;
        const lock = this.table.sortable[f.name];
        this.table.sortable[f.name] = typeof f.sortable === "boolean" ? f.sortable : typeof lock === "boolean" ? lock : true;
        f.visible = typeof f.visible === "boolean" ? f.visible : true;
        const prefix = f.queryPrefix ? `${f.queryPrefix}.` : "";
        this.queryColumns[f.name] = prefix + f.name;
        if (f.searchable) {
          this.params.searchable.push({
            col: prefix + f.name,
            op: f.searchable === true ? "LIKE" : f.searchable
            // "LIKE when it names none" (protocol 2.2)
          });
        }
        if (f.filter) {
          const { op, facet } = typeof f.filter === "string" ? { op: f.filter } : f.filter;
          this.params.filter.push({
            title: f.title,
            col: prefix + f.name,
            name: f.name,
            op: op || "LIKE",
            value: "",
            facet: !!facet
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
        let maxOrder = Math.max(...fwOrder.map((e) => e.order));
        this.fields.filter((e) => !e.order).forEach((e, i) => e.order = maxOrder + i + 1);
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
      if (!(Number.isInteger(this.table.pageSize) && this.table.pageSize >= 1)) {
        console.warn(
          `FFTable: pageSize must be \u2265 1, got ${this.table.pageSize} \u2014 using ${DEFAULT_PAGE_SIZE}`
        );
        this.table.pageSize = DEFAULT_PAGE_SIZE;
      }
      this.params.size = this.table.pageSize;
      this.params.limit = this.table.limit;
      this.sort = this.initialSort();
      this.pruneSort();
      this._wireSort();
      if (this.table.deferLoading) this._runFormInitOnce();
      this.urlState = gridsOnPage === 1 && !this.table.progressiveLoad;
      this.urlState && this.readUrl();
      if (isFunction(this.table.onInit)) {
        this.table.onInit(this.$data);
      }
      this._onPageHide = (e) => e.persisted || this.cleanup();
      window.addEventListener("pagehide", this._onPageHide);
      if (!this.table.deferLoading) {
        queueMicrotask(() => {
          const root = [...document.querySelectorAll("[data-fftable]")].find((el) => {
            const a = alpine();
            const p = a && a.$data(el);
            return p && p.meta && p.table && p.table.containerId === this.table.containerId;
          });
          const proxy = root ? alpine().$data(root) : this;
          proxy.fetch();
        });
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
    async fetch(appending = false) {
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
          document.getElementById(this.table.containerId)?.scroll({ top: 0, left: 0, behavior: "auto" });
        }, 100);
        this._runFormInitOnce();
        isFunction(this.table.onFetched) && this.table.onFetched(this.params);
        this.saveLayout();
        this.urlState && this.writeUrl();
        return;
      }
      this.meta.loading = true;
      this.meta.error = null;
      if (this.table.progressiveLoad && !appending) this.params.pos = 0;
      const seq = ++this.state.reqSeq;
      try {
        const response = await fetchData(this.table.url, this._wireParams()) ?? {};
        if (seq !== this.state.reqSeq) return;
        if (response) {
          let rows = decodeRows(response.subset || [], this.fields);
          if (this.table.progressiveLoad) {
            if (appending) {
              this._rawRows.push(...rows);
              this.rows.push(...this._pipeline(rows, false));
            } else {
              this._paint(rows);
              const { total, count, size } = pageFromResponse(response, this.params.size, 0);
              this.state.total = total;
              this.state.count = count;
              this.params.size = size;
              this.clearSelection();
            }
            this.syncRowState();
          } else {
            this._paint(rows);
            const { total, count, pos, size } = pageFromResponse(
              response,
              this.params.size,
              this.params.pos
            );
            this.state.total = total;
            this.state.count = count;
            this.params.size = size;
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
    },
    /**
     * Get small number of index order to be displayed in the table
     * @param {string} field - name of the field
     * @returns {string} The small number index order
     */
    sidx(field) {
      return sortIndex(this.sort, field, this.table.sorting);
    },
    // Template-expression helpers exposed on the component scope so Alpine
    // resolves them there first and window globals become unnecessary. The
    // script-tag entry still also exposes them on window for pages that call
    // them in their own markup.
    valuing,
    functioning,
    alpining,
    ffOptions,
    // the filter panel lists a select field's options through it
    // ---- CSP-safe template helpers --------------------------------------
    // One template serves the standard AND the CSP Alpine build (no fork):
    // the CSP parser rejects optional chaining, `??`, arrows, template
    // literals, regex literals, multi-statement handlers and global
    // references (Math/Object/String/window/document). Every such expression
    // moved here from the template; each mirrors the exact semantics it
    // replaced, including the aria attribute nuances (String() keeps
    // "false" present, bare booleans let Alpine drop the attribute).
    afterConstructLater() {
      this.$nextTick(() => this.afterConstruct());
    },
    get filterPanelClass() {
      return this.table.filter?.width || "xl:w-2/3";
    },
    get filterTwoCols() {
      return this.table.filter?.cols == 2;
    },
    facetLabel(opt) {
      return opt.value === "" ? this.t("table.facet_blank") : opt.label ?? opt.value;
    },
    // the bare type check — BETWEEN's from/to inputs use it (they live inside
    // an op == 'BETWEEN' branch, so the op guard below must not apply there)
    isTextInputType(field) {
      return ["number", "date", "datetime-local", "email", "month", "password", "tel", "time", "text", "url", "week"].includes(
        this.fprop(field.name)?.type || "text"
      );
    },
    isTextInputField(field) {
      return !field.facet && field.op != "BETWEEN" && this.isTextInputType(field);
    },
    filterInputType(field) {
      return this.fprop(field.name)?.type || "text";
    },
    isSelectFilter(field) {
      return !field.facet && /select|radio|checkboxes/.test(this.fprop(field.name)?.type ?? "");
    },
    isBooleanFilter(field) {
      return !field.facet && /checkbox/.test(this.fprop(field.name)?.type ?? "");
    },
    toggleBooleanFilter(index) {
      this.params.filter[index].value = +!this.params.filter[index].value;
      this.goFirstPage();
    },
    get filterHasValue() {
      return this.params.filter.some((f) => f.value || f.value2);
    },
    clearFilterFocus() {
      this.clearFilter();
      document.getElementById("filter_" + this.params.filter[0].col)?.focus();
    },
    get toolbarFirst() {
      return (this.table.toolbar ?? []).filter((e) => e.first_position);
    },
    get toolbarMain() {
      return (this.table.toolbar ?? []).filter((e) => !e.first_position);
    },
    toolbarAdd() {
      if (this.table.actions?.add) this.table.actions.add();
      else this.addForm();
    },
    toolbarEdit() {
      if (this.table.actions?.edit) this.table.actions.edit(this.data);
      else this.editForm();
    },
    toolbarDel() {
      if (this.table.actions?.del) this.table.actions.del(this.data);
      else this.deleteDialog();
    },
    toolbarPrint($event) {
      if (this.table.actions?.print) this.table.actions.print(this.rows);
      else {
        this.markPrinting($event);
        window.print();
      }
    },
    toggleExportMenu() {
      this.meta.exportOpen = !this.meta.exportOpen;
    },
    toggleColsMenu() {
      this.meta.colsOpen = !this.meta.colsOpen;
    },
    exportCsv() {
      if (this.table.actions?.csv) this.table.actions.csv(this.rows);
      else this.saveCsv();
      this.meta.exportOpen = false;
    },
    exportCopySelected() {
      if (this.table.actions?.copySelected) this.table.actions.copySelected(this.getSelectedData());
      else this.copySelected();
      this.meta.exportOpen = false;
    },
    exportExcel() {
      if (this.table.actions?.excel) this.table.actions.excel(this.rows);
      else this.saveExcel();
      this.meta.exportOpen = false;
    },
    exportJson() {
      if (this.table.actions?.json) this.table.actions.json(this.rows);
      else this.saveJson();
      this.meta.exportOpen = false;
    },
    exportCsvSelected() {
      if (this.table.actions?.csvSelected) this.table.actions.csvSelected(this.getSelectedData());
      else this.saveCsvSelected();
      this.meta.exportOpen = false;
    },
    get filterBadgeOn() {
      return this.params.filter.some((f) => f.value || f.value2 || f.blank) || this.facetActiveCount();
    },
    get filterBadgeCount() {
      return this.params.filter.filter((f) => f.value || f.value2 || f.blank).length + this.facetActiveCount();
    },
    get selectionCheckboxOn() {
      return /single|multiple/.test(this.table.selection ?? "") && this.table.selectionCheckbox;
    },
    get tableFixedClass() {
      return Object.keys(this.colWidths).length ? "table-fixed" : "";
    },
    colGroupStyle(key) {
      const w = this.colWidths[key];
      return w ? `width: ${w}px` : void 0;
    },
    // headers follow their column's alignment: number-typed fields and
    // string field.class (ff-num) flush right — function classes need a row
    // and stay off the header
    headerCellClass(col) {
      return {
        "py-1.5": this.table.density == "compact",
        "py-3.5": this.table.density != "compact",
        "sticky z-30": this.pinSide(col),
        "cursor-pointer": this.table.sorting && this.table.sorting != "none" && this.table.sortable[col],
        "text-end": !this.fprop(col).class && this.fprop(col)?.type == "number",
        ...typeof this.fprop(col).class === "string" ? this.alpining(this.fprop(col).class) : {}
      };
    },
    colLabel(index, col) {
      return this.titles[index] ?? col;
    },
    resizeAriaValue($el, col) {
      const w = this.colWidths[col];
      return Math.round(w != null ? w : $el.closest("th")?.offsetWidth ?? 40);
    },
    applyHeaderAttrs($el, col) {
      if (col.attr) Object.keys(col.attr).forEach((e) => $el.setAttribute(e, col.attr[e]));
    },
    skeletonStyle(index) {
      return `width: ${index * 17 % 41 + 60}%`;
    },
    groupCellClass(col) {
      return {
        "sticky z-10 bg-white": this.pinSide(col),
        "font-semibold": col === this.table.groupBy,
        "text-end": this.fprop(col)?.type == "number"
      };
    },
    groupAriaExpanded(group) {
      return String(!group.collapsed);
    },
    nodeAriaExpanded(row) {
      return String(this.nodeExpanded(row));
    },
    rowAriaSelected(r) {
      return this.table.selection ? !!this.state.rowState[r.idx]?.selected : void 0;
    },
    dataCellClass(r, col, cidx) {
      return {
        "py-2": this.table.density == "compact",
        "py-4": this.table.density != "compact",
        "text-end": !this.fprop(col).class && this.fprop(col)?.type == "number",
        "sticky z-10 bg-white group-hover:bg-ff-subtle": this.pinSide(col),
        "flex items-center gap-1": this.table.parentKey && cidx === 0,
        ...this.alpining(
          this.functioning(this.table.cellClass)(r.idx, cidx, r.row, col),
          this.functioning(this.fprop(col).class)(col[r.row])
        )
      };
    },
    cellTooltip(r, col) {
      const v = r.row[col];
      return v && (typeof v === "string" || typeof v === "number") && v.toString().length > 20 ? v : null;
    },
    inlineEditStart(r, col) {
      this.startInlineEdit?.(r.idx, col, r.row);
    },
    inlineEditCommit($event, r, col) {
      this.commitInlineEdit?.($event.target, r.idx, col, r.row);
    },
    inlineEditCancel() {
      this.cancelInlineEdit?.();
    },
    isTextareaField(col) {
      return this.fprop(col)?.type === "textarea";
    },
    inlineInputType(col) {
      return ["number", "email", "date"].includes(this.fprop(col)?.type) ? this.fprop(col).type : "text";
    },
    editingOff(r, col) {
      return !(this.state.editingCell && this.state.editingCell.key === r.idx + ":" + col);
    },
    cellPlain(col) {
      return !this.fprop(col)?.raw;
    },
    cellRaw(col) {
      return !!this.fprop(col)?.raw;
    },
    get emptyColspan() {
      return this.cols.length + (this.selectionCheckboxOn ? 1 : 0);
    },
    footerPlain(row, fcol) {
      return !this.footerCell(row, fcol)?.raw;
    },
    footerRaw(row, fcol) {
      return !!this.footerCell(row, fcol)?.raw;
    },
    footerCellClass(row, fcol) {
      return {
        "py-2": this.table.density == "compact",
        "py-4": this.table.density != "compact",
        ...this.alpining(
          this.functioning(this.footerCell(row, fcol).class)(this.footerCell(row, fcol).value)
        )
      };
    },
    customHeaderCellClass(col, row) {
      return {
        "py-1.5": this.table.density == "compact",
        "py-3.5": this.table.density != "compact",
        ...this.alpining(this.functioning(col.class)(row[col]))
      };
    },
    get errorMessage() {
      return this.meta.error?.message || this.t("table.error_generic");
    },
    pageClick(p) {
      if (Number.isInteger(p) && this.currentPage != p) this.goToPage(p);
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
    /**
     * Get column definitions
     * @param {string} col - column name
     * @returns {Object} The field property for the given column
     */
    fprop(col) {
      this.fieldByName ??= new Map(this.fields.map((e) => [e.name, e]));
      return this.fieldByName.get(col) ?? this.fields.find((e) => e.name == col);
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
      return number.format(
        firstDisplayed(this.params.size, this.state.pos, this.state.total)
      );
    },
    get lastDisplayedRow() {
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
    // the configured initial sort, by field: a col may come written as its
    // query-prefixed wire name, and is mapped back to the field it names
    initialSort() {
      return this.table.sort.map((e) => ({
        ...e,
        col: Object.keys(this.queryColumns).find((name) => this.queryColumns[name] === e.col) ?? e.col
      }));
    },
    // the wire wants query-prefixed names, exactly as a header click writes them
    _wireSort() {
      this.params.sort = this.sort.map((e) => ({
        ...e,
        col: this.queryColumns[e.col] ?? e.col
      }));
    },
    // the wire wants what the person typed, trimmed (protocol 2.1): a blank
    // value is an inactive entry there, exactly as it is in local mode
    _wireParams() {
      const trim = (v) => typeof v === "string" ? v.trim() : v;
      return {
        ...this.params,
        search: trim(this.params.search),
        filter: (this.params.filter ?? []).map((e) => ({ ...e, value: trim(e.value), value2: trim(e.value2) }))
      };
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
      const pos = Number(query.get("pos"));
      if (Number.isInteger(pos) && pos >= 0) this.params.pos = pos;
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
        this._wireSort();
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
        history.state,
        // a router's own state must survive the grid's bookmark
        "",
        `${location.pathname}${search ? "?" + search : ""}${location.hash}`
      );
    },
    // Column layout: visibility + widths derive from fields (buildCols); with
    // table.stateKey set they persist under fftable.layout.<key>.
    buildCols() {
      const visible = this.fields.filter((e) => e.visible && !e.hidden).sort((a, b) => this.pinBand(a) - this.pinBand(b) || a.order - b.order);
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
      return this.fields.filter((e) => !e.hidden).sort(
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
      this.meta.colsOpen = false;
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
        const savedHidden = new Set(saved.hidden ?? []);
        for (const field of this.fields) {
          if (field.hidden) continue;
          field.visible = !savedHidden.has(field.name);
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
            target.blank = target.facet === true && entry.blank === true;
            if (target.facet && (target.value !== "" || target.blank)) target.op = "IN";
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
          (e) => String(e.value ?? "").trim() !== "" || String(e.value2 ?? "").trim() !== "" || e.blank === true
        ).map(({ name, value, value2, blank }) => ({
          name,
          value: String(value ?? ""),
          value2: String(value2 ?? ""),
          ...blank ? { blank: true } : {}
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
      this.facets = {};
      this.params.search = "";
      for (const entry of this.params.filter) {
        entry.value = "";
        entry.value2 = "";
        entry.blank = false;
      }
      this.sort = this.initialSort();
      this.pruneSort();
      this._wireSort();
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
        if (this.selectionColumn) px += widths.__selection ?? 0;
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
        e.blank = false;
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
      this._paint(this._rawRows ?? []);
      this.saveLayout();
    },
    /**
     * The wire pipeline onto the screen. `rows` are the unfiltered rows as
     * fetched — remembered as `_rawRows`, the source a later quick-filter
     * keystroke repaints from. this.rows is always a fresh array: a write keeps
     * the two in step separately (see _setRow), so they must never alias.
     */
    _paint(rows) {
      this._rawRows = rows;
      this.rows = this._pipeline(rows);
      this.syncRowState();
      this.clearSelection();
    },
    // staged ops, facets, quick filter — in that order
    _pipeline(rows, appendAdds = true) {
      return [...quickMatch(this.applyFacets(this.mergePending(rows, appendAdds)), this.quick, this.cols)];
    },
    // ---- Set filter (facet checkboxes in the filter panel) ---------------
    // One feature, two honest modes: local grids filter the full dataset
    // through a params.filter IN entry (localMatch already implements IN);
    // wire grids narrow the loaded page client-side — the entry never goes out.
    // "(blank)" rides as a flag beside the list: null and "" cannot be a pipe-joined value.
    // the currently checked values for one facet column, regardless of mode
    facetState(name) {
      if (this.table.data) {
        const entry = this.params.filter.find((e) => e.name === name);
        return entry ? [...entry.blank ? [""] : [], ...String(entry.value || "").split("|").filter(Boolean)] : [];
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
        const entries = Object.entries(this.facets).filter(([k]) => k !== name).map(([k, v]) => ({ name: k, op: "IN", value: v.join("|"), blank: v.includes("") }));
        universe = quickMatch(localMatch(this._rawRows ?? [], { filter: entries }, this.fields), this.quick, this.cols);
      }
      const counts = /* @__PURE__ */ new Map();
      universe.forEach((r) => {
        const key = String(r[name] ?? "");
        if (key.includes("|")) return;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      });
      const field = this.fields.find((e) => e.name === name);
      const options = field?.options ? ffOptions(field.options) : null;
      return [...counts.entries()].map(([value, count]) => ({
        value,
        count,
        ...options ? { label: options.find((e) => e.value == value)?.label ?? value } : {}
      })).sort((a, b) => (a.label ?? a.value).localeCompare(b.label ?? b.value));
    },
    facetActiveCount() {
      return Object.values(this.facets ?? {}).filter((v) => v.length > 0).length;
    },
    // replace a facet's checked values — an empty list clears it — and re-apply
    setFacet(name, values) {
      if (this.table.data) {
        const entry = this.params.filter.find((e) => e.name === name);
        if (!entry) return;
        entry.op = "IN";
        entry.value = values.filter((v) => v !== "").join("|");
        entry.blank = values.includes("");
      } else if (values.length) {
        this.facets[name] = values;
      } else {
        delete this.facets[name];
      }
      this.saveLayout();
      if (this.table.data) this.goFirstPage();
      else this.applyQuickFilter();
    },
    toggleFacet(name, value) {
      const current = this.facetState(name);
      const next = current.includes(String(value)) ? current.filter((v) => v !== String(value)) : [...current, String(value)];
      this.setFacet(name, next);
    },
    // a group's identity: the \u0000 sentinel keeps null/undefined from merging
    // with a literal "null" string
    groupKey(row, col) {
      return row[col] == null ? "\0" : String(row[col]);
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
        const key = this.groupKey(row, col);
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
        const nums = members.map((row) => {
          const v = row[col];
          return typeof v === "number" || typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
        });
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
      const seq = this.state.reqSeq;
      try {
        const col = this.queryColumns[this.table.parentKey] ?? this.table.parentKey;
        const wire = this._wireParams();
        const payload = {
          ...wire,
          pos: 0,
          // one shot: a node's children are not paged inside the tree, so ask
          // for the protocol's documented adapter clamp instead of pageSize
          // (30 default would silently truncate large sub-trees)
          size: 500,
          filter: [...wire.filter || [], { col, op: "=", value: id }]
        };
        const response = await fetchData(this.table.url, payload);
        const rows = decodeRows(response?.subset || [], this.fields);
        if (Number(response?.total) > rows.length) {
          console.warn(`FFTable: node "${id}" has ${response.total} children; ${rows.length} arrived (adapters clamp a page to 500 rows).`);
        }
        if (seq !== this.state.reqSeq) return;
        this._rawRows?.push(...rows);
        this.rows.push(...this._pipeline(rows, false));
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
        const seen = /* @__PURE__ */ new Set();
        for (let p = row[this.table.parentKey]; p != null && byId.has(String(p)); ) {
          if (seen.has(String(p))) return true;
          seen.add(String(p));
          if (!this.expandedNodes.has(String(p))) return true;
          p = byId.get(String(p))[this.table.parentKey];
        }
        return false;
      }
      const col = this.table.groupBy;
      if (!col) return false;
      return this.collapsedGroups.has(this.groupKey(row, col));
    },
    stepCursor(dir) {
      let index = this.state.cursorIndex + dir;
      while (index >= 0 && index < this.rows.length && this.isRowHidden(index)) index += dir;
      this.moveCursor(index);
    },
    // the whole header sorts, as in every grid; the resize grip keeps its own
    // gesture, and a column that cannot sort stays inert
    headerClick(event, col) {
      if (!this.table.sorting || this.table.sorting === "none" || !this.table.sortable[col]) return;
      if (event?.target?.closest?.('[role="slider"]')) return;
      this.doSort(event, col);
    },
    doSort(event, col) {
      this.toggleSortColumn(col, event?.shiftKey);
      this._wireSort();
      this.params.pos = 0;
      this.fetch();
    },
    /** Select every live row between two indices, inclusive. */
    _selectRange(from, to) {
      const start = Math.min(from, to);
      const end = Math.max(from, to);
      for (let i = start; i <= end; i++) {
        if (this.state.rowState[i]) {
          this.state.rowState[i].selected = true;
        }
      }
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
          this._selectRange(this.state.lastSelectedIndex, index);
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
          this._selectRange(this.state.lastSelectedIndex, index);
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
      const currentPage = Math.floor((this._rawRows ?? this.rows).length / this.params.size);
      if (currentPage >= this.state.count) return;
      this.meta.progressiveLoading = true;
      this.params.pos = currentPage;
      try {
        await this.fetch(true);
      } finally {
        this.meta.progressiveLoading = false;
      }
    },
    // Memory management
    addObserver(observer) {
      this.state.observers.add(observer);
    },
    addEventListener(element, event, handler) {
      const wrappedHandler = handler.bind(this);
      element.addEventListener(event, wrappedHandler);
      const listeners = this.state.eventListeners.get(element) || /* @__PURE__ */ new Map();
      const handlers = listeners.get(event) || /* @__PURE__ */ new Set();
      handlers.add(wrappedHandler);
      listeners.set(event, handlers);
      this.state.eventListeners.set(element, listeners);
    },
    cleanup() {
      if (this.state.cleaned) return;
      this.state.cleaned = true;
      gridsOnPage = Math.max(0, gridsOnPage - 1);
      window.removeEventListener("pagehide", this._onPageHide);
      this.state.reqSeq++;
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
        if (f.type != "date" && f.type != "datetime-local") return;
        const value = this.data[f.name];
        const d = (0, import_dayjs.default)(value);
        if (value == null || value === "" || !d.isValid()) return;
        this.data[f.name] = d.format(f.type == "date" ? "YYYY-MM-DD" : "YYYY-MM-DDTHH:mm");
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
      const delDisplay = escapeHtml(
        isFunction(this.form.deleteDisplay) ? this.form.deleteDisplay(this.data) : Object.values(pk).join(", ")
      );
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
      const idx = this.selection[0];
      if (this.form.oper !== "add" && idx == null) {
        popupError("The row this form acts on is no longer on screen \u2014 nothing was sent");
        return;
      }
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
        let row = response;
        if (row) decodeRows([row], this.fields);
        document.querySelectorAll("#" + this.form.id + ' [type="file"]').forEach((el) => el.value = "");
        switch (this.form.oper) {
          case "add":
            this.rows.unshift(row);
            this._rawRows?.unshift(row);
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
            this._setRow(idx, row);
            this.data = { ...row };
            if (isFunction(this.form.onSubmitted)) {
              const returned = await this.form.onSubmitted(row, this.form.oper);
              if (returned) this.data = returned;
            }
            break;
          case "del": {
            const raw = this._rawRows?.indexOf(this.rows[idx]) ?? -1;
            this.removeRowAt(idx);
            if (raw >= 0) this._rawRows.splice(raw, 1);
            const remainingSelections = this.selection;
            this.data = remainingSelections.length ? { ...this.rows[remainingSelections[0]] } : {};
            break;
          }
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
          decodeRows([row], this.fields);
          this._setRow(idx, row);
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
    /**
     * A saved row replaces the one at `idx` on screen and in the unfiltered
     * rows (`_rawRows`): the two diverge once a filter is active, and the
     * quick filter repaints from the latter.
     */
    _setRow(idx, row) {
      const raw = this._rawRows?.indexOf(this.rows[idx]) ?? -1;
      this.rows[idx] = row;
      if (raw >= 0) this._rawRows[raw] = row;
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
     * @param {boolean} [appendAdds=true] - false when the rows join the loaded
     *   ones (a later page, tree children): a staged add is already on screen
     */
    mergePending(rows, appendAdds = true) {
      const ops = this.state.pendingOps ?? [];
      if (!ops.length) return rows;
      let out = rows.filter(
        (r) => !ops.some((o) => o.oper === "del" && this.pkMatches(r, o.pk))
      );
      for (const op of ops) {
        if (op.oper === "edit") {
          const row = out.find((r) => this.pkMatches(r, op.pk));
          if (row) Object.assign(row, op.data);
        } else if (op.oper === "add" && appendAdds) {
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
        const seq = ++this.state.stagedSeq;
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
      secVal.downloadkey && // the dialog renders its message as HTML: a file name is data
      popupDialog("Delete file", `Delete file "${escapeHtml(secVal.name)}"?`, async () => {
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
    // Export: CSV, JSON, XLS-as-HTML, ported from the PHP fork. The toolbar
    // dropdown (table.exportable) and the table.actions overrides call these.
    /**
     * Print isolation: mark THIS grid's wrapper so the shipped print
     * stylesheet can hide the page around it while the dialog is open
     * (visibility trick, sheet-pinned wrapper). table.actions.print replaces
     * the whole flow and never calls this; afterprint cleans up so a second
     * grid on the page can print on its own.
     */
    markPrinting(event) {
      const scope = event?.target?.closest?.(".printable") ?? document.querySelector(".printable");
      if (!scope) return;
      document.querySelectorAll(".ff-printing").forEach((el) => el.classList.remove("ff-printing"));
      scope.classList.add("ff-printing");
      const clear = () => {
        scope.classList.remove("ff-printing");
        window.removeEventListener("afterprint", clear);
      };
      window.addEventListener("afterprint", clear);
    },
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
        this.params.pos = 0;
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
        value: values.join("|"),
        blank: values.includes("")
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

// src/js/esm.js
var Alpine = bundledAlpine;
function setAlpine2(alpine2) {
  Alpine = alpine2;
  setAlpine(alpine2);
  registerFFDirectives(alpine2);
}
setAlpine(Alpine);
registerFFDirectives(Alpine);
var injectedNotStartedWarned = false;
var mountSeq = 0;
var started = false;
function alpineIsRunning() {
  const root = document.querySelector("[x-data]");
  return root ? "_x_dataStack" in root : false;
}
function mount(el, settings, { extend = (component) => component } = {}) {
  if (el.__fftableGrid) unmount(el);
  const grid = extend(FFTable(settings));
  el.__fftableGrid = grid;
  const name = `fftable_${++mountSeq}`;
  Alpine.data(name, () => grid);
  Alpine.mutateDom(() => {
    el.setAttribute("data-fftable", "");
    el.setAttribute("x-data", name);
    injectTemplate(el, table_default);
  });
  if (!started && !alpineIsRunning()) {
    if (Alpine !== bundledAlpine) {
      queueMicrotask(() => {
        if (el.__fftableGrid !== grid || "_x_dataStack" in el) return;
        if ("_x_marker" in el) {
          delete el._x_marker;
          Alpine.initTree(el);
          return;
        }
        if (!injectedNotStartedWarned) {
          injectedNotStartedWarned = true;
          console.warn("fftable: the Alpine instance passed to setAlpine() has not started \u2014 start it yourself before mount() (a script-tag or framework Alpine starts itself)");
        }
      });
    } else {
      Alpine.start();
      started = true;
    }
  } else {
    queueMicrotask(() => {
      if (el.__fftableGrid !== grid) return;
      if (el._x_dataStack?.length) return;
      if ("_x_marker" in el) delete el._x_marker;
      Alpine.initTree(el);
    });
  }
  return new Proxy(grid, {
    get: (t, k) => Reflect.get(live() ?? t, k),
    set: (t, k, v) => Reflect.set(live() ?? t, k, v),
    has: (t, k) => k in (live() ?? t)
  });
  function live() {
    return el.__fftableGrid === grid ? el._x_dataStack?.[0] : void 0;
  }
}
function unmount(el) {
  el.__fftableGrid?.cleanup?.();
  delete el.__fftableGrid;
  Alpine.mutateDom(() => {
    Alpine.destroyTree(el);
    el.removeAttribute("x-data");
    el.innerHTML = "";
  });
}
export {
  Alpine,
  FFTable,
  ffOptions,
  messages,
  mount,
  popupDialog,
  popupError,
  popupInfo,
  popupWarning,
  setAlpine2 as setAlpine,
  showPopup,
  unmount
};
