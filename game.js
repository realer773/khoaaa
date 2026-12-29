(() => {
  "use strict";

  /* =====================================================================
   * 1. CONSTANTS & PALETTE
   * ===================================================================== */
  const CONFIG = {
    VIEW_W: 640,
    VIEW_H: 384,
    TILE: 32,
    SPRITE_SIZE: 16,
    PIXEL_SCALE: 2,
    FIXED_DT: 1 / 60,
    MAX_FRAME_DT: 0.05,
    PLAYER_SPEED: 146,
    PLAYER_ACCEL: 1180,
    PLAYER_FRICTION: 1040,
    MAX_HP: 5,
    START_HP: 4,
    INVULN_TIME: 1.15,
    PULSE_RADIUS: 96,
    PULSE_COOLDOWN: 0.72,
    PULSE_DURATION: 0.44,
    SHIELD_DURATION: 2.4,
    SHIELD_COOLDOWN: 5.5,
    STORAGE_KEY: "skyward_ember_parkour_v1"
  };

  const PALETTES = {
    bastion: {
      themeAttr: "bastion",
      skyTop: "#4b89c9",
      skyMid: "#89bfe6",
      skyBottom: "#f5dec0",
      mountainFar: "#587fa6",
      mountainNear: "#416385",
      floorA: "#cfd8dc",
      floorB: "#c0ccd2",
      floorSpeck: "#9cb0ba",
      floorLight: "#e7eef2",
      elevA: "#dce3e8",
      elevB: "#c9d4dc",
      elevTrim: "#8fa7b8",
      wallTop: "#5f748d",
      wallTopHi: "#8da5bf",
      wallMerlon: "#c26c52",
      wallFace: "#405066",
      wallFaceDark: "#2c3747",
      wallMoss: "#6aa866",
      roofMain: "#b85543",
      roofLight: "#da7964",
      roofDark: "#7e3328",
      treeDark: "#2f6144",
      treeMid: "#478a5b",
      treeLight: "#76bd75",
      bridgeMain: "#9e6b43",
      bridgeLight: "#c48d5e",
      bridgeRope: "#e6c78c",
      spikeBase: "#374252",
      spikeTip: "#e1e8f0",
      pulseColors: ["#fff3b0", "#6ce5ff", "#ffd166"],
      cloudFar: "rgba(235, 244, 255, 0.48)",
      cloudMid: "rgba(255, 252, 244, 0.78)",
      cloudNear: "rgba(255, 255, 255, 0.92)",
      cloudShadow: "rgba(22, 42, 68, 0.16)",
      emberHue: "#ffe29a",
      windColor: "rgba(235, 250, 255, 0.72)",
      gateCoreA: "#6ce5ff",
      gateCoreB: "#ffe082"
    },
    caldera: {
      themeAttr: "caldera",
      skyTop: "#241118",
      skyMid: "#4d1d1f",
      skyBottom: "#9e3f24",
      mountainFar: "#38181c",
      mountainNear: "#261014",
      floorA: "#4b4147",
      floorB: "#42383e",
      floorSpeck: "#2f262c",
      floorLight: "#655860",
      elevA: "#5b4d52",
      elevB: "#4d4045",
      elevTrim: "#d96b34",
      wallTop: "#3d2f36",
      wallTopHi: "#644b52",
      wallMerlon: "#c24b2d",
      wallFace: "#291e24",
      wallFaceDark: "#191116",
      wallMoss: "#f07c2e",
      roofMain: "#6e2923",
      roofLight: "#a64232",
      roofDark: "#451715",
      treeDark: "#422320",
      treeMid: "#693126",
      treeLight: "#c4532b",
      bridgeMain: "#61493f",
      bridgeLight: "#876757",
      bridgeRope: "#f2a65a",
      spikeBase: "#2b2226",
      spikeTip: "#ff9b54",
      pulseColors: ["#ffdb8a", "#ff7b4a", "#6ce5ff"],
      cloudFar: "rgba(120, 62, 58, 0.44)",
      cloudMid: "rgba(86, 46, 48, 0.62)",
      cloudNear: "rgba(168, 72, 48, 0.34)",
      cloudShadow: "rgba(18, 6, 10, 0.24)",
      emberHue: "#ff9a42",
      windColor: "rgba(255, 190, 128, 0.6)",
      gateCoreA: "#ff9e44",
      gateCoreB: "#ffe68c"
    },
    astral: {
      themeAttr: "astral",
      skyTop: "#0f0d26",
      skyMid: "#24194a",
      skyBottom: "#572d6e",
      mountainFar: "#1d1842",
      mountainNear: "#141130",
      floorA: "#454266",
      floorB: "#3a3759",
      floorSpeck: "#292642",
      floorLight: "#656291",
      elevA: "#585385",
      elevB: "#494473",
      elevTrim: "#68f0e8",
      wallTop: "#332c5c",
      wallTopHi: "#6d60ab",
      wallMerlon: "#d4a64a",
      wallFace: "#221d40",
      wallFaceDark: "#141029",
      wallMoss: "#63e6df",
      roofMain: "#4d3580",
      roofLight: "#7c5bc2",
      roofDark: "#2d1d4f",
      treeDark: "#224663",
      treeMid: "#346e8f",
      treeLight: "#6cf0df",
      bridgeMain: "#5e619e",
      bridgeLight: "#8df0e8",
      bridgeRope: "#ffe28a",
      spikeBase: "#241c38",
      spikeTip: "#ff9ce3",
      pulseColors: ["#fff2a6", "#5ef2e8", "#c299ff"],
      cloudFar: "rgba(126, 112, 204, 0.35)",
      cloudMid: "rgba(220, 186, 255, 0.42)",
      cloudNear: "rgba(116, 240, 232, 0.28)",
      cloudShadow: "rgba(12, 8, 28, 0.25)",
      emberHue: "#6ef7ea",
      windColor: "rgba(176, 245, 255, 0.72)",
      gateCoreA: "#5ef2e8",
      gateCoreB: "#ffe27d"
    }
  };

  /* =====================================================================
   * 2. STORAGE MANAGER (localStorage)
   * ===================================================================== */
  const StorageManager = (() => {
    const defaultData = () => ({
      highScore: 0,
      bestPerMap: [0, 0, 0],
      bestTimes: [null, null, null],
      bestTotalTime: null,
      totalItemsPicked: 0,
      unlockedMaps: 1
    });

    let cache = load();

    function load() {
      try {
        const raw = window.localStorage.getItem(CONFIG.STORAGE_KEY);
        if (!raw) return defaultData();
        const parsed = JSON.parse(raw);
        const base = defaultData();
        return {
          highScore: Number.isFinite(parsed.highScore) ? Math.max(0, parsed.highScore) : 0,
          bestPerMap: [0, 1, 2].map((i) =>
            Number.isFinite(parsed.bestPerMap?.[i]) ? Math.max(0, parsed.bestPerMap[i]) : 0
          ),
          bestTimes: [0, 1, 2].map((i) =>
            Number.isFinite(parsed.bestTimes?.[i]) && parsed.bestTimes[i] > 0 ? parsed.bestTimes[i] : null
          ),
          bestTotalTime:
            Number.isFinite(parsed.bestTotalTime) && parsed.bestTotalTime > 0 ? parsed.bestTotalTime : null,
          totalItemsPicked: Number.isFinite(parsed.totalItemsPicked) ? Math.max(0, parsed.totalItemsPicked) : 0,
          unlockedMaps: Number.isFinite(parsed.unlockedMaps)
            ? Math.min(3, Math.max(1, Math.floor(parsed.unlockedMaps)))
            : 1
        };
      } catch (_err) {
        return defaultData();
      }
    }

    function save() {
      try {
        window.localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(cache));
      } catch (_err) {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }
    }

    return {
      get() {
        return cache;
      },
      addPickedItem() {
        cache.totalItemsPicked += 1;
        save();
      },
      recordHighScore(totalScore) {
        if (totalScore > cache.highScore) {
          cache.highScore = totalScore;
          save();
          return true;
        }
        return false;
      },
      recordMapClear(mapIndex, mapScore, clearTime, totalScore) {
        let isNewRecord = false;
        if (mapScore > cache.bestPerMap[mapIndex]) {
          cache.bestPerMap[mapIndex] = mapScore;
          isNewRecord = true;
        }
        if (cache.bestTimes[mapIndex] === null || clearTime < cache.bestTimes[mapIndex]) {
          cache.bestTimes[mapIndex] = clearTime;
        }
        if (totalScore > cache.highScore) {
          cache.highScore = totalScore;
          isNewRecord = true;
        }
        if (mapIndex + 2 > cache.unlockedMaps) {
          cache.unlockedMaps = Math.min(3, mapIndex + 2);
        }
        save();
        return isNewRecord;
      },
      recordVictory(totalTime, totalScore) {
        if (cache.bestTotalTime === null || totalTime < cache.bestTotalTime) {
          cache.bestTotalTime = totalTime;
        }
        if (totalScore > cache.highScore) {
          cache.highScore = totalScore;
        }
        cache.unlockedMaps = 3;
        save();
      },
      getBestOverallTime() {
        if (cache.bestTotalTime !== null) return cache.bestTotalTime;
        const valid = cache.bestTimes.filter((v) => v !== null);
        return valid.length ? Math.min(...valid) : null;
      }
    };
  })();

  /* =====================================================================
   * 3. INPUT CONTROLLER (Arrow primary, WASD alias, Space pulse, Touch)
   * ===================================================================== */
  class InputController {
    constructor(handlers) {
      this.held = new Set();
      this.handlers = handlers;
      this.pulseQueued = false;
      this.shieldQueued = false;
      this.dirPointers = new Map(); // pointerId -> Arrow key
      this.actionPointers = new Map(); // pointerId -> "Space" | "Shield"
      this.boundDown = (e) => this.onKeyDown(e);
      this.boundUp = (e) => this.onKeyUp(e);
      this.boundBlur = () => this.clear();
      this.attach();
    }

    syncDirButtons() {
      document.querySelectorAll("[data-dir]").forEach((btn) => {
        const key = btn.getAttribute("data-dir");
        let active = false;
        for (const val of this.dirPointers.values()) {
          if (val === key) {
            active = true;
            break;
          }
        }
        btn.classList.toggle("active", active);
      });
    }

    rebuildDirHeld() {
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].forEach((k) => {
        this.held.delete(k);
      });
      for (const val of this.dirPointers.values()) {
        this.held.add(val);
      }
      this.syncDirButtons();
    }

    attach() {
      window.addEventListener("keydown", this.boundDown, { passive: false });
      window.addEventListener("keyup", this.boundUp);
      window.addEventListener("blur", this.boundBlur);

      const dpadContainer = document.querySelector(".dpad");
      const preventCtx = (e) => e.preventDefault();

      if (dpadContainer) {
        dpadContainer.addEventListener("contextmenu", preventCtx);

        const resolveDir = (clientX, clientY) => {
          const el = document.elementFromPoint(clientX, clientY);
          const btn = el ? el.closest("[data-dir]") : null;
          return btn ? btn.getAttribute("data-dir") : null;
        };

        dpadContainer.addEventListener("pointerdown", (e) => {
          const key = resolveDir(e.clientX, e.clientY);
          if (!key) return;
          e.preventDefault();
          try {
            dpadContainer.setPointerCapture(e.pointerId);
          } catch (_err) {
            // Bỏ qua nếu trình duyệt không hỗ trợ capture
          }
          this.dirPointers.set(e.pointerId, key);
          this.rebuildDirHeld();
        });

        dpadContainer.addEventListener("pointermove", (e) => {
          if (!this.dirPointers.has(e.pointerId)) return;
          e.preventDefault();
          const key = resolveDir(e.clientX, e.clientY);
          if (key) {
            if (this.dirPointers.get(e.pointerId) !== key) {
              this.dirPointers.set(e.pointerId, key);
              this.rebuildDirHeld();
            }
          } else {
            this.dirPointers.delete(e.pointerId);
            this.rebuildDirHeld();
          }
        });

        const releaseDir = (e) => {
          if (!this.dirPointers.has(e.pointerId)) return;
          e.preventDefault();
          this.dirPointers.delete(e.pointerId);
          this.rebuildDirHeld();
        };

        dpadContainer.addEventListener("pointerup", releaseDir);
        dpadContainer.addEventListener("pointercancel", releaseDir);
      }

      document.querySelectorAll("[data-action]").forEach((btn) => {
        const action = btn.getAttribute("data-action");
        btn.addEventListener("contextmenu", preventCtx);

        const press = (e) => {
          e.preventDefault();
          try {
            btn.setPointerCapture(e.pointerId);
          } catch (_err) {
            // Bỏ qua nếu không hỗ trợ capture
          }
          this.actionPointers.set(e.pointerId, action);
          btn.classList.add("active");
          if (action === "Space") {
            this.pulseQueued = true;
            this.held.add("Space");
          } else if (action === "Shield") {
            this.shieldQueued = true;
            this.held.add("Shield");
          }
        };

        const release = (e) => {
          if (!this.actionPointers.has(e.pointerId)) return;
          e.preventDefault();
          this.actionPointers.delete(e.pointerId);
          btn.classList.remove("active");
          this.held.delete(action);
        };

        btn.addEventListener("pointerdown", press);
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointercancel", release);
      });

      const canvasEl = document.getElementById("gameCanvas");
      if (canvasEl) canvasEl.addEventListener("contextmenu", preventCtx);
    }

    normalizeKey(e) {
      const code = e.code;
      if (code === "ArrowUp" || code === "KeyW") return "ArrowUp";
      if (code === "ArrowDown" || code === "KeyS") return "ArrowDown";
      if (code === "ArrowLeft" || code === "KeyA") return "ArrowLeft";
      if (code === "ArrowRight" || code === "KeyD") return "ArrowRight";
      if (code === "Space") return "Space";
      if (code === "ShiftLeft" || code === "ShiftRight" || code === "KeyX") return "Shield";
      return null;
    }

    onKeyDown(e) {
      const key = this.normalizeKey(e);
      if (key) {
        e.preventDefault();
        if (key === "Space" && !e.repeat) {
          this.pulseQueued = true;
        } else if (key === "Shield" && !e.repeat) {
          this.shieldQueued = true;
        }
        this.held.add(key);
        return;
      }

      if ((e.code === "KeyP" || e.code === "Escape") && !e.repeat) {
        e.preventDefault();
        this.handlers.onTogglePause();
      } else if (e.code === "KeyR" && !e.repeat) {
        e.preventDefault();
        this.handlers.onQuickRestart();
      } else if (e.code === "Enter" && !e.repeat) {
        this.handlers.onConfirm();
      }
    }

    onKeyUp(e) {
      const key = this.normalizeKey(e);
      if (key) {
        this.held.delete(key);
      }
    }

    getMoveVector() {
      let x = 0;
      let y = 0;
      if (this.held.has("ArrowLeft")) x -= 1;
      if (this.held.has("ArrowRight")) x += 1;
      if (this.held.has("ArrowUp")) y -= 1;
      if (this.held.has("ArrowDown")) y += 1;
      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.SQRT2;
        x *= inv;
        y *= inv;
      }
      return { x, y };
    }

    consumePulse() {
      if (this.pulseQueued) {
        this.pulseQueued = false;
        return true;
      }
      return false;
    }

    consumeShield() {
      if (this.shieldQueued) {
        this.shieldQueued = false;
        return true;
      }
      return false;
    }

    clear() {
      this.held.clear();
      this.dirPointers.clear();
      this.actionPointers.clear();
      this.pulseQueued = false;
      this.shieldQueued = false;
      document.querySelectorAll("[data-dir].active, [data-action].active").forEach((el) => el.classList.remove("active"));
    }
  }

  /* =====================================================================
   * 4. PIXEL SPRITE BANK (Procedural offscreen canvas cache)
   * ===================================================================== */
  function createOffscreen(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    return { canvas: c, ctx: g };
  }

  function bakeMatrix(rows, colorMap) {
    const h = rows.length;
    const w = rows[0].length;
    const { canvas, ctx } = createOffscreen(w, h);
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const col = colorMap[ch];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return canvas;
  }

  const PixelSpriteBank = (() => {
    const cache = {
      player: {},
      items: {},
      tiles: {}
    };

    const playerPalette = {
      o: "#171221", // viền tối
      h: "#6b3e2e", // tóc nâu
      H: "#945a42", // sáng tóc
      s: "#ffd6b0", // da
      S: "#e8b38c", // bóng da
      e: "#1e1a29", // mắt
      c: "#e85d52", // khăn đỏ cam
      C: "#ff8c73", // sáng khăn
      t: "#2f9c95", // áo xanh ngọc
      T: "#58c9bd", // sáng áo
      d: "#1f6966", // bóng áo
      p: "#3b4259", // quần
      b: "#54372d", // giày
      g: "#ffd166"  // khóa vàng
    };

    function buildPlayerSprites() {
      const down0 = [
        "....oooooo......",
        "...oHhhhhho.....",
        "..oHhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohssssssho....",
        "..osesssseso....",
        "..ossSSSSsso....",
        "..oCCCCCCCCo....",
        ".occtTTTTtcco...",
        ".osdtTggTtdso...",
        "..odttttttdo....",
        "..o.pppppp.o....",
        "..o.pp..pp.o....",
        "....bb..bb......",
        "....oo..oo......",
        "................"
      ];
      const down1 = [
        "....oooooo......",
        "...oHhhhhho.....",
        "..oHhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohssssssho....",
        "..osesssseso....",
        "..ossSSSSsso....",
        "..oCCCCCCCCo....",
        "..octTTTTtco....",
        ".osdtTggTtdso...",
        "..odttttttdo....",
        "..o.pppppp.o....",
        "...pp....pp.....",
        "...bb....bb.....",
        "...oo....oo.....",
        "................"
      ];
      const downCast = [
        "....oooooo......",
        "...oHhhhhho.....",
        "..oHhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohssssssho....",
        "..osesssseso....",
        "..ossSSSSsso....",
        ".oCCCCCCCCCCo...",
        "oscttTTTTttcsO..".replace("O", "o"),
        ".o.dtTggTtd.o...",
        "...dttttttd.....",
        "....pppppp......",
        "....pp..pp......",
        "....bb..bb......",
        "....oo..oo......",
        "................"
      ];
      const up0 = [
        "....oooooo......",
        "...oHhhhhho.....",
        "..oHhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohhhhhhhho....",
        "..oCCCCCCCCo....",
        "..occCCCCcco....",
        ".octtttttttco...",
        ".osdtgttgtdso...",
        "..odttttttdo....",
        "..o.pppppp.o....",
        "..o.pp..pp.o....",
        "....bb..bb......",
        "....oo..oo......",
        "................"
      ];
      const up1 = [
        "....oooooo......",
        "...oHhhhhho.....",
        "..oHhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohhhhhhhho....",
        "..oCCCCCCCCo....",
        "..occCCCCcco....",
        "..cttttttttc....",
        ".osdtgttgtdso...",
        "..odttttttdo....",
        "...pppppppp.....",
        "...pp....pp.....",
        "...bb....bb.....",
        "...oo....oo.....",
        "................"
      ];
      const side0 = [
        "....oooooo......",
        "...oHhhhhho.....",
        "..oHhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohhhhsssho....",
        "..ohhhssseso....",
        "..oCCCssSSso....",
        ".ocCCCctTto.....",
        ".oC..dtTgtto....",
        ".....dtTTtso....",
        ".....dttttdo....",
        ".....pppppp.....",
        ".....pp..pp.....",
        ".....bb..bb.....",
        ".....oo..oo.....",
        "................"
      ];
      const side1 = [
        "....oooooo......",
        "...oHhhhhho.....",
        "..oHhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohhhhsssho....",
        "..ohhhssseso....",
        "..oCCCssSSso....",
        ".ocCCCctTto.....",
        "..c..dtTgtto....",
        ".....dtTTtso....",
        ".....dttttdo....",
        "....pppppppp....",
        "...pp......pp...",
        "...bb......bb...",
        "...oo......oo...",
        "................"
      ];
      const sideCast = [
        "....oooooo......",
        "...oHhhhhho.....",
        "..oHhhhhhhho....",
        "..ohhhhhhhho....",
        "..ohhhhsssho....",
        "..ohhhssseso....",
        ".oCCCCssSSso....",
        ".ocCCCctTttsoo..",
        ".....dtTgttso...",
        ".....dttttdo....",
        ".....pppppp.....",
        ".....pp..pp.....",
        ".....bb..bb.....",
        ".....oo..oo.....",
        "................",
        "................"
      ];

      function flipH(canvas) {
        const { canvas: out, ctx } = createOffscreen(canvas.width, canvas.height);
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(canvas, 0, 0);
        return out;
      }

      const r0 = bakeMatrix(side0, playerPalette);
      const r1 = bakeMatrix(side1, playerPalette);
      const rCast = bakeMatrix(sideCast, playerPalette);

      cache.player = {
        down: [bakeMatrix(down0, playerPalette), bakeMatrix(down1, playerPalette)],
        up: [bakeMatrix(up0, playerPalette), bakeMatrix(up1, playerPalette)],
        right: [r0, r1],
        left: [flipH(r0), flipH(r1)],
        castDown: bakeMatrix(downCast, playerPalette),
        castUp: bakeMatrix(up0, playerPalette),
        castRight: rCast,
        castLeft: flipH(rCast)
      };
    }

    function buildItemSprites() {
      // Ember Shard
      cache.items.ember = bakeMatrix(
        [
          "................",
          ".......o........",
          "......owo.......",
          ".....owyyo......",
          "....oyyffyo.....",
          "...oyffFFfyo....",
          "...ofFFwwFfo....",
          "...ofFFffFfo....",
          "....offRRfo.....",
          ".....oRRro......",
          "......oro.......",
          ".......o........",
          "................",
          "................",
          "................",
          "................"
        ],
        { o: "#2c1118", w: "#fff7d6", y: "#ffe066", f: "#ff922b", F: "#ff6b35", R: "#d9480f", r: "#8c2614" }
      );

      // Sky Coin (2 frames)
      cache.items.coin0 = bakeMatrix(
        [
          "................",
          ".....oooooo.....",
          "...ooyyyyyyoo...",
          "..oyywwwwyygyo..",
          "..oywwyyggyygo..",
          "..oywyggyyggyo..",
          "..oywyggyyggyo..",
          "..oywwyyggyygo..",
          "..oyyyyyggggyo..",
          "...ooygggggoo...",
          ".....oooooo.....",
          "................",
          "................",
          "................",
          "................",
          "................"
        ],
        { o: "#382210", w: "#fffbe0", y: "#ffd43b", g: "#d9822b" }
      );

      cache.items.coin1 = bakeMatrix(
        [
          "................",
          "......oooo......",
          ".....oyyyyo.....",
          "....oywyygyo....",
          "....oywyygyo....",
          "....oywyygyo....",
          "....oywyygyo....",
          "....oywyygyo....",
          "....oyggggyo....",
          ".....oggggo.....",
          "......oooo......",
          "................",
          "................",
          "................",
          "................",
          "................"
        ],
        { o: "#382210", w: "#fffbe0", y: "#ffd43b", g: "#d9822b" }
      );

      // Relic Seal (key collectible)
      cache.items.relic = bakeMatrix(
        [
          ".......oo.......",
          "......oggo......",
          "....oogwwgoo....",
          "...ogccwwccgo...",
          "..ogcCCCCCCcgo..",
          "..ogcCwwwwCcgo..",
          ".ogccCwoowCccgo.",
          ".ogccCwwwwCccgo.",
          "..ogcCCCCCCcgo..",
          "..ogcCCccCCcgo..",
          "...ogccccccgo...",
          "....oogGGgoo....",
          "......oGGo......",
          ".......oo.......",
          "................",
          "................"
        ],
        {
          o: "#13172b",
          g: "#ffe07a",
          G: "#c98b24",
          c: "#20b2c4",
          C: "#6ef7ea",
          w: "#ffffff"
        }
      );

      // Heart
      cache.items.heart = bakeMatrix(
        [
          "................",
          "................",
          "...ooo...ooo....",
          "..opppo.orrro...",
          ".opwppprorrrro..",
          ".opppprrrrrrro..",
          ".oprrrrrrrrddo..",
          "..orrrrrrrddo...",
          "...orrrrrddo....",
          "....orrrddo.....",
          ".....orrdo......",
          "......odo.......",
          ".......o........",
          "................",
          "................",
          "................"
        ],
        { o: "#2b0d17", w: "#fff0f3", p: "#ff8fa3", r: "#ff4d6d", d: "#b5173e" }
      );

      // Shield
      cache.items.shield = bakeMatrix(
        [
          "................",
          "....oooooooo....",
          "...oggwwwwggo...",
          "..ogccwwwwccgo..",
          "..ogcCCCCCCcgo..",
          "..ogcCccccCcgo..",
          "..ogcCccccCcgo..",
          "...ogccccccgo...",
          "...ogcBBBBcgo...",
          "....ogBBBBgo....",
          ".....ogBBgo.....",
          "......oggo......",
          ".......oo.......",
          "................",
          "................",
          "................"
        ],
        { o: "#101c2b", g: "#ffe07a", w: "#e6fcff", c: "#48c9e0", C: "#80f0ff", B: "#2b7fa3" }
      );

      // Boulder obstacle
      cache.items.boulder = bakeMatrix(
        [
          "................",
          ".....oooooo.....",
          "...ooLLLLLLoo...",
          "..oLLlllllllLo..",
          ".oLllLLLLlllddo.",
          ".oLlllllllllddo.",
          ".oLllDDDDlllddo.",
          ".olllDDDDlldddo.",
          ".odlllllllllddo.",
          "..odDDDDDDDDdo..",
          "...oodDDDDdoo...",
          ".....oooooo.....",
          "................",
          "................",
          "................",
          "................"
        ],
        { o: "#1c161e", L: "#9ea8b8", l: "#6e7787", d: "#4a505e", D: "#343742" }
      );
    }

    function buildThemeTiles(themeName) {
      const p = PALETTES[themeName];
      const tiles = {};

      // Floor A & B (16x16 flagstones with subtle mortar & specks)
      ["A", "B"].forEach((variant) => {
        const { canvas, ctx } = createOffscreen(16, 16);
        const base = variant === "A" ? p.floorA : p.floorB;
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = p.floorSpeck;
        ctx.fillRect(0, 7, 16, 1);
        ctx.fillRect(0, 15, 16, 1);
        ctx.fillRect(variant === "A" ? 7 : 3, 0, 1, 7);
        ctx.fillRect(variant === "A" ? 12 : 10, 8, 1, 7);
        ctx.fillStyle = p.floorLight;
        ctx.fillRect(1, 1, 5, 1);
        ctx.fillRect(9, 9, 4, 1);
        if (themeName === "caldera") {
          // Vết nứt dung nham mảnh
          ctx.fillStyle = "#ff7b29";
          if (variant === "A") {
            ctx.fillRect(4, 3, 2, 1);
            ctx.fillRect(5, 4, 1, 2);
          } else {
            ctx.fillRect(11, 11, 2, 1);
          }
        } else if (themeName === "astral") {
          ctx.fillStyle = "#69f0e8";
          if (variant === "B") ctx.fillRect(6, 4, 1, 1);
          if (variant === "A") ctx.fillRect(11, 12, 1, 1);
        } else {
          ctx.fillStyle = "#6aa866";
          if (variant === "B") ctx.fillRect(13, 13, 2, 1);
        }
        tiles["floor" + variant] = canvas;
      });

      // Elevated ridge floor
      {
        const { canvas, ctx } = createOffscreen(16, 16);
        ctx.fillStyle = p.elevA;
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = p.elevB;
        ctx.fillRect(0, 8, 16, 8);
        ctx.fillStyle = p.elevTrim;
        ctx.fillRect(0, 0, 16, 1);
        ctx.fillRect(0, 14, 16, 2);
        ctx.fillStyle = p.floorLight;
        ctx.fillRect(2, 2, 5, 1);
        ctx.fillRect(9, 6, 4, 1);
        tiles.elev = canvas;
      }

      // Solid Wall Top (tile with battlements/roof trim)
      {
        const { canvas, ctx } = createOffscreen(16, 16);
        ctx.fillStyle = p.wallTop;
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = p.wallTopHi;
        ctx.fillRect(1, 1, 14, 3);
        ctx.fillRect(1, 1, 6, 2);
        ctx.fillStyle = p.wallFaceDark;
        ctx.fillRect(0, 7, 16, 1);
        ctx.fillRect(8, 0, 1, 7);
        ctx.fillRect(3, 8, 1, 8);
        ctx.fillRect(12, 8, 1, 8);
        // Crenellation/merlon accent
        ctx.fillStyle = p.wallMerlon;
        ctx.fillRect(1, 1, 4, 2);
        ctx.fillRect(11, 1, 4, 2);
        ctx.fillStyle = p.wallMoss;
        ctx.fillRect(2, 13, 3, 2);
        tiles.wallTop = canvas;
      }

      // Solid Wall South Face (shown when walkable tile is below it -> 2.5D depth!)
      {
        const { canvas, ctx } = createOffscreen(16, 16);
        ctx.fillStyle = p.wallTop;
        ctx.fillRect(0, 0, 16, 6);
        ctx.fillStyle = p.wallTopHi;
        ctx.fillRect(0, 0, 16, 2);
        ctx.fillStyle = p.wallMerlon;
        ctx.fillRect(1, 2, 5, 2);
        ctx.fillRect(10, 2, 5, 2);
        // South brick facade
        ctx.fillStyle = p.wallFace;
        ctx.fillRect(0, 6, 16, 10);
        ctx.fillStyle = p.wallFaceDark;
        ctx.fillRect(0, 6, 16, 1);
        ctx.fillRect(0, 10, 16, 1);
        ctx.fillRect(0, 14, 16, 2);
        ctx.fillRect(7, 7, 1, 3);
        ctx.fillRect(3, 11, 1, 3);
        ctx.fillRect(11, 11, 1, 3);
        // Moss / ember vein accent
        ctx.fillStyle = p.wallMoss;
        ctx.fillRect(1, 6, 2, 3);
        ctx.fillRect(13, 10, 2, 3);
        tiles.wallFace = canvas;
      }

      // Decorative tree / bastion roof spire cluster ("T")
      {
        const { canvas, ctx } = createOffscreen(16, 16);
        ctx.drawImage(tiles.wallTop, 0, 0);
        if (themeName === "bastion") {
          // Layered pixel pine/bush cluster inspired by rich highland scenes
          ctx.fillStyle = "#182e24";
          ctx.fillRect(3, 2, 10, 11);
          ctx.fillStyle = p.treeDark;
          ctx.fillRect(2, 5, 12, 7);
          ctx.fillStyle = p.treeMid;
          ctx.fillRect(3, 3, 10, 7);
          ctx.fillRect(5, 1, 6, 3);
          ctx.fillStyle = p.treeLight;
          ctx.fillRect(4, 3, 5, 3);
          ctx.fillRect(6, 1, 3, 2);
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(5, 7, 1, 1);
          ctx.fillRect(10, 6, 1, 1);
          ctx.fillStyle = "#5c3d2e";
          ctx.fillRect(7, 12, 2, 3);
        } else if (themeName === "caldera") {
          // Đá nhọn bazan & ngọn lửa nhỏ trên mái
          ctx.fillStyle = p.roofDark;
          ctx.fillRect(2, 5, 12, 9);
          ctx.fillStyle = p.roofMain;
          ctx.fillRect(4, 2, 8, 8);
          ctx.fillStyle = "#ff7b29";
          ctx.fillRect(6, 1, 4, 4);
          ctx.fillStyle = "#ffe066";
          ctx.fillRect(7, 2, 2, 2);
        } else {
          // Tinh thể astral phát sáng
          ctx.fillStyle = "#1d143d";
          ctx.fillRect(3, 4, 10, 10);
          ctx.fillStyle = p.treeDark;
          ctx.fillRect(4, 6, 8, 7);
          ctx.fillStyle = p.treeMid;
          ctx.fillRect(6, 2, 4, 10);
          ctx.fillStyle = p.treeLight;
          ctx.fillRect(7, 1, 2, 8);
          ctx.fillRect(3, 6, 2, 5);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(7, 3, 1, 2);
        }
        tiles.tree = canvas;
      }

      // Bridge
      {
        const { canvas, ctx } = createOffscreen(16, 16);
        ctx.fillStyle = p.bridgeRope;
        ctx.fillRect(0, 0, 16, 2);
        ctx.fillRect(0, 14, 16, 2);
        ctx.fillStyle = "#2b1c14";
        ctx.fillRect(0, 2, 16, 12);
        for (let x = 0; x < 16; x += 4) {
          ctx.fillStyle = p.bridgeMain;
          ctx.fillRect(x, 2, 3, 12);
          ctx.fillStyle = p.bridgeLight;
          ctx.fillRect(x, 3, 3, 2);
          ctx.fillStyle = "rgba(0,0,0,0.22)";
          ctx.fillRect(x, 12, 3, 1);
        }
        tiles.bridge = canvas;
      }

      // Spikes
      {
        const { canvas, ctx } = createOffscreen(16, 16);
        ctx.drawImage(tiles.floorA, 0, 0);
        ctx.fillStyle = p.spikeBase;
        ctx.fillRect(1, 1, 14, 14);
        const pts = [
          [3, 4], [10, 4],
          [3, 11], [10, 11]
        ];
        pts.forEach(([x, y]) => {
          ctx.fillStyle = "#1a1f29";
          ctx.fillRect(x - 1, y - 1, 5, 4);
          ctx.fillStyle = p.spikeTip;
          ctx.fillRect(x, y - 2, 3, 2);
          ctx.fillRect(x + 1, y - 3, 1, 2);
        });
        tiles.spike = canvas;
      }

      // Lava Vent (idle cracked crater)
      {
        const { canvas, ctx } = createOffscreen(16, 16);
        ctx.drawImage(tiles.floorB, 0, 0);
        ctx.fillStyle = "#24161a";
        ctx.fillRect(2, 2, 12, 12);
        ctx.fillStyle = "#4f2d2c";
        ctx.fillRect(3, 3, 10, 10);
        ctx.fillStyle = "#1a0b0e";
        ctx.fillRect(5, 5, 6, 6);
        ctx.fillStyle = "#ff6b2b";
        ctx.fillRect(6, 7, 4, 2);
        ctx.fillRect(7, 6, 2, 4);
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(7, 7, 2, 2);
        tiles.vent = canvas;
      }

      // Animated Lava river (3 frames)
      tiles.lava = [0, 1, 2].map((f) => {
        const { canvas, ctx } = createOffscreen(16, 16);
        ctx.fillStyle = "#b82d16";
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = "#e85d1a";
        for (let y = 0; y < 16; y += 4) {
          const shift = (f * 3 + y) % 16;
          ctx.fillRect(shift, y, 7, 2);
          ctx.fillRect((shift - 16), y, 7, 2);
        }
        ctx.fillStyle = "#ffae36";
        ctx.fillRect((f * 4 + 2) % 13, 3, 3, 2);
        ctx.fillRect((f * 5 + 9) % 13, 10, 4, 2);
        ctx.fillStyle = "#fff1a8";
        ctx.fillRect((f * 4 + 3) % 14, 3, 1, 1);
        ctx.fillRect((f * 5 + 10) % 14, 10, 1, 1);
        return canvas;
      });

      cache.tiles[themeName] = tiles;
    }

    function init() {
      buildPlayerSprites();
      buildItemSprites();
      buildThemeTiles("bastion");
      buildThemeTiles("caldera");
      buildThemeTiles("astral");
    }

    return {
      init,
      getPlayer(dir, frame, casting) {
        if (casting) {
          const key = "cast" + dir.charAt(0).toUpperCase() + dir.slice(1);
          return cache.player[key] || cache.player.castDown;
        }
        return cache.player[dir][frame % 2];
      },
      getItem(type, animTime) {
        if (type === "coin") {
          return Math.floor(animTime * 5) % 2 === 0 ? cache.items.coin0 : cache.items.coin1;
        }
        return cache.items[type];
      },
      getTile(theme, key, animFrame = 0) {
        const set = cache.tiles[theme];
        if (key === "lava") return set.lava[animFrame % 3];
        return set[key];
      }
    };
  })();

  /* =====================================================================
   * 5. PARTICLE & POPUP SYSTEM
   * ===================================================================== */
  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.popups = [];
    }

    clear() {
      this.particles.length = 0;
      this.popups.length = 0;
    }

    spawnBurst(x, y, color, count = 10, speedMin = 24, speedMax = 88, life = 0.45, gravity = 0) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 260) break;
        const a = Math.random() * Math.PI * 2;
        const sp = speedMin + Math.random() * (speedMax - speedMin);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size: Math.random() < 0.45 ? 3 : 2,
          color,
          life,
          maxLife: life,
          gravity
        });
      }
    }

    spawnEmber(x, y, color, vx, vy, life = 0.8, gravity = 90) {
      if (this.particles.length > 260) return;
      this.particles.push({
        x,
        y,
        vx,
        vy,
        size: Math.random() < 0.5 ? 2 : 3,
        color,
        life,
        maxLife: life,
        gravity
      });
    }

    spawnPopup(x, y, text, color = "#ffe07d") {
      this.popups.push({
        x,
        y,
        text,
        color,
        life: 0.9,
        maxLife: 0.9
      });
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y -= 28 * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
    }

    render(ctx, camX, camY) {
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - camX), Math.round(pt.y - camY), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      ctx.font = "bold 10px ui-monospace, Consolas, monospace";
      ctx.textAlign = "center";
      for (let i = 0; i < this.popups.length; i++) {
        const pop = this.popups[i];
        const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
        const px = Math.round(pop.x - camX);
        const py = Math.round(pop.y - camY);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#14101d";
        ctx.fillText(pop.text, px + 1, py + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, px, py);
      }
      ctx.globalAlpha = 1;
    }
  }

  /* =====================================================================
   * 6. CLOUD LAYER SYSTEM (3-layer parallax + ground shadows)
   * ===================================================================== */
  class CloudLayerSystem {
    constructor() {
      this.clouds = [];
      this.shadows = [];
      this.reset(1280, 384, "bastion");
    }

    reset(worldW, worldH, theme) {
      this.clouds = [];
      this.shadows = [];
      this.worldW = worldW;
      this.worldH = worldH;
      this.theme = theme;

      // 3 depth layers: 0 = far/slow, 1 = mid, 2 = near/bright/fast
      const layerCounts = [6, 5, 4];
      layerCounts.forEach((count, layer) => {
        for (let i = 0; i < count; i++) {
          const w = layer === 0 ? 78 + (i % 3) * 26 : layer === 1 ? 64 + (i % 2) * 28 : 54 + (i % 3) * 22;
          const h = layer === 0 ? 22 : layer === 1 ? 18 : 14;
          const dir = theme === "caldera" ? (i % 2 === 0 ? 1 : -1) : i % 3 === 0 ? -1 : 1;
          const speed = (layer === 0 ? 10 : layer === 1 ? 20 : 34) * dir;
          this.clouds.push({
            layer,
            x: (i / count) * (worldW + 180) - 90,
            y: layer === 0 ? 18 + (i % 3) * 26 : layer === 1 ? 42 + (i % 4) * 58 : 70 + (i % 3) * 96,
            w,
            h,
            speed
          });
        }
      });

      // Soft ground cloud shadows drifting across the bastion/ruins
      for (let i = 0; i < 4; i++) {
        this.shadows.push({
          x: i * (worldW / 3.5),
          y: 60 + (i % 3) * 105,
          w: 112 + (i % 2) * 44,
          h: 36,
          speed: 22 + (i % 2) * 10
        });
      }
    }

    update(dt) {
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        c.x += c.speed * dt;
        if (c.speed > 0 && c.x > this.worldW + 140) c.x = -c.w - 60;
        if (c.speed < 0 && c.x < -c.w - 140) c.x = this.worldW + 60;
      }
      for (let i = 0; i < this.shadows.length; i++) {
        const s = this.shadows[i];
        s.x += s.speed * dt;
        if (s.x > this.worldW + 120) s.x = -s.w - 80;
      }
    }

    drawPixelCloud(ctx, x, y, w, h, color, highlight) {
      const rx = Math.round(x);
      const ry = Math.round(y);
      ctx.fillStyle = color;
      ctx.fillRect(rx + 8, ry + Math.round(h * 0.35), w - 16, Math.round(h * 0.65));
      ctx.fillRect(rx + 2, ry + Math.round(h * 0.55), w - 4, Math.round(h * 0.45));
      ctx.fillRect(rx + Math.round(w * 0.2), ry, Math.round(w * 0.36), Math.round(h * 0.6));
      ctx.fillRect(rx + Math.round(w * 0.48), ry + 4, Math.round(w * 0.28), Math.round(h * 0.5));
      if (highlight) {
        ctx.fillStyle = highlight;
        ctx.fillRect(rx + Math.round(w * 0.24), ry, Math.round(w * 0.26), 3);
        ctx.fillRect(rx + 12, ry + Math.round(h * 0.35), w - 26, 2);
      }
    }

    renderSkyBackdrop(ctx, camX, theme, time) {
      const p = PALETTES[theme];
      const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.VIEW_H);
      grad.addColorStop(0, p.skyTop);
      grad.addColorStop(0.55, p.skyMid);
      grad.addColorStop(1, p.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CONFIG.VIEW_W, CONFIG.VIEW_H);

      // Stars or aurora bands on astral/caldera
      if (theme === "astral") {
        for (let i = 0; i < 34; i++) {
          const sx = (i * 97 + Math.round(camX * -0.05)) % CONFIG.VIEW_W;
          const sy = (i * 53) % 190;
          const tw = 0.45 + 0.55 * Math.sin(time * 2.5 + i);
          ctx.globalAlpha = tw;
          ctx.fillStyle = i % 3 === 0 ? "#6ef7ea" : "#fff5cf";
          ctx.fillRect(sx < 0 ? sx + CONFIG.VIEW_W : sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
        }
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = "#5ef2e8";
        ctx.fillRect(0, 42 + Math.sin(time * 0.8) * 6, CONFIG.VIEW_W, 18);
        ctx.fillStyle = "#c299ff";
        ctx.fillRect(0, 68 + Math.cos(time * 0.65) * 6, CONFIG.VIEW_W, 14);
        ctx.globalAlpha = 1;
      } else if (theme === "bastion") {
        // Warm sun halo pixel circle
        ctx.fillStyle = "rgba(255, 240, 195, 0.25)";
        ctx.fillRect(486, 26, 56, 56);
        ctx.fillStyle = "rgba(255, 246, 214, 0.65)";
        ctx.fillRect(496, 36, 36, 36);
      }

      // Layer 0 (far)
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        if (c.layer !== 0) continue;
        this.drawPixelCloud(ctx, c.x - camX * 0.25, c.y, c.w, c.h, p.cloudFar, null);
      }

      // Distant parallax ridges
      ctx.fillStyle = p.mountainFar;
      for (let x = -40; x < CONFIG.VIEW_W + 80; x += 64) {
        const ox = x - ((camX * 0.18) % 64);
        ctx.fillRect(Math.round(ox), 152 + ((Math.round(x / 64) % 2) * 18), 72, 240);
      }
      ctx.fillStyle = p.mountainNear;
      for (let x = -60; x < CONFIG.VIEW_W + 80; x += 96) {
        const ox = x - ((camX * 0.3) % 96);
        ctx.fillRect(Math.round(ox), 196 + ((Math.round(x / 96) % 3) * 12), 102, 200);
      }
    }

    renderMidAndShadows(ctx, camX, camY, theme) {
      const p = PALETTES[theme];
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        if (c.layer !== 1) continue;
        this.drawPixelCloud(
          ctx,
          c.x - camX * 0.55,
          c.y - camY * 0.25,
          c.w,
          c.h,
          p.cloudMid,
          theme === "bastion" ? "rgba(255,255,255,0.65)" : null
        );
      }
      // Subtle shadows sweeping across ground
      ctx.fillStyle = p.cloudShadow;
      for (let i = 0; i < this.shadows.length; i++) {
        const s = this.shadows[i];
        ctx.fillRect(Math.round(s.x - camX), Math.round(s.y - camY), s.w, s.h);
      }
    }

    renderForeground(ctx, camX, camY, theme) {
      const p = PALETTES[theme];
      for (let i = 0; i < this.clouds.length; i++) {
        const c = this.clouds[i];
        if (c.layer !== 2) continue;
        ctx.globalAlpha = theme === "bastion" ? 0.32 : 0.24;
        this.drawPixelCloud(ctx, c.x - camX * 0.9, c.y - camY * 0.5, c.w, c.h, p.cloudNear, null);
      }
      ctx.globalAlpha = 1;
    }
  }

  /* =====================================================================
   * 7. LAVA ERUPTION SYSTEM (State Machine)
   *    IDLE -> TELEGRAPH -> ERUPTING -> COOLDOWN
   * ===================================================================== */
  class LavaEruptionSystem {
    constructor(particles) {
      this.vents = [];
      this.particles = particles;
    }

    load(ventConfigs) {
      this.vents = ventConfigs.map((v) => ({
        x: v.col * CONFIG.TILE + CONFIG.TILE / 2,
        y: v.row * CONFIG.TILE + CONFIG.TILE / 2,
        col: v.col,
        row: v.row,
        idleTime: v.idle ?? 2.2,
        telegraphTime: v.telegraph ?? 1.0,
        eruptTime: v.erupt ?? 1.15,
        cooldownTime: v.cooldown ?? 0.9,
        state: "IDLE",
        timer: v.phase ?? 0,
        shakeOffset: 0
      }));
    }

    update(dt, onEruptShake) {
      for (let i = 0; i < this.vents.length; i++) {
        const v = this.vents[i];
        v.timer += dt;

        if (v.state === "IDLE") {
          v.shakeOffset = 0;
          if (v.timer >= v.idleTime) {
            v.state = "TELEGRAPH";
            v.timer = 0;
          }
        } else if (v.state === "TELEGRAPH") {
          v.shakeOffset = Math.sin(v.timer * 48) * 1.5;
          if (Math.random() < dt * 12) {
            this.particles.spawnEmber(
              v.x + (Math.random() - 0.5) * 14,
              v.y - 2,
              Math.random() < 0.5 ? "#ffe066" : "#ff6b2b",
              (Math.random() - 0.5) * 26,
              -42 - Math.random() * 28,
              0.42,
              70
            );
          }
          if (v.timer >= v.telegraphTime) {
            v.state = "ERUPTING";
            v.timer = 0;
            if (onEruptShake) onEruptShake(v.x, v.y);
            this.particles.spawnBurst(v.x, v.y - 6, "#ffae36", 12, 32, 95, 0.5, 160);
          }
        } else if (v.state === "ERUPTING") {
          v.shakeOffset = Math.sin(v.timer * 60) * 2;
          if (Math.random() < dt * 26) {
            this.particles.spawnEmber(
              v.x + (Math.random() - 0.5) * 16,
              v.y - 18 - Math.random() * 24,
              Math.random() < 0.45 ? "#fff3b0" : "#ff5722",
              (Math.random() - 0.5) * 58,
              -85 - Math.random() * 65,
              0.68,
              210
            );
          }
          if (v.timer >= v.eruptTime) {
            v.state = "COOLDOWN";
            v.timer = 0;
          }
        } else if (v.state === "COOLDOWN") {
          v.shakeOffset = 0;
          if (Math.random() < dt * 9) {
            this.particles.spawnEmber(
              v.x + (Math.random() - 0.5) * 12,
              v.y - 4,
              "#c2b5b8",
              (Math.random() - 0.5) * 14,
              -24 - Math.random() * 14,
              0.55,
              -10
            );
          }
          if (v.timer >= v.cooldownTime) {
            v.state = "IDLE";
            v.timer = 0;
          }
        }
      }
    }

    hitsPlayer(px, py, radius = 10) {
      for (let i = 0; i < this.vents.length; i++) {
        const v = this.vents[i];
        if (v.state !== "ERUPTING") continue;
        // Hitbox covers vent crater & lower vertical plume column
        const dx = Math.abs(px - v.x);
        const dy = py - v.y;
        if (dx < 14 + radius * 0.4 && dy > -36 && dy < 14) {
          return v;
        }
      }
      return null;
    }

    render(ctx, camX, camY, time) {
      for (let i = 0; i < this.vents.length; i++) {
        const v = this.vents[i];
        const sx = Math.round(v.x - camX + v.shakeOffset);
        const sy = Math.round(v.y - camY);

        if (v.state === "TELEGRAPH") {
          const p = v.timer / v.telegraphTime;
          const pulse = 0.45 + 0.55 * Math.sin(time * 28);
          ctx.globalAlpha = 0.35 + pulse * 0.5;
          ctx.strokeStyle = p > 0.65 ? "#fff0a6" : "#ff6b35";
          ctx.lineWidth = 2;
          const r = 10 + Math.round(p * 10);
          ctx.strokeRect(sx - r, sy - r, r * 2, r * 2);
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#ff5522";
          ctx.fillRect(sx - 6, sy - 6, 12, 12);
          ctx.fillStyle = "#ffe680";
          ctx.fillRect(sx - 3, sy - 3, 6, 6);
        } else if (v.state === "ERUPTING") {
          const flicker = Math.sin(time * 52 + i) * 6;
          const colH = Math.round(48 + flicker);
          // Outer magma glow
          ctx.fillStyle = "rgba(255, 102, 34, 0.35)";
          ctx.fillRect(sx - 18, sy - colH - 6, 36, colH + 18);
          // Outer column
          ctx.fillStyle = "#d93b14";
          ctx.fillRect(sx - 11, sy - colH, 22, colH + 10);
          // Mid column
          ctx.fillStyle = "#ff8c24";
          ctx.fillRect(sx - 7, sy - colH - 4, 14, colH + 12);
          // Core white-gold plume
          ctx.fillStyle = "#fff1a8";
          ctx.fillRect(sx - 3, sy - colH - 2, 6, colH + 6);
          // Pixel crown splashes
          ctx.fillStyle = "#ffae36";
          ctx.fillRect(sx - 14, sy - colH - 8, 5, 5);
          ctx.fillRect(sx + 9, sy - colH - 10, 5, 5);
          ctx.fillRect(sx - 4, sy - colH - 14, 8, 6);
        } else if (v.state === "COOLDOWN") {
          ctx.globalAlpha = 0.45 * (1 - v.timer / v.cooldownTime);
          ctx.fillStyle = "#d9ccd0";
          ctx.fillRect(sx - 8, sy - 16 - Math.round(v.timer * 14), 16, 8);
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  /* =====================================================================
   * 8. PULSE PICKUP SYSTEM (Space ring wave)
   * ===================================================================== */
  class PulsePickupSystem {
    constructor(particles) {
      this.particles = particles;
      this.pulses = [];
      this.cooldown = 0;
    }

    reset() {
      this.pulses = [];
      this.cooldown = 0;
    }

    isReady() {
      return this.cooldown <= 0;
    }

    getChargeRatio() {
      if (this.cooldown <= 0) return 1;
      return Math.max(0, 1 - this.cooldown / CONFIG.PULSE_COOLDOWN);
    }

    trigger(px, py, theme, items, onCollect) {
      if (this.cooldown > 0) return false;
      this.cooldown = CONFIG.PULSE_COOLDOWN;
      const colors = PALETTES[theme].pulseColors;

      this.pulses.push({
        x: px,
        y: py,
        age: 0,
        duration: CONFIG.PULSE_DURATION,
        maxRadius: CONFIG.PULSE_RADIUS,
        colors
      });

      this.particles.spawnBurst(px, py, colors[0], 14, 48, 120, 0.34, 0);

      let pickedCount = 0;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.collected) continue;
        const dist = Math.hypot(it.x - px, it.y - py);
        if (dist <= CONFIG.PULSE_RADIUS) {
          it.pulling = true;
          it.flashTimer = 0.25;
          it.pullTarget = { x: px, y: py };
          pickedCount++;
          onCollect(it);
        }
      }

      return true;
    }

    update(dt) {
      if (this.cooldown > 0) {
        this.cooldown = Math.max(0, this.cooldown - dt);
      }
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.age += dt;
        if (p.age >= p.duration) this.pulses.splice(i, 1);
      }
    }

    drawPixelRing(ctx, cx, cy, r, color, step = 16) {
      ctx.fillStyle = color;
      const pts = Math.max(20, Math.round(r * 0.9));
      for (let i = 0; i < pts; i++) {
        const a = (Math.PI * 2 * i) / pts;
        const x = Math.round(cx + Math.cos(a) * r);
        const y = Math.round(cy + Math.sin(a) * r);
        ctx.fillRect(x - 1, y - 1, step >= 2 ? 3 : 2, step >= 2 ? 3 : 2);
      }
    }

    render(ctx, camX, camY, playerX, playerY) {
      // Subtle recharge arc below player while cooling down
      if (this.cooldown > 0) {
        const ratio = this.getChargeRatio();
        const px = Math.round(playerX - camX);
        const py = Math.round(playerY - camY + 14);
        ctx.fillStyle = "rgba(12, 16, 28, 0.72)";
        ctx.fillRect(px - 14, py, 28, 4);
        ctx.fillStyle = "#6ce5ff";
        ctx.fillRect(px - 13, py + 1, Math.round(26 * ratio), 2);
      }

      for (let i = 0; i < this.pulses.length; i++) {
        const p = this.pulses[i];
        const t = p.age / p.duration;
        const ease = 1 - Math.pow(1 - t, 3);
        const cx = p.x - camX;
        const cy = p.y - camY;
        const r1 = 10 + ease * p.maxRadius;
        const r2 = Math.max(0, r1 - 14);
        const r3 = Math.max(0, r1 - 30);

        ctx.globalAlpha = Math.max(0, (1 - t) * 0.95);
        this.drawPixelRing(ctx, cx, cy, r1, p.colors[0], 2);

        if (r2 > 8) {
          ctx.globalAlpha = Math.max(0, (1 - t) * 0.78);
          this.drawPixelRing(ctx, cx, cy, r2, p.colors[1], 1);
        }
        if (r3 > 8) {
          ctx.globalAlpha = Math.max(0, (1 - t) * 0.55);
          this.drawPixelRing(ctx, cx, cy, r3, p.colors[2], 1);
        }

        // Translucent flash fill inside pulse
        ctx.globalAlpha = Math.max(0, (1 - t) * 0.14);
        ctx.fillStyle = p.colors[1];
        ctx.beginPath();
        ctx.arc(cx, cy, r1, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }

  /* =====================================================================
   * 9. LEVEL DEFINITIONS (3 Rich Hand-Crafted Parkour Maps)
   * ===================================================================== */
  const LEVEL_DEFS = [
    // MAP 1: High Wall Bastion (36 x 12)
    {
      id: 0,
      name: "High Wall Bastion",
      subtitle: "1/3 · High Wall Bastion",
      theme: "bastion",
      requiredRelics: 2,
      grid: [
        "T#####T####T####T###T####T####T####T",
        "#...===.==.#....#...#..===.===#...T#",
        "#...=.^.=..#~~BB=BB~#..=..^.=.#..==#",
        "#...===.=..#..==.==.#..===..=.#..==#",
        "#S..===.===#..==.==.#..===..=B...==#",
        "#...B..==..B..==.==.B..WW...=B..G==#",
        "#...B..==..B..#...#.B..WW...=B...==#",
        "#...===..==#..==.==.#..===..=.#..==#",
        "#...=.^..==#~~BB=BB~#..=..^.=.#..==#",
        "#...===.===#....#...#..===.===#...T#",
        "#...===.===#....#...#..===.===#....#",
        "T#####T####T####T###T####T####T####T"
      ],
      items: [
        { type: "ember", col: 5, row: 4 },
        { type: "coin", col: 7, row: 1 },
        { type: "ember", col: 8, row: 7 },
        { type: "ember", col: 14, row: 2 },
        { type: "relic", col: 17, row: 2 },
        { type: "coin", col: 16, row: 4 },
        { type: "ember", col: 15, row: 7 },
        { type: "shield", col: 17, row: 8 },
        { type: "coin", col: 23, row: 3 },
        { type: "ember", col: 25, row: 5 },
        { type: "coin", col: 26, row: 8 },
        { type: "heart", col: 27, row: 9 },
        { type: "relic", col: 28, row: 2 },
        { type: "ember", col: 31, row: 4 },
        { type: "coin", col: 33, row: 7 }
      ],
      windZones: [
        { col: 23, row: 5, w: 2, h: 2, fx: -74, fy: 0 }
      ],
      projectiles: [
        // Rolling stone boulders patrolling vertical bastions
        { kind: "boulder", x: 18, y: 3, x2: 18, y2: 9, speed: 68 },
        { kind: "boulder", x: 25, y: 9, x2: 25, y2: 2, speed: 78 }
      ],
      shooters: [
        // Arrow dart shooter from high wall
        { col: 29, row: 6, vx: -135, vy: 0, interval: 2.3, phase: 0.4, maxDist: 230 }
      ],
      vents: []
    },

    // MAP 2: Caldera Eruption Run (38 x 12)
    {
      id: 1,
      name: "Caldera Eruption Run",
      subtitle: "2/3 · Caldera Eruption Run",
      theme: "caldera",
      requiredRelics: 2,
      grid: [
        "T#####T#####T####T####T####T####T####T",
        "#...==...LL.#....#..===..LL...==....T#",
        "#...==...LL.#.V..#..=V=..LL...==..===#",
        "#..===..BBL.B..=.B..===..BBL..==..===#",
        "#S.===..BBL.B..=.B..===..BBL..=V..===#",
        "#..=V=..==..#..^.#..==...==...==..G==#",
        "#..===..==..#..=.#..==...==...==..===#",
        "#..===..BBL.B..=.B..===..BBL..=V..===#",
        "#...==...LL.#..V.#..=^=..LL...==..===#",
        "#...==...LL.#....#..===..LL...==....T#",
        "#...==...LL.#....#..===..LL...==.....#",
        "T#####T#####T####T####T####T####T####T"
      ],
      items: [
        { type: "ember", col: 5, row: 3 },
        { type: "coin", col: 6, row: 6 },
        { type: "ember", col: 9, row: 3 },
        { type: "coin", col: 8, row: 7 },
        { type: "relic", col: 15, row: 3 },
        { type: "ember", col: 16, row: 6 },
        { type: "heart", col: 15, row: 9 },
        { type: "ember", col: 21, row: 3 },
        { type: "coin", col: 23, row: 5 },
        { type: "shield", col: 21, row: 7 },
        { type: "ember", col: 26, row: 3 },
        { type: "coin", col: 25, row: 7 },
        { type: "relic", col: 30, row: 5 },
        { type: "ember", col: 32, row: 2 },
        { type: "coin", col: 33, row: 8 }
      ],
      windZones: [],
      projectiles: [
        { kind: "boulder", x: 16, y: 9, x2: 16, y2: 2, speed: 74 },
        { kind: "boulder", x: 29, y: 2, x2: 29, y2: 9, speed: 84 }
      ],
      shooters: [
        { col: 24, row: 5, vx: -130, vy: 0, interval: 2.5, phase: 0.7, maxDist: 200 }
      ],
      vents: [
        { col: 4, row: 5, idle: 2.0, telegraph: 0.95, erupt: 1.05, cooldown: 0.85, phase: 0.2 },
        { col: 14, row: 2, idle: 1.8, telegraph: 0.95, erupt: 1.15, cooldown: 0.85, phase: 0.9 },
        { col: 15, row: 8, idle: 1.9, telegraph: 0.95, erupt: 1.15, cooldown: 0.85, phase: 0.1 },
        { col: 21, row: 2, idle: 1.7, telegraph: 0.9, erupt: 1.15, cooldown: 0.85, phase: 1.1 },
        { col: 31, row: 4, idle: 1.6, telegraph: 0.9, erupt: 1.15, cooldown: 0.8, phase: 0.4 },
        { col: 31, row: 7, idle: 1.6, telegraph: 0.9, erupt: 1.15, cooldown: 0.8, phase: 1.6 }
      ]
    },

    // MAP 3: Astral Return Gate (40 x 12)
    {
      id: 2,
      name: "Astral Return Gate",
      subtitle: "3/3 · Astral Return Gate",
      theme: "astral",
      requiredRelics: 3,
      grid: [
        "T#####T#####T####T####T####T#####T#####T",
        "#...==...~~.#...=#..===..LL..===..#...T#",
        "#..===..B~~.B.=V=#..=^=..LL..=V=..#.===#",
        "#..=.^..B~~.B.===#..===..BBL.===..B.===#",
        "#S.===..B~~.B..==B..WWW..BBL..==..B..==#",
        "#..=V=..===.#..==B..WWW..===..==..B.G==#",
        "#..===..===.#..==B..WWW..===..==..B..==#",
        "#..=.^..B~~.B.===#..===..BBL.===..B.===#",
        "#..===..B~~.B.=V=#..=^=..LL..=V=..#.===#",
        "#...==...~~.#...=#..===..LL..===..#...T#",
        "#...==...~~.#...=#..===..LL..===..#....#",
        "T#####T#####T####T####T####T#####T#####T"
      ],
      items: [
        { type: "ember", col: 5, row: 4 },
        { type: "coin", col: 6, row: 1 },
        { type: "ember", col: 9, row: 5 },
        { type: "relic", col: 15, row: 1 },
        { type: "shield", col: 16, row: 5 },
        { type: "coin", col: 15, row: 9 },
        { type: "ember", col: 21, row: 3 },
        { type: "coin", col: 22, row: 5 },
        { type: "heart", col: 21, row: 9 },
        { type: "relic", col: 29, row: 9 },
        { type: "ember", col: 28, row: 5 },
        { type: "coin", col: 30, row: 3 },
        { type: "heart", col: 30, row: 7 },
        { type: "relic", col: 31, row: 5 },
        { type: "ember", col: 35, row: 4 },
        { type: "coin", col: 35, row: 6 }
      ],
      windZones: [
        { col: 20, row: 4, w: 3, h: 3, fx: -82, fy: 0 }
      ],
      projectiles: [
        { kind: "boulder", x: 14, y: 2, x2: 14, y2: 9, speed: 86 },
        { kind: "boulder", x: 24, y: 9, x2: 24, y2: 2, speed: 92 },
        { kind: "boulder", x: 32, y: 2, x2: 32, y2: 9, speed: 98 }
      ],
      shooters: [
        { col: 28, row: 4, vx: -155, vy: 0, interval: 2.0, phase: 0.2, maxDist: 250 },
        { col: 33, row: 6, vx: -165, vy: 0, interval: 2.15, phase: 1.1, maxDist: 220 }
      ],
      vents: [
        { col: 4, row: 5, idle: 1.7, telegraph: 0.85, erupt: 1.05, cooldown: 0.75, phase: 0.3 },
        { col: 15, row: 2, idle: 1.6, telegraph: 0.85, erupt: 1.1, cooldown: 0.75, phase: 0.8 },
        { col: 15, row: 8, idle: 1.6, telegraph: 0.85, erupt: 1.1, cooldown: 0.75, phase: 0.0 },
        { col: 30, row: 2, idle: 1.5, telegraph: 0.85, erupt: 1.1, cooldown: 0.7, phase: 0.5 },
        { col: 30, row: 8, idle: 1.5, telegraph: 0.85, erupt: 1.1, cooldown: 0.7, phase: 1.2 }
      ]
    }
  ];

  /* =====================================================================
   * 10. GAME ENGINE (Fixed timestep, Physics, Rendering, State Machine)
   * ===================================================================== */
  const GameEngine = (() => {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const ui = {
      mapSubtitle: document.getElementById("mapSubtitle"),
      scoreVal: document.getElementById("scoreVal"),
      bestVal: document.getElementById("bestVal"),
      relicVal: document.getElementById("relicVal"),
      hpBar: document.getElementById("hpBar"),
      pulseText: document.getElementById("pulseText"),
      pulseFill: document.getElementById("pulseFill"),
      touchPulseBtn: document.getElementById("touchPulseBtn"),
      touchPulseSub: document.getElementById("touchPulseSub"),
      touchShieldBtn: document.getElementById("touchShieldBtn"),
      touchShieldSub: document.getElementById("touchShieldSub"),
      toggleTouchBtn: document.getElementById("toggleTouchBtn"),
      timerLabel: document.getElementById("timerLabel"),
      pauseBtn: document.getElementById("pauseBtn"),
      restartBtn: document.getElementById("restartBtn"),
      mapBtns: Array.from(document.querySelectorAll(".map-btn")),
      previewBanner: document.getElementById("previewBanner"),
      previewBannerText: document.getElementById("previewBannerText"),
      exitPreviewBtn: document.getElementById("exitPreviewBtn"),
      // Overlays
      startOverlay: document.getElementById("startOverlay"),
      pauseOverlay: document.getElementById("pauseOverlay"),
      clearOverlay: document.getElementById("clearOverlay"),
      gameOverOverlay: document.getElementById("gameOverOverlay"),
      victoryOverlay: document.getElementById("victoryOverlay"),
      // Start overlay fields
      startBestScore: document.getElementById("startBestScore"),
      startTotalItems: document.getElementById("startTotalItems"),
      startBestTime: document.getElementById("startBestTime"),
      startPlayBtn: document.getElementById("startPlayBtn"),
      startContinueBtn: document.getElementById("startContinueBtn"),
      // Pause overlay fields
      pauseMapInfo: document.getElementById("pauseMapInfo"),
      resumeBtn: document.getElementById("resumeBtn"),
      pauseRestartBtn: document.getElementById("pauseRestartBtn"),
      pauseMenuBtn: document.getElementById("pauseMenuBtn"),
      // Clear overlay fields
      clearTitle: document.getElementById("clearTitle"),
      clearMapScore: document.getElementById("clearMapScore"),
      clearTime: document.getElementById("clearTime"),
      clearBestMap: document.getElementById("clearBestMap"),
      clearNote: document.getElementById("clearNote"),
      nextMapBtn: document.getElementById("nextMapBtn"),
      replayMapBtn: document.getElementById("replayMapBtn"),
      // Game over fields
      overScore: document.getElementById("overScore"),
      overBest: document.getElementById("overBest"),
      overItems: document.getElementById("overItems"),
      retryBtn: document.getElementById("retryBtn"),
      overMenuBtn: document.getElementById("overMenuBtn"),
      // Victory fields
      vicScore: document.getElementById("vicScore"),
      vicBest: document.getElementById("vicBest"),
      vicTime: document.getElementById("vicTime"),
      vicItems: document.getElementById("vicItems"),
      vicMapSummary: document.getElementById("vicMapSummary"),
      playAgainBtn: document.getElementById("playAgainBtn"),
      vicMenuBtn: document.getElementById("vicMenuBtn")
    };

    const particles = new ParticleSystem();
    const clouds = new CloudLayerSystem();
    const lava = new LavaEruptionSystem(particles);
    const pulse = new PulsePickupSystem(particles);

    // State
    let mode = "MENU"; // MENU | PLAYING | PAUSED | CLEAR | GAMEOVER | VICTORY | PREVIEW
    let prevPlayMapIndex = 0;
    let mapIndex = 0;
    let currentLevel = null;
    let worldW = 0;
    let worldH = 0;
    let camX = 0;
    let camY = 0;
    let shakeTime = 0;
    let shakeMag = 0;
    let animTime = 0;
    let mapElapsed = 0;
    let totalElapsed = 0;
    let mapScore = 0;
    let totalScore = 0;
    let runItems = 0;
    let mapScoresArr = [0, 0, 0];
    let mapTimesArr = [0, 0, 0];
    let relicsCollected = 0;
    let gatePos = { x: 0, y: 0 };
    let gateUnlocked = false;
    let gateShockTime = 0;

    let items = [];
    let boulders = [];
    let shooters = [];
    let arrows = [];

    const player = {
      x: 64,
      y: 128,
      vx: 0,
      vy: 0,
      dir: "right",
      walkFrame: 0,
      walkTimer: 0,
      castTimer: 0,
      invuln: 0,
      hp: CONFIG.START_HP,
      shield: false,
      shieldActive: false,
      shieldTimer: 0,
      shieldCooldown: 0,
      safeX: 64,
      safeY: 128
    };

    const input = new InputController({
      onTogglePause: () => {
        if (mode === "PLAYING") setPaused(true);
        else if (mode === "PAUSED") setPaused(false);
      },
      onQuickRestart: () => {
        if (mode === "PLAYING" || mode === "PAUSED" || mode === "GAMEOVER") {
          restartCurrentMap();
        }
      },
      onConfirm: () => {
        if (mode === "MENU") startNewRun(0);
        else if (mode === "CLEAR") goToNextMap();
        else if (mode === "GAMEOVER") restartCurrentMap();
        else if (mode === "VICTORY") startNewRun(0);
      }
    });

    function formatTime(sec) {
      return sec === null || sec === undefined ? "--" : sec.toFixed(1) + "s";
    }

    function setOverlay(activeId) {
      const map = {
        start: ui.startOverlay,
        pause: ui.pauseOverlay,
        clear: ui.clearOverlay,
        gameover: ui.gameOverOverlay,
        victory: ui.victoryOverlay
      };
      Object.entries(map).forEach(([k, el]) => {
        if (k === activeId) el.classList.remove("hidden");
        else el.classList.add("hidden");
      });
    }

    function updateMenuRecords() {
      const data = StorageManager.get();
      ui.startBestScore.textContent = data.highScore;
      ui.startTotalItems.textContent = data.totalItemsPicked;
      ui.startBestTime.textContent = formatTime(StorageManager.getBestOverallTime());
      if (data.unlockedMaps > 1) {
        ui.startContinueBtn.classList.remove("hidden");
        ui.startContinueBtn.textContent = `Chơi Map ${data.unlockedMaps}/3`;
      } else {
        ui.startContinueBtn.classList.add("hidden");
      }
      syncMapButtons();
    }

    function syncMapButtons() {
      const unlocked = StorageManager.get().unlockedMaps;
      ui.mapBtns.forEach((btn) => {
        const idx = Number(btn.getAttribute("data-map"));
        btn.classList.toggle("active", idx === mapIndex);
        btn.classList.toggle("locked", idx >= unlocked);
      });
    }

    function syncHUD() {
      const data = StorageManager.get();
      ui.mapSubtitle.textContent = currentLevel ? currentLevel.subtitle : "1/3 · High Wall Bastion";
      ui.scoreVal.textContent = mode === "PREVIEW" ? "--" : String(totalScore + mapScore);
      ui.bestVal.textContent = String(Math.max(data.highScore, totalScore + mapScore));
      ui.relicVal.textContent = currentLevel ? `${relicsCollected}/${currentLevel.requiredRelics}` : "0/2";
      ui.timerLabel.innerHTML = `Thời gian: <strong>${formatTime(mapElapsed)}</strong>`;

      // HP pips
      ui.hpBar.innerHTML = "";
      for (let i = 0; i < CONFIG.MAX_HP; i++) {
        const pip = document.createElement("span");
        pip.className = "hp-pip" + (i < player.hp ? "" : " empty");
        ui.hpBar.appendChild(pip);
      }
      if (player.shield || player.shieldActive) {
        const sh = document.createElement("span");
        sh.className = "shield-pip";
        sh.title = player.shieldActive ? "Khiên Bảo vệ đang bật" : "Khiên bảo vệ";
        ui.hpBar.appendChild(sh);
      }

      // Pulse meter & touch button ring
      const charge = pulse.getChargeRatio();
      ui.pulseFill.style.width = `${Math.round(charge * 100)}%`;
      ui.touchPulseBtn.style.setProperty("--cd", `${Math.round(charge * 100)}%`);
      if (charge >= 1) {
        ui.pulseText.textContent = "SẴN SÀNG";
        ui.pulseText.classList.add("ready");
        ui.touchPulseBtn.classList.remove("cooling");
        ui.touchPulseSub.textContent = "SPACE";
      } else {
        ui.pulseText.textContent = `${pulse.cooldown.toFixed(1)}s`;
        ui.pulseText.classList.remove("ready");
        ui.touchPulseBtn.classList.add("cooling");
        ui.touchPulseSub.textContent = `${pulse.cooldown.toFixed(1)}s`;
      }

      // Shield touch button ring & state
      if (player.shieldActive) {
        const remainRatio = Math.max(0, player.shieldTimer / CONFIG.SHIELD_DURATION);
        ui.touchShieldBtn.style.setProperty("--cd", `${Math.round(remainRatio * 100)}%`);
        ui.touchShieldBtn.classList.add("shield-on");
        ui.touchShieldBtn.classList.remove("cooling");
        ui.touchShieldSub.textContent = `${player.shieldTimer.toFixed(1)}s`;
      } else if (player.shieldCooldown > 0) {
        const cdRatio = Math.max(0, 1 - player.shieldCooldown / CONFIG.SHIELD_COOLDOWN);
        ui.touchShieldBtn.style.setProperty("--cd", `${Math.round(cdRatio * 100)}%`);
        ui.touchShieldBtn.classList.remove("shield-on");
        ui.touchShieldBtn.classList.add("cooling");
        ui.touchShieldSub.textContent = `${player.shieldCooldown.toFixed(1)}s`;
      } else {
        ui.touchShieldBtn.style.setProperty("--cd", "100%");
        ui.touchShieldBtn.classList.remove("shield-on", "cooling");
        ui.touchShieldSub.textContent = "SHIFT";
      }

      syncMapButtons();
    }

    function loadLevel(idx, keepHp = false) {
      mapIndex = idx;
      const def = LEVEL_DEFS[idx];
      currentLevel = def;
      document.body.setAttribute("data-theme", def.theme);

      const cols = def.grid[0].length;
      const rows = def.grid.length;
      worldW = cols * CONFIG.TILE;
      worldH = rows * CONFIG.TILE;

      let spawnX = CONFIG.TILE * 2;
      let spawnY = CONFIG.TILE * 5;
      gatePos = { x: worldW - CONFIG.TILE * 2, y: worldH / 2 };

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ch = def.grid[r][c];
          if (ch === "S") {
            spawnX = c * CONFIG.TILE + CONFIG.TILE / 2;
            spawnY = r * CONFIG.TILE + CONFIG.TILE / 2;
          } else if (ch === "G") {
            gatePos = {
              x: c * CONFIG.TILE + CONFIG.TILE / 2,
              y: r * CONFIG.TILE + CONFIG.TILE / 2
            };
          }
        }
      }

      player.x = spawnX;
      player.y = spawnY;
      player.safeX = spawnX;
      player.safeY = spawnY;
      player.vx = 0;
      player.vy = 0;
      player.dir = "right";
      player.walkFrame = 0;
      player.walkTimer = 0;
      player.castTimer = 0;
      player.invuln = 0.6;
      if (!keepHp) {
        player.hp = CONFIG.START_HP;
        player.shield = false;
      }
      player.shieldActive = false;
      player.shieldTimer = 0;
      player.shieldCooldown = 0;

      mapScore = 0;
      mapElapsed = 0;
      relicsCollected = 0;
      gateUnlocked = false;
      gateShockTime = 0;

      items = def.items.map((it) => ({
        type: it.type,
        x: it.col * CONFIG.TILE + CONFIG.TILE / 2,
        y: it.row * CONFIG.TILE + CONFIG.TILE / 2,
        collected: false,
        pulling: false,
        pullTarget: null,
        flashTimer: 0,
        bobPhase: Math.random() * Math.PI * 2
      }));

      boulders = def.projectiles.map((b) => ({
        x: b.x * CONFIG.TILE + CONFIG.TILE / 2,
        y: b.y * CONFIG.TILE + CONFIG.TILE / 2,
        x1: b.x * CONFIG.TILE + CONFIG.TILE / 2,
        y1: b.y * CONFIG.TILE + CONFIG.TILE / 2,
        x2: b.x2 * CONFIG.TILE + CONFIG.TILE / 2,
        y2: b.y2 * CONFIG.TILE + CONFIG.TILE / 2,
        speed: b.speed,
        toEnd: true
      }));

      shooters = def.shooters.map((s) => ({
        x: s.col * CONFIG.TILE + CONFIG.TILE / 2,
        y: s.row * CONFIG.TILE + CONFIG.TILE / 2,
        vx: s.vx,
        vy: s.vy,
        interval: s.interval,
        timer: s.phase || 0,
        maxDist: s.maxDist
      }));
      arrows = [];

      particles.clear();
      pulse.reset();
      clouds.reset(worldW, worldH, def.theme);
      lava.load(def.vents);

      camX = Math.max(0, Math.min(worldW - CONFIG.VIEW_W, player.x - CONFIG.VIEW_W * 0.35));
      camY = Math.max(0, Math.min(worldH - CONFIG.VIEW_H, player.y - CONFIG.VIEW_H / 2));

      syncHUD();
    }

    function startNewRun(startIdx = 0) {
      totalScore = 0;
      totalElapsed = 0;
      runItems = 0;
      mapScoresArr = [0, 0, 0];
      mapTimesArr = [0, 0, 0];
      ui.previewBanner.classList.add("hidden");
      loadLevel(startIdx, false);
      mode = "PLAYING";
      setOverlay(null);
      input.clear();
    }

    function restartCurrentMap() {
      ui.previewBanner.classList.add("hidden");
      loadLevel(mapIndex, false);
      mode = "PLAYING";
      setOverlay(null);
      input.clear();
    }

    function goToNextMap() {
      if (mapIndex + 1 < LEVEL_DEFS.length) {
        loadLevel(mapIndex + 1, true);
        // Reward +1 HP when advancing maps if below max
        player.hp = Math.min(CONFIG.MAX_HP, player.hp + 1);
        mode = "PLAYING";
        setOverlay(null);
        input.clear();
        syncHUD();
      } else {
        showVictory();
      }
    }

    function setPaused(paused) {
      if (paused) {
        mode = "PAUSED";
        ui.pauseMapInfo.textContent = currentLevel.subtitle;
        setOverlay("pause");
      } else {
        mode = "PLAYING";
        setOverlay(null);
      }
    }

    function openPreview(targetIdx) {
      prevPlayMapIndex = mapIndex;
      loadLevel(targetIdx, false);
      mode = "PREVIEW";
      setOverlay(null);
      ui.previewBannerText.textContent = `Xem trước: ${currentLevel.subtitle} (Chưa mở khóa)`;
      ui.previewBanner.classList.remove("hidden");
    }

    function exitPreview() {
      ui.previewBanner.classList.add("hidden");
      loadLevel(prevPlayMapIndex, false);
      mode = "MENU";
      updateMenuRecords();
      setOverlay("start");
    }

    function handleMapButtonClick(idx) {
      const unlocked = StorageManager.get().unlockedMaps;
      if (idx < unlocked) {
        ui.previewBanner.classList.add("hidden");
        loadLevel(idx, false);
        mode = "PLAYING";
        setOverlay(null);
        input.clear();
      } else {
        openPreview(idx);
      }
    }

    function addShake(mag = 4, duration = 0.2) {
      shakeMag = Math.max(shakeMag, mag);
      shakeTime = Math.max(shakeTime, duration);
    }

    function tileAt(col, row) {
      if (row < 0 || row >= currentLevel.grid.length || col < 0 || col >= currentLevel.grid[0].length) {
        return "#";
      }
      return currentLevel.grid[row][col];
    }

    function isSolidTile(ch) {
      return ch === "#" || ch === "T";
    }

    function canOccupy(px, py) {
      const hw = 7;
      const hh = 6;
      const left = Math.floor((px - hw) / CONFIG.TILE);
      const right = Math.floor((px + hw) / CONFIG.TILE);
      const top = Math.floor((py - hh + 4) / CONFIG.TILE);
      const bottom = Math.floor((py + hh + 4) / CONFIG.TILE);
      for (let r = top; r <= bottom; r++) {
        for (let c = left; c <= right; c++) {
          if (isSolidTile(tileAt(c, r))) return false;
        }
      }
      return true;
    }

    function collectItem(it) {
      if (it.collected) return;
      it.collected = true;
      runItems += 1;
      StorageManager.addPickedItem();

      let text = "";
      let color = "#ffe066";
      if (it.type === "ember") {
        mapScore += 100;
        text = "+100";
        color = "#ffad42";
      } else if (it.type === "coin") {
        mapScore += 150;
        text = "+150";
        color = "#ffe066";
      } else if (it.type === "relic") {
        mapScore += 300;
        relicsCollected += 1;
        text = "+300 ẤN TÍCH";
        color = "#6ef7ea";
        if (relicsCollected >= currentLevel.requiredRelics && !gateUnlocked) {
          gateUnlocked = true;
          gateShockTime = 1.0;
          particles.spawnBurst(gatePos.x, gatePos.y, "#6ef7ea", 22, 40, 140, 0.7, 0);
          particles.spawnPopup(player.x, player.y - 28, "MỞ CỔNG!", "#6ef7ea");
          addShake(4, 0.25);
        }
      } else if (it.type === "heart") {
        if (player.hp < CONFIG.MAX_HP) {
          player.hp += 1;
          text = "+1 HP";
          color = "#ff8fa3";
        } else {
          mapScore += 200;
          text = "+200";
          color = "#ff8fa3";
        }
      } else if (it.type === "shield") {
        player.shield = true;
        text = "KHIÊN!";
        color = "#72e6ff";
      }

      StorageManager.recordHighScore(totalScore + mapScore);
      particles.spawnBurst(it.x, it.y, color, 10, 32, 85, 0.38, 25);
      particles.spawnPopup(it.x, it.y - 10, text, color);
      syncHUD();
    }

    function damagePlayer(sourceX, sourceY, warpToSafe = false) {
      if (player.invuln > 0 || mode !== "PLAYING") return;

      if (player.shieldActive && !warpToSafe) {
        player.shieldActive = false;
        player.shieldTimer = 0;
        player.shieldCooldown = CONFIG.SHIELD_COOLDOWN;
        player.invuln = 0.85;
        particles.spawnBurst(player.x, player.y, "#e6fcff", 14, 52, 130, 0.36, 40);
        particles.spawnBurst(player.x, player.y, "#6ce5ff", 12, 36, 105, 0.48, 120);
        particles.spawnPopup(player.x, player.y - 20, "ĐỠ ĐÒN!", "#72f2ff");
        addShake(4, 0.22);
        syncHUD();
        return;
      }

      if (player.shield) {
        player.shield = false;
        player.invuln = 0.9;
        particles.spawnBurst(player.x, player.y, "#e6fcff", 12, 48, 120, 0.35, 40);
        particles.spawnBurst(player.x, player.y, "#6ce5ff", 12, 36, 100, 0.45, 110);
        particles.spawnPopup(player.x, player.y - 18, "CHẶN ĐÒN!", "#6ce5ff");
        addShake(3.5, 0.2);
        syncHUD();
        return;
      }

      player.hp -= 1;
      player.invuln = CONFIG.INVULN_TIME;
      addShake(6, 0.3);
      particles.spawnBurst(player.x, player.y, "#ff6b6b", 16, 40, 115, 0.48, 80);

      if (warpToSafe) {
        player.x = player.safeX;
        player.y = player.safeY;
        player.vx = 0;
        player.vy = 0;
        particles.spawnPopup(player.x, player.y - 18, "-1 HP", "#ff8c8c");
      } else {
        const dx = player.x - sourceX;
        const dy = player.y - sourceY;
        const len = Math.hypot(dx, dy) || 1;
        player.vx = (dx / len) * 185;
        player.vy = (dy / len) * 185;
        particles.spawnPopup(player.x, player.y - 18, "-1 HP", "#ff8c8c");
      }

      if (player.hp <= 0) {
        mode = "GAMEOVER";
        StorageManager.recordHighScore(totalScore + mapScore);
        ui.overScore.textContent = String(totalScore + mapScore);
        ui.overBest.textContent = String(StorageManager.get().highScore);
        ui.overItems.textContent = String(runItems);
        setOverlay("gameover");
      }
      syncHUD();
    }

    function completeMap() {
      const clearTime = mapElapsed;
      mapScoresArr[mapIndex] = mapScore;
      mapTimesArr[mapIndex] = clearTime;
      totalScore += mapScore;
      totalElapsed += clearTime;

      const isNew = StorageManager.recordMapClear(mapIndex, mapScore, clearTime, totalScore);
      const data = StorageManager.get();

      if (mapIndex === LEVEL_DEFS.length - 1) {
        showVictory();
        return;
      }

      mode = "CLEAR";
      ui.clearTitle.textContent = currentLevel.name;
      ui.clearMapScore.textContent = String(mapScore);
      ui.clearTime.textContent = formatTime(clearTime);
      ui.clearBestMap.textContent = String(data.bestPerMap[mapIndex]);
      ui.clearNote.textContent = isNew
        ? "Kỷ lục mới! Chặng tiếp theo đã sẵn sàng."
        : `Chặng ${mapIndex + 2}/3 đã mở khóa!`;
      ui.nextMapBtn.textContent = `Qua Map ${mapIndex + 2}: ${LEVEL_DEFS[mapIndex + 1].name}`;
      setOverlay("clear");
      syncHUD();
    }

    function showVictory() {
      StorageManager.recordVictory(totalElapsed, totalScore);
      const data = StorageManager.get();
      mode = "VICTORY";
      ui.vicScore.textContent = String(totalScore);
      ui.vicBest.textContent = String(data.highScore);
      ui.vicTime.textContent = formatTime(totalElapsed);
      ui.vicItems.textContent = String(runItems);

      ui.vicMapSummary.innerHTML = LEVEL_DEFS.map((lvl, i) => {
        const s = mapScoresArr[i] || data.bestPerMap[i] || 0;
        const t = mapTimesArr[i] > 0 ? formatTime(mapTimesArr[i]) : formatTime(data.bestTimes[i]);
        return `<div class="map-summary-row"><span>Map ${i + 1} · ${lvl.name}</span><strong>${s} điểm · ${t}</strong></div>`;
      }).join("");

      setOverlay("victory");
      syncHUD();
    }

    function updateAmbientEmbers(dt) {
      if (currentLevel.theme === "caldera" && Math.random() < dt * 11) {
        particles.spawnEmber(
          camX + Math.random() * CONFIG.VIEW_W,
          camY + CONFIG.VIEW_H + 6,
          Math.random() < 0.5 ? "#ff9f43" : "#ffe066",
          (Math.random() - 0.5) * 28,
          -34 - Math.random() * 44,
          1.4,
          -14
        );
      } else if (currentLevel.theme === "astral" && Math.random() < dt * 6) {
        particles.spawnEmber(
          camX + Math.random() * CONFIG.VIEW_W,
          camY + Math.random() * CONFIG.VIEW_H,
          Math.random() < 0.5 ? "#6ef7ea" : "#ffe28a",
          (Math.random() - 0.5) * 14,
          -16 - Math.random() * 14,
          1.1,
          -6
        );
      }
    }

    function updatePreviewCamera(dt) {
      const maxX = Math.max(0, worldW - CONFIG.VIEW_W);
      camX = (Math.sin(animTime * 0.35) * 0.5 + 0.5) * maxX;
      camY = Math.max(0, (worldH - CONFIG.VIEW_H) * 0.5);
      clouds.update(dt);
      lava.update(dt);
      updateAmbientEmbers(dt);
      particles.update(dt);
    }

    function update(dt) {
      animTime += dt;

      if (mode === "PREVIEW" || mode === "MENU") {
        updatePreviewCamera(dt);
        return;
      }
      if (mode !== "PLAYING") return;

      mapElapsed += dt;
      clouds.update(dt);
      lava.update(dt, () => addShake(2.5, 0.14));
      pulse.update(dt);
      updateAmbientEmbers(dt);

      if (gateShockTime > 0) gateShockTime = Math.max(0, gateShockTime - dt);
      if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
      if (player.castTimer > 0) player.castTimer = Math.max(0, player.castTimer - dt);

      // Shield active timer & cooldown
      if (player.shieldActive) {
        player.shieldTimer -= dt;
        if (player.shieldTimer <= 0) {
          player.shieldActive = false;
          player.shieldTimer = 0;
          player.shieldCooldown = CONFIG.SHIELD_COOLDOWN;
          particles.spawnBurst(player.x, player.y, "#6ce5ff", 8, 22, 65, 0.3, 0);
        }
      } else if (player.shieldCooldown > 0) {
        player.shieldCooldown = Math.max(0, player.shieldCooldown - dt);
      }

      // Activate Shield (Shift / X / Touch Bảo vệ button)
      if (input.consumeShield() && !player.shieldActive && player.shieldCooldown <= 0) {
        player.shieldActive = true;
        player.shieldTimer = CONFIG.SHIELD_DURATION;
        particles.spawnBurst(player.x, player.y, "#72f2ff", 14, 38, 96, 0.35, 0);
        particles.spawnPopup(player.x, player.y - 22, "BẢO VỆ!", "#72f2ff");
        syncHUD();
      }

      // Space Pulse Pickup
      if (input.consumePulse()) {
        const fired = pulse.trigger(player.x, player.y, currentLevel.theme, items, (it) => collectItem(it));
        if (fired) {
          player.castTimer = 0.28;
        }
      }

      // Movement physics with accel/friction
      const mv = input.getMoveVector();
      if (mv.x !== 0 || mv.y !== 0) {
        player.vx += mv.x * CONFIG.PLAYER_ACCEL * dt;
        player.vy += mv.y * CONFIG.PLAYER_ACCEL * dt;
        if (Math.abs(mv.x) > Math.abs(mv.y)) {
          player.dir = mv.x > 0 ? "right" : "left";
        } else {
          player.dir = mv.y > 0 ? "down" : "up";
        }
      } else {
        const sp = Math.hypot(player.vx, player.vy);
        if (sp > 0) {
          const decel = CONFIG.PLAYER_FRICTION * dt;
          const next = Math.max(0, sp - decel);
          player.vx = (player.vx / sp) * next;
          player.vy = (player.vy / sp) * next;
        }
      }

      // Clamp speed
      const speedNow = Math.hypot(player.vx, player.vy);
      if (speedNow > CONFIG.PLAYER_SPEED && player.invuln < CONFIG.INVULN_TIME - 0.15) {
        player.vx = (player.vx / speedNow) * CONFIG.PLAYER_SPEED;
        player.vy = (player.vy / speedNow) * CONFIG.PLAYER_SPEED;
      }

      // Apply wind gust forces
      for (let i = 0; i < currentLevel.windZones.length; i++) {
        const wz = currentLevel.windZones[i];
        const x1 = wz.col * CONFIG.TILE;
        const y1 = wz.row * CONFIG.TILE;
        const x2 = x1 + wz.w * CONFIG.TILE;
        const y2 = y1 + wz.h * CONFIG.TILE;
        if (player.x >= x1 && player.x <= x2 && player.y >= y1 && player.y <= y2) {
          player.vx += wz.fx * dt * 2.1;
          player.vy += wz.fy * dt * 2.1;
        }
      }

      // Axis-separated collision
      const nextX = player.x + player.vx * dt;
      if (canOccupy(nextX, player.y)) {
        player.x = nextX;
      } else {
        player.vx = 0;
      }

      const nextY = player.y + player.vy * dt;
      if (canOccupy(player.x, nextY)) {
        player.y = nextY;
      } else {
        player.vy = 0;
      }

      // Walk animation & dust
      if (Math.hypot(mv.x, mv.y) > 0.1) {
        player.walkTimer += dt;
        if (player.walkTimer >= 0.14) {
          player.walkTimer = 0;
          player.walkFrame = (player.walkFrame + 1) % 2;
        }
      } else {
        player.walkFrame = 0;
      }

      // Tile hazards & safe checkpoint
      const pc = Math.floor(player.x / CONFIG.TILE);
      const pr = Math.floor((player.y + 4) / CONFIG.TILE);
      const tile = tileAt(pc, pr);

      if (tile === "." || tile === "=" || tile === "B" || tile === "S" || tile === "W" || tile === "G") {
        player.safeX = pc * CONFIG.TILE + CONFIG.TILE / 2;
        player.safeY = pr * CONFIG.TILE + CONFIG.TILE / 2;
      }

      if (tile === "^") {
        damagePlayer(pc * CONFIG.TILE + CONFIG.TILE / 2, pr * CONFIG.TILE + CONFIG.TILE / 2, false);
      } else if (tile === "L") {
        damagePlayer(pc * CONFIG.TILE + CONFIG.TILE / 2, pr * CONFIG.TILE + CONFIG.TILE / 2, true);
      } else if (tile === "~") {
        damagePlayer(player.x, player.y, true);
      }

      // Lava eruption hit check
      const eruptHit = lava.hitsPlayer(player.x, player.y, 8);
      if (eruptHit) {
        damagePlayer(eruptHit.x, eruptHit.y, false);
      }

      // Patrolling boulders
      for (let i = 0; i < boulders.length; i++) {
        const b = boulders[i];
        const tx = b.toEnd ? b.x2 : b.x1;
        const ty = b.toEnd ? b.y2 : b.y1;
        const dx = tx - b.x;
        const dy = ty - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < b.speed * dt + 2) {
          b.x = tx;
          b.y = ty;
          b.toEnd = !b.toEnd;
        } else {
          b.x += (dx / dist) * b.speed * dt;
          b.y += (dy / dist) * b.speed * dt;
        }
        if (Math.hypot(player.x - b.x, player.y - b.y) < 16) {
          damagePlayer(b.x, b.y, false);
        }
      }

      // Wall arrow shooters
      for (let i = 0; i < shooters.length; i++) {
        const s = shooters[i];
        s.timer += dt;
        if (s.timer >= s.interval) {
          s.timer = 0;
          arrows.push({
            x: s.x,
            y: s.y,
            startX: s.x,
            startY: s.y,
            vx: s.vx,
            vy: s.vy,
            maxDist: s.maxDist
          });
        }
      }

      for (let i = arrows.length - 1; i >= 0; i--) {
        const a = arrows[i];
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        const traveled = Math.hypot(a.x - a.startX, a.y - a.startY);
        if (traveled > a.maxDist) {
          arrows.splice(i, 1);
          continue;
        }
        if (Math.hypot(player.x - a.x, player.y - a.y) < 12) {
          damagePlayer(a.x, a.y, false);
          arrows.splice(i, 1);
        }
      }

      // Gentle close-contact pickup only when overlapping center (Space Pulse is primary!)
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.collected) continue;
        if (it.flashTimer > 0) it.flashTimer = Math.max(0, it.flashTimer - dt);
        if (Math.hypot(player.x - it.x, player.y - it.y) < 12) {
          collectItem(it);
        }
      }

      // Gate clear check
      if (gateUnlocked && Math.hypot(player.x - gatePos.x, player.y - gatePos.y) < 20) {
        particles.spawnBurst(gatePos.x, gatePos.y, "#ffe27d", 24, 50, 140, 0.7, 0);
        completeMap();
        return;
      }

      // Smooth camera tracking
      const targetCamX = Math.max(0, Math.min(worldW - CONFIG.VIEW_W, player.x - CONFIG.VIEW_W * 0.44));
      const targetCamY = Math.max(0, Math.min(worldH - CONFIG.VIEW_H, player.y - CONFIG.VIEW_H * 0.5));
      camX += (targetCamX - camX) * Math.min(1, dt * 7);
      camY += (targetCamY - camY) * Math.min(1, dt * 7);

      if (shakeTime > 0) {
        shakeTime = Math.max(0, shakeTime - dt);
        if (shakeTime === 0) shakeMag = 0;
      }

      particles.update(dt);
      syncHUD();
    }

    function renderTiles(cx, cy) {
      const theme = currentLevel.theme;
      const grid = currentLevel.grid;
      const rows = grid.length;
      const cols = grid[0].length;
      const lavaFrame = Math.floor(animTime * 4) % 3;

      const startC = Math.max(0, Math.floor(cx / CONFIG.TILE));
      const endC = Math.min(cols - 1, Math.ceil((cx + CONFIG.VIEW_W) / CONFIG.TILE));
      const startR = Math.max(0, Math.floor(cy / CONFIG.TILE));
      const endR = Math.min(rows - 1, Math.ceil((cy + CONFIG.VIEW_H) / CONFIG.TILE));

      for (let r = startR; r <= endR; r++) {
        for (let c = startC; c <= endC; c++) {
          const ch = grid[r][c];
          const dx = Math.round(c * CONFIG.TILE - cx);
          const dy = Math.round(r * CONFIG.TILE - cy);

          if (ch === "~") {
            // Void chasm with soft drifting mist edge
            ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
            ctx.fillRect(dx, dy, CONFIG.TILE, 4);
            continue;
          }

          if (ch === "#") {
            const below = r + 1 < rows ? grid[r + 1][c] : "#";
            const img = isSolidTile(below)
              ? PixelSpriteBank.getTile(theme, "wallTop")
              : PixelSpriteBank.getTile(theme, "wallFace");
            ctx.drawImage(img, dx, dy, CONFIG.TILE, CONFIG.TILE);
            continue;
          }

          if (ch === "T") {
            ctx.drawImage(PixelSpriteBank.getTile(theme, "tree"), dx, dy, CONFIG.TILE, CONFIG.TILE);
            continue;
          }

          if (ch === "B") {
            ctx.drawImage(PixelSpriteBank.getTile(theme, "bridge"), dx, dy, CONFIG.TILE, CONFIG.TILE);
            continue;
          }

          if (ch === "L") {
            ctx.drawImage(PixelSpriteBank.getTile(theme, "lava", lavaFrame), dx, dy, CONFIG.TILE, CONFIG.TILE);
            continue;
          }

          if (ch === "^") {
            ctx.drawImage(PixelSpriteBank.getTile(theme, "spike"), dx, dy, CONFIG.TILE, CONFIG.TILE);
            continue;
          }

          if (ch === "V") {
            ctx.drawImage(PixelSpriteBank.getTile(theme, "vent"), dx, dy, CONFIG.TILE, CONFIG.TILE);
            continue;
          }

          if (ch === "=") {
            ctx.drawImage(PixelSpriteBank.getTile(theme, "elev"), dx, dy, CONFIG.TILE, CONFIG.TILE);
            continue;
          }

          // Floor variants (., S, G, W)
          const key = (r + c) % 2 === 0 ? "floorA" : "floorB";
          ctx.drawImage(PixelSpriteBank.getTile(theme, key), dx, dy, CONFIG.TILE, CONFIG.TILE);

          // Wind streaks indicator on W tiles
          if (ch === "W") {
            ctx.fillStyle = PALETTES[theme].windColor;
            const shift = Math.round(((animTime * 90 + r * 14) % CONFIG.TILE));
            const sx = dx + (CONFIG.TILE - shift);
            ctx.fillRect(Math.max(dx, sx - 10), dy + 9, Math.min(10, sx - dx), 2);
            ctx.fillRect(Math.max(dx, sx - 16), dy + 21, Math.min(8, sx - dx - 6), 2);
          }
        }
      }
    }

    function renderReturnGate(cx, cy) {
      const gx = Math.round(gatePos.x - cx);
      const gy = Math.round(gatePos.y - cy);
      const p = PALETTES[currentLevel.theme];

      // Guiding light pillar when unlocked
      if (gateUnlocked) {
        const pulseA = 0.14 + 0.08 * Math.sin(animTime * 5);
        ctx.fillStyle = p.gateCoreA;
        ctx.globalAlpha = pulseA;
        ctx.fillRect(gx - 22, 0, 44, gy + 12);
        ctx.globalAlpha = 1;
      }

      // Ancient stone archway
      ctx.fillStyle = "#1a1728";
      ctx.fillRect(gx - 20, gy - 28, 40, 42);
      ctx.fillStyle = "#5c5775";
      ctx.fillRect(gx - 18, gy - 26, 36, 38);
      ctx.fillStyle = "#918ab5";
      ctx.fillRect(gx - 18, gy - 26, 36, 4);
      ctx.fillRect(gx - 18, gy - 26, 5, 38);
      ctx.fillRect(gx + 13, gy - 26, 5, 38);

      // Golden rune trims
      ctx.fillStyle = gateUnlocked ? p.gateCoreB : "#786258";
      ctx.fillRect(gx - 16, gy - 24, 3, 3);
      ctx.fillRect(gx + 13, gy - 24, 3, 3);
      ctx.fillRect(gx - 4, gy - 28, 8, 4);

      // Inner portal core
      if (gateUnlocked) {
        ctx.fillStyle = "#14102b";
        ctx.fillRect(gx - 12, gy - 18, 24, 30);
        const layers = 4;
        for (let i = 0; i < layers; i++) {
          const rot = animTime * (3 + i * 0.7) * (i % 2 === 0 ? 1 : -1);
          const rx = Math.round(Math.cos(rot) * (3 + i * 2));
          const ry = Math.round(Math.sin(rot) * (4 + i * 2.5));
          ctx.fillStyle = i % 2 === 0 ? p.gateCoreA : p.gateCoreB;
          const sz = Math.max(4, 18 - i * 4);
          ctx.fillRect(gx - Math.round(sz / 2) + Math.round(rx * 0.25), gy - 3 - Math.round(sz / 2) + Math.round(ry * 0.25), sz, sz);
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(gx - 2, gy - 6, 4, 6);
      } else {
        ctx.fillStyle = "#2b1d28";
        ctx.fillRect(gx - 12, gy - 18, 24, 30);
        ctx.fillStyle = "#ff6b6b";
        ctx.fillRect(gx - 4, gy - 8, 8, 8);
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(gx - 2, gy - 6, 4, 4);
      }

      // Unlock shockwave ring
      if (gateShockTime > 0) {
        const t = 1 - gateShockTime;
        ctx.globalAlpha = gateShockTime;
        pulse.drawPixelRing(ctx, gx, gy, 12 + t * 90, p.gateCoreA, 2);
        ctx.globalAlpha = 1;
      }

      // Floating gate status label
      ctx.font = "bold 9px ui-monospace, Consolas, monospace";
      ctx.textAlign = "center";
      const label = gateUnlocked ? "CỔNG MỞ" : `${relicsCollected}/${currentLevel.requiredRelics} ẤN`;
      ctx.fillStyle = "#0e0b1a";
      ctx.fillText(label, gx + 1, gy - 33);
      ctx.fillStyle = gateUnlocked ? p.gateCoreA : "#ffd166";
      ctx.fillText(label, gx, gy - 34);
    }

    function renderItems(cx, cy) {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.collected) continue;
        const bob = Math.sin(animTime * 4 + it.bobPhase) * 2.5;
        const sx = Math.round(it.x - cx);
        const sy = Math.round(it.y - cy + bob);

        // Soft shadow under item
        ctx.fillStyle = "rgba(10, 8, 18, 0.35)";
        ctx.fillRect(sx - 6, Math.round(it.y - cy + 10), 12, 3);

        // Pulse proximity highlight ring around items inside Space pickup radius!
        const dist = Math.hypot(it.x - player.x, it.y - player.y);
        if (mode === "PLAYING" && dist <= CONFIG.PULSE_RADIUS) {
          ctx.globalAlpha = 0.45 + 0.35 * Math.sin(animTime * 10 + i);
          ctx.strokeStyle = "#ffe07d";
          ctx.lineWidth = 1;
          ctx.strokeRect(sx - 12, sy - 12, 24, 24);
          ctx.globalAlpha = 1;
        }

        // Glow beacon under Relic Seals
        if (it.type === "relic") {
          ctx.globalAlpha = 0.25 + 0.15 * Math.sin(animTime * 6);
          ctx.fillStyle = "#6ef7ea";
          ctx.fillRect(sx - 13, sy - 13, 26, 26);
          ctx.globalAlpha = 1;
        }

        const sprite = PixelSpriteBank.getItem(it.type, animTime);
        ctx.drawImage(sprite, sx - 12, sy - 14, 24, 24);
      }
    }

    function renderObstacles(cx, cy) {
      // Boulders
      const bSprite = PixelSpriteBank.getItem("boulder", animTime);
      for (let i = 0; i < boulders.length; i++) {
        const b = boulders[i];
        const sx = Math.round(b.x - cx);
        const sy = Math.round(b.y - cy);
        ctx.fillStyle = "rgba(10, 8, 16, 0.4)";
        ctx.fillRect(sx - 10, sy + 8, 20, 4);
        ctx.drawImage(bSprite, sx - 14, sy - 14, 28, 28);
      }

      // Shooter wall marks
      for (let i = 0; i < shooters.length; i++) {
        const s = shooters[i];
        const sx = Math.round(s.x - cx);
        const sy = Math.round(s.y - cy);
        ctx.fillStyle = "#2b1d24";
        ctx.fillRect(sx - 4, sy - 6, 8, 12);
        const charge = s.timer / s.interval;
        if (charge > 0.72) {
          ctx.fillStyle = "#ffae36";
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }
      }

      // Arrows / Astral darts
      for (let i = 0; i < arrows.length; i++) {
        const a = arrows[i];
        const ax = Math.round(a.x - cx);
        const ay = Math.round(a.y - cy);
        if (currentLevel.theme === "astral") {
          ctx.fillStyle = "#ff85e2";
          ctx.fillRect(ax - 7, ay - 3, 14, 6);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(ax - 4, ay - 1, 8, 2);
        } else {
          ctx.fillStyle = "#2d1d16";
          ctx.fillRect(ax - 8, ay - 2, 16, 4);
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(ax - 10, ay - 3, 4, 6);
          ctx.fillStyle = "#ff6b6b";
          ctx.fillRect(ax + 6, ay - 3, 3, 6);
        }
      }
    }

    function renderPlayer(cx, cy) {
      if (mode === "PREVIEW") return;
      const sx = Math.round(player.x - cx);
      const sy = Math.round(player.y - cy);

      // Soft pixel shadow under feet
      ctx.fillStyle = "rgba(12, 8, 22, 0.42)";
      ctx.fillRect(sx - 8, sy + 10, 16, 4);

      // Blink when invulnerable
      if (player.invuln > 0 && Math.floor(player.invuln * 16) % 2 === 0) {
        return;
      }

      const bob = player.walkFrame === 1 ? -1 : 0;
      const sprite = PixelSpriteBank.getPlayer(player.dir, player.walkFrame, player.castTimer > 0);
      ctx.drawImage(sprite, sx - 16, sy - 18 + bob, 32, 32);

      // Active timed Shield barrier (pixelated ring + rotating sparkles)
      if (player.shieldActive) {
        const blink = player.shieldTimer < 0.7 && Math.floor(animTime * 16) % 2 === 0;
        const alpha = blink ? 0.35 : 0.85;
        ctx.globalAlpha = alpha * 0.22;
        ctx.fillStyle = "#72f2ff";
        ctx.beginPath();
        ctx.arc(sx, sy - 1, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        pulse.drawPixelRing(ctx, sx, sy - 1, 20, "#72f2ff", 2);
        pulse.drawPixelRing(ctx, sx, sy - 1, 16, "#e6fcff", 1);
        ctx.globalAlpha = 1;
      } else if (player.shield) {
        // Passive shield pickup aura
        ctx.globalAlpha = 0.5 + 0.2 * Math.sin(animTime * 8);
        ctx.strokeStyle = "#6ce5ff";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 14, sy - 15, 28, 28);
        ctx.globalAlpha = 1;
      }
    }

    function renderObjectiveArrow(cx, cy) {
      if (mode !== "PLAYING") return;
      let target = null;
      let color = "#6ef7ea";
      let label = "CỔNG";

      if (gateUnlocked) {
        target = gatePos;
        color = "#6ef7ea";
        label = "CỔNG";
      } else {
        let bestDist = Infinity;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.collected || it.type !== "relic") continue;
          const d = Math.hypot(it.x - player.x, it.y - player.y);
          if (d < bestDist) {
            bestDist = d;
            target = it;
            color = "#ffe07d";
            label = "ẤN";
          }
        }
      }

      if (!target) return;
      const tx = target.x - cx;
      const ty = target.y - cy;
      if (tx >= 24 && tx <= CONFIG.VIEW_W - 24 && ty >= 24 && ty <= CONFIG.VIEW_H - 24) {
        return; // Already visible on screen
      }

      const centerX = CONFIG.VIEW_W / 2;
      const centerY = CONFIG.VIEW_H / 2;
      const ang = Math.atan2(ty - centerY, tx - centerX);
      const ax = Math.max(26, Math.min(CONFIG.VIEW_W - 26, centerX + Math.cos(ang) * (CONFIG.VIEW_W * 0.44)));
      const ay = Math.max(26, Math.min(CONFIG.VIEW_H - 26, centerY + Math.sin(ang) * (CONFIG.VIEW_H * 0.42)));

      ctx.save();
      ctx.translate(Math.round(ax), Math.round(ay));
      ctx.fillStyle = "rgba(12, 16, 30, 0.85)";
      ctx.fillRect(-16, -10, 32, 20);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(-16, -10, 32, 20);
      ctx.font = "bold 9px ui-monospace, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = color;
      ctx.fillText(label + " " + (Math.cos(ang) >= 0 ? "►" : "◄"), 0, 3);
      ctx.restore();
    }

    function render() {
      const shakeX = shakeTime > 0 ? (Math.random() - 0.5) * shakeMag * 2 : 0;
      const shakeY = shakeTime > 0 ? (Math.random() - 0.5) * shakeMag * 2 : 0;
      const cx = camX + shakeX;
      const cy = camY + shakeY;

      ctx.imageSmoothingEnabled = false;
      clouds.renderSkyBackdrop(ctx, cx, currentLevel.theme, animTime);
      clouds.renderMidAndShadows(ctx, cx, cy, currentLevel.theme);
      renderTiles(cx, cy);
      renderReturnGate(cx, cy);
      lava.render(ctx, cx, cy, animTime);
      renderItems(cx, cy);
      renderObstacles(cx, cy);
      renderPlayer(cx, cy);
      pulse.render(ctx, cx, cy, player.x, player.y);
      particles.render(ctx, cx, cy);
      clouds.renderForeground(ctx, cx, cy, currentLevel.theme);
      renderObjectiveArrow(cx, cy);
    }

    // Bind UI events
    function bindUI() {
      ui.startPlayBtn.addEventListener("click", () => startNewRun(0));
      ui.startContinueBtn.addEventListener("click", () => {
        const target = Math.max(0, StorageManager.get().unlockedMaps - 1);
        startNewRun(target);
      });
      ui.toggleTouchBtn.addEventListener("click", () => {
        const cur = document.body.getAttribute("data-touch-pad");
        const isCoarseOrSmall = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
        const currentlyVisible = cur === "on" || (cur !== "off" && isCoarseOrSmall);
        const next = currentlyVisible ? "off" : "on";
        document.body.setAttribute("data-touch-pad", next);
        ui.toggleTouchBtn.classList.toggle("toggle-on", next === "on");
      });
      ui.pauseBtn.addEventListener("click", () => {
        if (mode === "PLAYING") setPaused(true);
        else if (mode === "PAUSED") setPaused(false);
      });
      ui.restartBtn.addEventListener("click", () => {
        if (mode === "PREVIEW") exitPreview();
        else restartCurrentMap();
      });
      ui.resumeBtn.addEventListener("click", () => setPaused(false));
      ui.pauseRestartBtn.addEventListener("click", () => restartCurrentMap());
      ui.pauseMenuBtn.addEventListener("click", () => {
        mode = "MENU";
        updateMenuRecords();
        setOverlay("start");
      });
      ui.nextMapBtn.addEventListener("click", () => goToNextMap());
      ui.replayMapBtn.addEventListener("click", () => restartCurrentMap());
      ui.retryBtn.addEventListener("click", () => restartCurrentMap());
      ui.overMenuBtn.addEventListener("click", () => {
        mode = "MENU";
        updateMenuRecords();
        setOverlay("start");
      });
      ui.playAgainBtn.addEventListener("click", () => startNewRun(0));
      ui.vicMenuBtn.addEventListener("click", () => {
        mode = "MENU";
        updateMenuRecords();
        setOverlay("start");
      });
      ui.exitPreviewBtn.addEventListener("click", () => exitPreview());
      ui.mapBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          handleMapButtonClick(Number(btn.getAttribute("data-map")));
        });
      });
    }

    // Fixed-timestep main loop
    let lastTime = 0;
    let acc = 0;
    function loop(now) {
      if (!lastTime) lastTime = now;
      const frameDt = Math.min(CONFIG.MAX_FRAME_DT, (now - lastTime) / 1000);
      lastTime = now;
      acc += frameDt;

      while (acc >= CONFIG.FIXED_DT) {
        update(CONFIG.FIXED_DT);
        acc -= CONFIG.FIXED_DT;
      }
      render();
      requestAnimationFrame(loop);
    }

    function init() {
      PixelSpriteBank.init();
      bindUI();
      loadLevel(0, false);
      updateMenuRecords();
      setOverlay("start");
      requestAnimationFrame(loop);
    }

    return { init };
  })();

  GameEngine.init();
})();
