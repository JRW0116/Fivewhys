import {test} from 'node:test';import assert from 'node:assert/strict';import {validateAnalysis} from '../netlify/functions/analyses.mjs';
test('accepts a five whys worksheet',()=>assert.equal(validateAnalysis({analysisTitle:'Test',why1:'Example',actions:[{action:'Fix',owner:'A',dueDate:''}]}),true));
test('rejects injected keys and malformed actions',()=>{assert.equal(validateAnalysis({actions:[],owner_id:'other'}),false);assert.equal(validateAnalysis({actions:[{action:{}}]}),false);});
