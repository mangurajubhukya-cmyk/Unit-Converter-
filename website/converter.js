(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.UnitConverter = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const categories = {
    Length: {
      base: "meter",
      units: [
        ["Millimeter", "mm", 0.001], ["Centimeter", "cm", 0.01], ["Meter", "m", 1],
        ["Kilometer", "km", 1000], ["Inch", "in", 0.0254], ["Foot", "ft", 0.3048],
        ["Yard", "yd", 0.9144], ["Mile", "mi", 1609.344]
      ]
    },
    Mass: {
      base: "kilogram",
      units: [
        ["Milligram", "mg", 0.000001], ["Gram", "g", 0.001], ["Kilogram", "kg", 1],
        ["Tonne", "t", 1000], ["Ounce", "oz", 0.028349523125], ["Pound", "lb", 0.45359237]
      ]
    },
    Temperature: {
      units: [["Celsius", "°C"], ["Fahrenheit", "°F"], ["Kelvin", "K"]]
    },
    Volume: {
      base: "liter",
      units: [
        ["Milliliter", "mL", 0.001], ["Liter", "L", 1], ["Cubic meter", "m³", 1000],
        ["Teaspoon (US)", "tsp", 0.00492892159375], ["Tablespoon (US)", "tbsp", 0.01478676478125],
        ["Fluid ounce (US)", "fl oz", 0.0295735295625], ["Cup (US)", "cup", 0.2365882365],
        ["Pint (US)", "pt", 0.473176473], ["Quart (US)", "qt", 0.946352946], ["Gallon (US)", "gal", 3.785411784]
      ]
    },
    Speed: {
      base: "meter per second",
      units: [
        ["Meter per second", "m/s", 1], ["Kilometer per hour", "km/h", 1 / 3.6],
        ["Mile per hour", "mph", 0.44704], ["Knot", "kn", 0.5144444444], ["Foot per second", "ft/s", 0.3048]
      ]
    },
    "Data Size": {
      base: "byte",
      units: [
        ["Bit", "b", 0.125], ["Byte", "B", 1], ["Kilobyte", "KB", 1024],
        ["Megabyte", "MB", 1024 ** 2], ["Gigabyte", "GB", 1024 ** 3], ["Terabyte", "TB", 1024 ** 4]
      ]
    },
    Area: {
      base: "square meter",
      units: [
        ["Square millimeter", "mm²", 0.000001], ["Square centimeter", "cm²", 0.0001],
        ["Square meter", "m²", 1], ["Square kilometer", "km²", 1000000],
        ["Hectare", "ha", 10000], ["Acre", "ac", 4046.8564224], ["Square mile", "mi²", 2589988.110336]
      ]
    },
    Time: {
      base: "second",
      units: [
        ["Millisecond", "ms", 0.001], ["Second", "s", 1], ["Minute", "min", 60],
        ["Hour", "h", 3600], ["Day", "d", 86400], ["Week", "wk", 604800], ["Year", "yr", 31557600]
      ]
    },
    Pressure: {
      base: "pascal",
      units: [
        ["Pascal", "Pa", 1], ["Kilopascal", "kPa", 1000], ["Bar", "bar", 100000],
        ["Atmosphere", "atm", 101325], ["Pound per square inch", "psi", 6894.75729],
        ["Torr", "Torr", 133.3223684]
      ]
    }
  };

  function convert(category, fromSymbol, toSymbol, value, customUnits) {
    const definition = categories[category];
    if (!definition) throw new RangeError("Choose a supported unit category.");
    if (!Number.isFinite(value)) throw new RangeError("Enter a finite number.");

    const units = definition.units.concat((customUnits && customUnits[category]) || []);
    const from = units.find((unit) => unit[1] === fromSymbol);
    const to = units.find((unit) => unit[1] === toSymbol);
    if (!from || !to) throw new RangeError("Choose valid units for this category.");

    let result;
    if (category === "Temperature") {
      const toCelsius = {
        "°C": (number) => number,
        "°F": (number) => (number - 32) * 5 / 9,
        K: (number) => number - 273.15
      };
      const fromCelsius = {
        "°C": (number) => number,
        "°F": (number) => number * 9 / 5 + 32,
        K: (number) => number + 273.15
      };
      const celsius = toCelsius[fromSymbol](value);
      if (celsius < -273.15) throw new RangeError("Temperature cannot be below absolute zero.");
      result = fromCelsius[toSymbol](celsius);
    } else {
      result = value * from[2] / to[2];
    }

    if (!Number.isFinite(result)) throw new RangeError("The converted value is outside the supported range.");
    return Object.is(result, -0) ? 0 : result;
  }

  function format(value) {
    return new Intl.NumberFormat("en-US", { maximumSignificantDigits: 10 }).format(value);
  }

  return { categories, convert, format };
});
