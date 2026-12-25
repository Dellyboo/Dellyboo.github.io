import assert from 'node:assert/strict';
import {test} from 'node:test';
import {parseCookie,parseConsent,getLang} from '../lib/privacy.ts';
test('analytics remains disabled by default',()=>{assert.equal(parseConsent(''),null);assert.equal(parseConsent('portfolio_consent_v2=unknown'),null);});
test('explicit cookie choices and invalid locale are handled',()=>{assert.equal(parseConsent('foo=x; portfolio_consent_v2=analytics'),'analytics');assert.equal(parseConsent('portfolio_consent_v2=essential'),'essential');assert.equal(getLang('portfolio_language=ja'),'ja');assert.equal(getLang('portfolio_language=invalid'),'en');assert.equal(parseCookie('foo=%zz','foo'),null);});
