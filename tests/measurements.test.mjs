import test from 'node:test';
import assert from 'node:assert/strict';
import {toMm,extractCandidates,validShaft} from '../domain/measurements.mjs';
test('normalises metric and feet/inches dimensions',()=>{assert.equal(toMm('1.6','m'),1600);assert.equal(toMm('160','cm'),1600);assert.equal(toMm(`5' 6"`,'ft-in'),1676);assert.equal(toMm(`5' 13"`,'ft-in'),null);assert.equal(toMm('abc'),null);assert.equal(toMm(''),null)});
test('finds explicit labelled shaft pairs and preserves page/evidence',()=>{const c=extractCandidates('BEDROOM 4200 x 5000 mm. LIFT CLEAR 1600 x 1500 mm',3);assert.equal(c.length,1);assert.ok(c.some(x=>x.width===1600&&x.depth===1500&&x.page===3&&x.evidence.includes('LIFT')))});
test('finds metric, assumed millimetres and imperial pairs',()=>{assert.equal(extractCandidates('SHAFT: 1.6 x 1.8 m')[0].width,1600);assert.equal(extractCandidates('LIFT 1600 X 1800')[0].width,1600);assert.equal(extractCandidates('LIFT 1600 x 1800')[0].basis,'unit assumed mm');assert.equal(extractCandidates(`ELEVATOR 5' 6" x 6' 0"`)[0].depth,1829)});
test('does not invent a shaft from an unlabelled room or a single dimension',()=>{assert.deepEqual(extractCandidates('BEDROOM 1600 x 1800 mm'),[]);assert.deepEqual(extractCandidates('LIFT width 1600 mm'),[]);assert.deepEqual(extractCandidates('LIFT 50 x 60 mm'),[])});
test('geometry confirmation rejects missing or invalid dimensions',()=>{assert.ok(validShaft(1600,1700));assert.equal(validShaft(null,1700),false);assert.equal(validShaft(100,1700),false);assert.equal(validShaft(1600,8000),false)});
test('standalone inch inputs use inches rather than millimetres',()=>{assert.equal(toMm('60','in'),1524);assert.equal(toMm('66.5','in'),1689)});
