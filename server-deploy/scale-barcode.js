'use strict';

function decodeScaleBarcode(value) {
  const code = String(value);
  if (!/^20\d{11}$/.test(code)) throw new Error('Format barcode timbangan harus 13 digit dengan awalan 20.');
  const sum = [...code.slice(0, 12)].reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);
  if ((10 - sum % 10) % 10 !== Number(code[12])) throw new Error('Digit pemeriksa barcode timbangan tidak valid.');
  const grams = Number(code.slice(7, 12));
  if (!grams) throw new Error('Berat pada barcode timbangan harus lebih dari nol.');
  return { plu: code.slice(2, 7), qty: grams / 1000 };
}

module.exports = { decodeScaleBarcode };
