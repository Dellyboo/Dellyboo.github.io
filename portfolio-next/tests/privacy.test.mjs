import assert from 'node:assert/strict';
import {test} from 'node:test';
import {parseCookie,parseConsent,getLang,getTheme} from '../lib/privacy.ts';
test('analytics remains disabled by default',()=>{assert.equal(parseConsent(''),null);assert.equal(parseConsent('portfolio_consent_v2=unknown'),null);});
test('explicit cookie choices and invalid locale are handled',()=>{assert.equal(parseConsent('foo=x; portfolio_consent_v2=analytics'),'analytics');assert.equal(parseConsent('portfolio_consent_v2=essential'),'essential');assert.equal(getLang('portfolio_language=ja'),'ja');assert.equal(getLang('portfolio_language=invalid'),'en');assert.equal(parseCookie('foo=%zz','foo'),null);});

test('theme persists only validated selections and defaults to original dark',()=>{assert.equal(getTheme(''),'dark');assert.equal(getTheme('portfolio_theme=light'),'light');assert.equal(getTheme('portfolio_theme=invalid'),'dark');});
