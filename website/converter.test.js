"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { convert, format } = require("./converter.js");

test("converts common length, mass and data-size values", () => {
  assert.equal(format(convert("Length", "km", "mi", 1)), "0.6213711922");
  assert.equal(format(convert("Mass", "kg", "lb", 1)), "2.204622622");
  assert.equal(convert("Data Size", "GB", "MB", 1), 1024);
  assert.equal(convert("Data Size", "b", "B", 8), 1);
});

test("converts temperatures in both directions and preserves equal units", () => {
  assert.equal(convert("Temperature", "°C", "°F", 0), 32);
  assert.equal(convert("Temperature", "°F", "°C", 32), 0);
  assert.equal(convert("Temperature", "K", "°C", 273.15), 0);
  assert.equal(convert("Temperature", "°C", "°C", 20), 20);
});

test("accepts custom linear units expressed in the category base unit", () => {
  assert.equal(convert("Length", "furlong", "m", 1, { Length: [["Furlong", "furlong", 201.168]] }), 201.168);
});

test("supports conversions for every available category", () => {
  assert.equal(convert("Volume", "L", "mL", 2), 2000);
  assert.equal(format(convert("Speed", "m/s", "km/h", 10)), "36");
  assert.equal(convert("Area", "ha", "m²", 1), 10000);
  assert.equal(convert("Time", "h", "min", 2), 120);
  assert.equal(convert("Pressure", "bar", "kPa", 1), 100);
});

test("rejects non-finite input, invalid units and temperatures below absolute zero", () => {
  assert.throws(() => convert("Length", "m", "km", Infinity), /finite number/);
  assert.throws(() => convert("Length", "unknown", "km", 1), /valid units/);
  assert.throws(() => convert("Temperature", "°C", "K", -274), /absolute zero/);
  assert.throws(() => convert("Unknown", "m", "km", 1), /supported unit category/);
});

test("formats results without unnecessary trailing digits", () => {
  assert.equal(format(12.5), "12.5");
});
