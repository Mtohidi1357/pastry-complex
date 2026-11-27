import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from './stock-harness.mjs';
const math=await load('src/features/sales/salesStockMath.ts');
test('stock hint comparison uses exact decimals, with whole-number and zero input',()=>{assert.equal(math.exceedsStock('999999999.999','999999999.998'),true);assert.equal(math.exceedsStock('1','1.000'),false);assert.equal(math.exceedsStock('0','0.000'),false);assert.equal(math.quantityMinor('0.125'),125n);assert.equal(math.quantityMinor('-1'),null);});
