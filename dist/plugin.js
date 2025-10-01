var N = Object.defineProperty, R = (t, e, n) => e in t ? N(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : t[e] = n, y = (t, e, n) => (R(t, typeof e != "symbol" ? e + "" : e, n), n), w = (t, e, n) => new Promise((r, s) => {
  var a = (g) => {
    try {
      i(n.next(g));
    } catch (m) {
      s(m);
    }
  }, c = (g) => {
    try {
      i(n.throw(g));
    } catch (m) {
      s(m);
    }
  }, i = (g) => g.done ? r(g.value) : Promise.resolve(g.value).then(a, c);
  i((n = n.apply(t, e)).next());
}), h;
((t) => {
  const e = /* @__PURE__ */ new Map();
  function n(s, a) {
    var c;
    return (c = e.get(s)) == null ? void 0 : c.get(a);
  }
  t.getDelegate = n;
  function r(s, a, c) {
    e.has(s) || e.set(s, /* @__PURE__ */ new Map());
    const i = e.get(s);
    i.has(a) || i.set(a, c);
  }
  t.register = r;
})(h || (h = {}));
const f = class {
  constructor(t, e) {
    this.name = t, this.definitions = e;
  }
  static get current() {
    return f.currentSide;
  }
  static set current(t) {
    if (f.currentSide != null)
      throw new Error("Logical side can be declared only once.");
    f.currentSide = t;
  }
  static register(t) {
    return this.sides.set(t.getName(), t), t;
  }
  static byName(t) {
    return this.sides.get(t);
  }
  getName() {
    return this.name;
  }
  beginListening(t, e) {
    const n = (r) => {
      var s, a, c;
      if (this.definitions.shouldHandle != null && !this.definitions.shouldHandle(r))
        return;
      const i = (c = (a = (s = this.definitions).messageGetter) == null ? void 0 : a.call(s, r)) != null ? c : r;
      if (i.type !== "response") {
        const g = t == null ? void 0 : t.byName(
          i.type
        );
        if (g == null)
          t != null && console.warn("Unknown message received ->", i.type);
        else {
          const m = f.byName(i.from), l = g.handle(i.payload, m);
          if (l !== void 0) {
            const L = (A) => {
              const T = f.current, v = h.getDelegate(T, m);
              v == null || v({
                from: f.current.getName(),
                type: "response",
                requestId: i.requestId,
                payload: A
              });
            };
            typeof (l == null ? void 0 : l.then) == "function" ? l.then(L) : L(l);
          }
        }
      }
      e != null && e(i) && this.definitions.detachListener(n);
    };
    this.definitions.attachListener(n);
  }
};
let u = f;
y(u, "currentSide"), /* ------------------------ */
y(u, "sides", /* @__PURE__ */ new Map());
function _() {
  const t = new Array(36);
  for (let e = 0; e < 36; e++)
    t[e] = Math.floor(Math.random() * 16);
  return t[14] = 4, t[19] = t[19] &= ~(1 << 2), t[19] = t[19] |= 1 << 3, t[8] = t[13] = t[18] = t[23] = "-", t.map((e) => e.toString(16)).join("");
}
class I {
  constructor(e) {
    this.name = e;
  }
  getName() {
    return this.name;
  }
  createTransportMessage(e) {
    const n = u.current;
    return {
      requestId: _(),
      type: this.getName(),
      from: n.getName(),
      payload: e
    };
  }
  sendTransportMessage(e) {
    const n = u.current, r = this.receivingSide(), s = h.getDelegate(n, r);
    if (!s)
      throw new Error(
        `Transportation from ${n.getName()} to ${r.getName()} is not supported.`
      );
    return s(e), e;
  }
  send(e) {
    const n = this.createTransportMessage(e);
    return this.sendTransportMessage(n);
  }
  request(e) {
    return w(this, null, function* () {
      const n = this.createTransportMessage(e), r = new Promise((s) => {
        u.current.beginListening(null, (a) => a.requestId === n.requestId ? (s(a.payload), !0) : !1);
      });
      return this.sendTransportMessage(n), r;
    });
  }
}
class b {
  constructor() {
    y(this, "registry", /* @__PURE__ */ new Map());
  }
  byName(e) {
    return this.registry.get(e);
  }
  register(e) {
    return this.registry.set(e.getName(), e), e;
  }
}
function S(t) {
  return (e) => {
    u.current = e, e.beginListening(t.messagesRegistry), t.initTransports(h.register);
  };
}
var d;
((t) => {
  t.PLUGIN = u.register(
    new u("Plugin", {
      attachListener: (e) => figma.ui.on("message", e),
      detachListener: (e) => figma.ui.off("message", e)
    })
  ), t.UI = u.register(
    new u("UI", {
      shouldHandle: (e) => {
        var n;
        return ((n = e.data) == null ? void 0 : n.pluginId) != null;
      },
      messageGetter: (e) => e.data.pluginMessage,
      attachListener: (e) => window.addEventListener("message", e),
      detachListener: (e) => window.removeEventListener("message", e)
    })
  );
})(d || (d = {}));
class x extends I {
  receivingSide() {
    return d.PLUGIN;
  }
  handle(e, n) {
    if (figma.editorType === "figma") {
      const r = figma.createRectangle();
      r.x = 0, r.y = 0, r.name = "Plugin Rectangle # " + Math.floor(Math.random() * 9999), r.fills = [
        {
          type: "SOLID",
          color: {
            r: Math.random(),
            g: Math.random(),
            b: Math.random()
          }
        }
      ], r.resize(e.width, e.height), figma.currentPage.appendChild(r), figma.viewport.scrollAndZoomIntoView([r]), figma.closePlugin();
    }
  }
}
class P extends I {
  constructor(e) {
    super("hello-" + e.getName()), this.side = e;
  }
  receivingSide() {
    return this.side;
  }
  handle(e, n) {
    console.log(`${n.getName()} said "${e.text}"`);
  }
}
class G extends I {
  receivingSide() {
    return d.PLUGIN;
  }
  handle(e, n) {
    return console.log(n.getName(), "has pinged us!"), `Pong, ${n.getName()}!`;
  }
}
var o;
((t) => {
  t.registry = new b(), t.PING = t.registry.register(new G("ping")), t.HELLO_PLUGIN = t.registry.register(
    new P(d.PLUGIN)
  ), t.HELLO_UI = t.registry.register(new P(d.UI)), t.CREATE_RECT = t.registry.register(
    new x("create-rect")
  );
})(o || (o = {}));
const H = S({
  messagesRegistry: o.registry,
  initTransports: function(t) {
    t(d.PLUGIN, d.UI, (e) => {
      figma.ui.postMessage(e);
    }), t(d.UI, d.PLUGIN, (e) => {
      parent.postMessage({ pluginMessage: e }, "*");
    });
  }
}), E = 420, M = 600;
function U(t) {
  return t && t.type === "FRAME" && t.parent === figma.currentPage;
}
function p() {
  return figma.currentPage.children.filter(U).filter((n) => {
    const r = Math.abs(n.x - Math.round(n.x)) > 1e-6, s = Math.abs(n.y - Math.round(n.y)) > 1e-6;
    return r || s;
  }).map((n) => ({
    id: n.id,
    name: n.name,
    x: n.x,
    y: n.y
  }));
}
async function q() {
  var t, e, n, r, s;
  H(d.PLUGIN), figma.editorType === "figma" ? figma.showUI(__html__, {
    width: E,
    height: M,
    title: "Aligno - Frame Alignment Tool"
  }) : figma.editorType === "figjam" && figma.showUI(__html__, {
    width: E,
    height: M,
    title: "Aligno - FigJam Edition"
  }), console.log("Bootstrapped @", u.current.getName()), (t = o == null ? void 0 : o.ANALYZE_FRAMES) == null || t.onRequest(() => ({ frames: p() })), (e = o == null ? void 0 : o.HIGHLIGHT_FRAME) == null || e.onRequest(({ id: a }) => {
    const c = figma.getNodeById(a);
    return c && c.type !== "DOCUMENT" ? (figma.currentPage.selection = [c], figma.viewport.scrollAndZoomIntoView([c]), { success: !0 }) : { success: !1 };
  }), (n = o == null ? void 0 : o.RENAME_FRAME) == null || n.onRequest(({ id: a, newName: c }) => {
    const i = figma.getNodeById(a);
    return i && i.type === "FRAME" ? (i.name = c || i.name, { frames: p(), success: !0 }) : { success: !1 };
  }), (r = o == null ? void 0 : o.SNAP_FRAMES) == null || r.onRequest(({ ids: a }) => {
    const c = Array.isArray(a) ? a : [];
    let i = 0;
    for (const m of c) {
      const l = figma.getNodeById(m);
      l && l.type === "FRAME" && U(l) && (l.x = Math.round(l.x), l.y = Math.round(l.y), i++);
    }
    return figma.notify(`✨ Snapped ${i} frame${i === 1 ? "" : "s"} into alignment!`), { frames: p(), snappedCount: i };
  }), (s = o == null ? void 0 : o.CLOSE_PLUGIN) == null || s.onRequest(() => (figma.closePlugin(), { success: !0 })), o.HELLO_UI.send({ text: "Hey there, UI! Plugin initialized." });
}
q().catch((t) => {
  console.error("Plugin error:", t), figma.notify("⚠️ Aligno encountered an error. Check console."), figma.closePlugin();
});
