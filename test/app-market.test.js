import test from 'node:test'
import assert from 'node:assert/strict'
import { marketApps, featured, selectApps } from '../src/lib/app-market.js'

const mobile = { id: 2, name_en: 'Library', project_type: 'mobile', mobile_url: 'https://tbtparent.me/app-portfolio/library' }
const survey = { id: 15, name_en: 'Qingwen', name_zh: '轻问', pc_url: 'https://tbtparent.me/surveys' }

test('H5, QR-only and desktop products keep their distinct destinations', () => {
  const apps = marketApps([mobile, { id: 14, demo_qr_url: '/code.png', pc_url: 'https://example.com/docs' }, survey], 'zh')
  assert.equal(apps.find(a => a.id === 2).mode, 'phone')
  assert.equal(apps.find(a => a.id === 14).mode, 'external')
  assert.equal(apps.find(a => a.id === 14).mobileQrUrl, '/code.png')
  assert.equal(apps.find(a => a.id === 15).mode, 'web')
  assert.equal(apps.length, 3)
})

test('untrusted destinations cannot enter the workbench and archived apps stay hidden', () => {
  const apps = marketApps([{...mobile, mobile_url:'https://tbtparent.me.example.org/app'}, {...survey, deadline_zh:'已下架'}, {id: 9, pc_url:'javascript:void(0)'}], 'en')
  assert.equal(apps.find(a => a.id === 2).mode, 'external')
  assert.ok(!apps.some(a => a.id === 15))
  assert.equal(apps.find(a => a.id === 9).url, '')
})

test('the market filters localized items and respects recency and project order', () => {
  const apps = marketApps([{id: 21, name_en:'Ocula', category:'security'}, {id: 22, name_en:'ant-eyes', category:'security'}, survey], 'zh')
  assert.deepEqual(selectApps(apps,'security').map(a=>a.id), [21,22])
  assert.deepEqual(selectApps(apps,'recent','',['22','21','999']).map(a=>a.id), [22,21])
  assert.equal(selectApps(apps,'all','轻问')[0].id, 15)
  assert.deepEqual(selectApps(apps,'all','图片压缩'), [])
})

test('a QR attachment takes precedence without replacing the interactive H5 destination', () => {
  const [app] = marketApps([{ ...mobile, demo_qr_url: '/saved.png', pc_url: 'https://example.com/desktop' }], 'zh')
  assert.equal(app.mode, 'phone')
  assert.equal(app.url, mobile.mobile_url)
  assert.equal(app.pcUrl, 'https://example.com/desktop')
  assert.equal(app.mobileQrUrl, '/saved.png')
})

test('installers and QR-only entries do not get an empty phone frame', () => {
  const [apk, qrOnly] = marketApps([
    { ...mobile, mobile_url: 'https://tbtparent.me/download/app.apk?v=1' },
    { id: 30, name_en: 'Mini program', demo_qr_url: '/mini.png' },
  ], 'zh')
  assert.equal(apk.mode, 'external')
  assert.equal(qrOnly.url, '')
  assert.equal(qrOnly.mobileQrUrl, '/mini.png')
})

test('individual mobile services have their own detail, workbench, search and QR destinations', () => {
  const slugs = ['library', 'quiz', 'green-points', 'coupon', 'enrollment', 'policy-match', 'city-coupon', 'home-service', 'mahjong', 'smart-community', 'first-aid', 'rental', 'dance-studio', 'pet-service', 'sports', 'canteen', 'car-care', 'ai-quote', 'haian-food', 'haian-tour']
  const rows = slugs.map((slug, i) => ({
    id: 23 + i, category: 'mobile', name_en: slug, name_zh: i === 1 ? '通用答题' : slug,
    mobile_url: 'https://tbtparent.me/app-portfolio/' + slug,
  }))
  const apps = marketApps([{ id: 2, name_en: 'app-portfolio' }, ...rows], 'zh')
  assert.deepEqual(apps.map(app => app.slug), slugs)
  const more = selectApps(apps, 'all').filter(app => !featured.includes(app.slug))
  assert.deepEqual(more.map(app => app.slug), ['coupon', 'policy-match', 'city-coupon', 'home-service', 'mahjong', 'smart-community', 'first-aid', 'rental', 'dance-studio', 'pet-service', 'sports', 'canteen', 'car-care', 'ai-quote', 'haian-food', 'haian-tour'])
  assert.deepEqual(selectApps(apps, 'mobile', '答题').map(a => a.key), ['24'])
  assert.deepEqual(selectApps(apps, 'favorites', '', ['2', '24', 'image-compressor']).map(a => a.key), ['24'])
  for (const [i, app] of apps.entries()) {
    assert.equal(app.mode, 'phone')
    assert.equal(app.url, rows[i].mobile_url)
    assert.equal(app.mobile_url, app.url)
    assert.equal(app.detail, '/projects/' + rows[i].id)
    assert.equal(app.mobileQrUrl, '')
  }
})

test('device counts follow actual entrances without product homepage fallbacks', () => {
  const apps = marketApps([survey, mobile,
    { id: 3, name_en: 'Documentation', pc_url: 'https://example.org/docs', demo_qr_url: '/code.png' },
    { id: 4, name_en: 'Mini', demo_qr_url: '/mini.png' },
    { id: 5, name_en: 'Both', pc_url: 'https://example.org/pc', mobile_url: 'https://example.org/mobile' },
    { id: 6, name_en: 'custom_wechat_app' },
    { id: 7, name_en: 'DataMesh', project_type: 'pc' },
  ], 'zh')
  assert.deepEqual(selectApps(apps, 'desktop').map(a => a.id), [15, 3, 5])
  assert.deepEqual(selectApps(apps, 'mobile').map(a => a.id), [2, 4, 5])
  assert.deepEqual(selectApps(apps, 'desktop', '问').map(a => a.id), [15])
  assert.deepEqual(selectApps(apps, 'all').filter(a => !a.pcUrl && !a.mobileUrl && !a.mobileQrUrl).map(a => a.id), [6, 7])
  assert.equal(apps.find(a => a.id === 6).url, '')
  assert.equal(apps.find(a => a.id === 7).url, '')
})
