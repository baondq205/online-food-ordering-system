import { test } from "node:test";
import assert from "node:assert/strict";
import { toCoordinate, getRouteEndpoints, getRouteCoordinates } from "./deliveryCoordinates.js";

test("accepts numeric API coordinates and zero without inventing missing positions", () => {
  assert.deepEqual(toCoordinate("10.75", "106.65"), [10.75, 106.65]);
  assert.deepEqual(toCoordinate(0, 0), [0, 0]);
  for (const lat of [null, undefined, "", " ", false, "invalid", 106, Infinity]) {
    assert.equal(toCoordinate(lat, 106.65), null);
  }
  assert.equal(toCoordinate(10, 181), null);
});

test("routes the driver to restaurant before pickup and to recipient after pickup", () => {
  const restaurant = [10, 106], recipient = [11, 107], driver = [12, 108];
  assert.deepEqual(getRouteEndpoints(restaurant, recipient, driver, "PREPARING"), [driver, restaurant]);
  assert.deepEqual(getRouteEndpoints(restaurant, recipient, driver, "DELIVERING"), [driver, recipient]);
  assert.deepEqual(getRouteEndpoints(restaurant, recipient, null, "DELIVERING"), [null, recipient]);
  assert.deepEqual(getRouteEndpoints(restaurant, recipient, null, "CONFIRMED"), [restaurant, recipient]);
});

test("converts GeoJSON longitude/latitude into application latitude/longitude", () => {
  assert.deepEqual(getRouteCoordinates({ type: "LineString", coordinates: [[106.6, 10.7], [106.7, 10.8]] }), [[10.7, 106.6], [10.8, 106.7]]);
  assert.deepEqual(getRouteCoordinates(null), []);
  assert.deepEqual(getRouteCoordinates({ type: "LineString", coordinates: [null, [106, 10]] }), []);
  assert.deepEqual(getRouteCoordinates({ type: "LineString", coordinates: [[106, 99], [106, 10]] }), []);
});
