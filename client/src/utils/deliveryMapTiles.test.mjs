import { test } from "node:test";
import assert from "node:assert/strict";
import { mountDeliveryTiles } from "./deliveryMapTiles.js";

function setup() {
  const layers = [], states = [];
  const active = new Set();
  const map = {
    removeLayer: (layer) => active.delete(layer),
    hasLayer: (layer) => active.has(layer),
  };
  const createLayer = (url) => {
    const events = new Map();
    const layer = {
      url,
      on: (event, handler) => events.set(event, handler),
      off: () => events.clear(),
      addTo: () => active.add(layer),
      emit: (event) => events.get(event)?.(),
      handler: (event) => events.get(event),
    };
    layers.push(layer);
    return layer;
  };
  const cleanup = mountDeliveryTiles(map, createLayer, (state) => states.push(state));
  return { layers, states, active, cleanup };
}

test("uses the reachable CARTO source and marks loaded tiles ready", () => {
  const { layers, states, cleanup } = setup();
  try {
    assert.match(layers[0].url, /basemaps.cartocdn.com/);
    layers[0].emit("tileload");
    assert.equal(states.at(-1), "ready");
  } finally { cleanup(); }
});

test("switches to the alternate source when all initial tiles fail", () => {
  const { layers, states, active, cleanup } = setup();
  try {
    const lateSuccess = layers[0].handler("tileload");
    layers[0].emit("tileerror");
    layers[0].emit("load");
    assert.equal(layers.length, 2);
    assert.match(layers[1].url, /arcgisonline.com/);
    assert.equal(active.has(layers[0]), false);
    lateSuccess();
    assert.equal(states.at(-1), "loading");
    layers[1].emit("tileload");
    assert.equal(states.at(-1), "ready");
  } finally { cleanup(); }
});

test("reports an error only after both sources fail and cleans up for reopening", () => {
  const { layers, states, active, cleanup } = setup();
  layers[0].emit("tileerror");
  layers[0].emit("load");
  layers[1].emit("tileerror");
  layers[1].emit("load");
  assert.equal(states.at(-1), "error");
  assert.equal(active.size, 0);
  cleanup();
  const reopened = setup();
  reopened.layers[0].emit("tileload");
  assert.equal(reopened.states.at(-1), "ready");
  reopened.cleanup();
});

test("ignores late events after unmount", () => {
  const { layers, states, active, cleanup } = setup();
  const lateSuccess = layers[0].handler("tileload");
  cleanup();
  lateSuccess();
  assert.deepEqual(states, ["loading"]);
  assert.equal(active.size, 0);
});
