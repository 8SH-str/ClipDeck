const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../model.js')
const { newPost, match, sync, validate, tags, caption, dateKey, safeLink } = ClipModel
test('tags accept mixed spreadsheet delimiters without duplicates', () => {
  assert.deepEqual(tags('影像；湖面;#影像，＃旅行'), ['影像', '湖面', '旅行'])
})
const work = () => ({
  name: '湖光',
  filename: 'Lake.mp4',
  platforms: {
    bili: { ...newPost('风景'), tags: ['影像', '湖面'] },
    douyin: newPost('旅行'),
    ks: { ...newPost('不动'), status: 'ready' },
    red: { ...newPost('游记'), status: 'published' },
  },
})
test('filter status and search within the same platform', () => {
  const r = work()
  assert.ok(match(r, 'ready', '', 'lake'))
  assert.ok(match(r, 'draft', 'bili', '湖面'))
  assert.ok(!match(r, 'published', 'ks', ''))
  assert.ok(!match(r, 'draft', 'douyin', '湖面'))
})
test('copy text only to drafts, keeping each schedule and independent arrays', () => {
  const r = work()
  r.platforms.douyin.schedule = '2027-01-01T16:00'
  assert.equal(sync(r, 'bili'), 1)
  r.platforms.bili.tags.push('later')
  assert.deepEqual(r.platforms.douyin.tags, ['影像', '湖面'])
  assert.equal(r.platforms.douyin.schedule, '2027-01-01T16:00')
  assert.equal(r.platforms.ks.title, '不动')
  assert.equal(r.platforms.red.title, '游记')
})
test('normalize hashtags and keep line breaks', () => {
  const p = { ...newPost('湖上'), description: 'a\nb', tags: tags('湖泊，湖泊  #秋天、＃云') }
  assert.equal(caption(p), '湖上\n\na\nb\n\n#湖泊 #秋天 #云')
})
test('reject unsafe or ambiguous post links and incomplete drafts', () => {
  assert.ok(safeLink('https://example.org/video?id=123'))
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,hi',
    '//example.org',
    'https://a:b@example.org',
  ])
    assert.ok(!safeLink(url))
  const r = work()
  validate(r)
  r.platforms.red.title = ' '
  assert.throws(() => validate(r), /小红书/)
  assert.throws(() => validate({ ...r, platforms: {} }), /至少/)
})
test('calendar dates use local time at midnight', () => {
  assert.equal(dateKey(new Date(2026, 0, 2, 0, 1)), '2026-01-02')
})

test('find a published link only under its matching platform and status', () => {
  const r = work()
  r.platforms.red.url = 'https://example.com/post/ABC123'
  assert.ok(match(r, 'published', 'red', ' abc123 '))
  assert.ok(!match(r, '', 'bili', 'abc123'))
  assert.ok(!match(r, 'draft', '', 'abc123'))
})
test('multi-term queries can span fields but never mix platform posts', () => {
  const r = work()
  assert.ok(match(r, 'draft', '', ' ＬＡＫＥ　湖面  风景 '))
  assert.ok(!match(r, '', '', '旅行 湖面'))
  assert.ok(!match(r, 'ready', '', '湖面'))
  assert.ok(match(r, 'published', 'red', '   '))
})

test('status-only filtering skips captions and multi-term searches read each caption once', () => {
  const r = work()
  let reads = 0
  Object.defineProperty(r.platforms.bili, 'description', {
    get() { reads++; return '冬日 日出' },
  })
  assert.ok(match(r, 'draft', 'bili', ' '))
  assert.equal(reads, 0)
  assert.ok(match(r, '', 'bili', '湖面 冬日 日出 冬日'))
  assert.equal(reads, 1)
})

test('platform aliases match whole terms within the selected post', () => {
  const r = work()
  assert.ok(match(r, 'draft', '', 'Ｂ站 湖面'))
  assert.ok(match(r, 'published', '', 'XHS 游记'))
  assert.ok(match(r, '', '', 'Douyin 旅行'))
  assert.ok(match(r, '', '', 'Kuaishou 不动'))
  assert.ok(!match(r, '', '', 'B站 旅行'))
  assert.ok(!match(r, '', 'red', 'xh'))
})

test('search combines planned date, time and status within one platform', () => {
  const r = work()
  r.platforms.ks.schedule = '2027-01-02T09:30'
  assert.ok(match(r, '', '', '快手 待发布 ２０２７-０１-０２ 09:30'))
  assert.ok(!match(r, '', '', '草稿 2027-01-02'))
  assert.ok(!match(r, '', 'red', '09:30'))
})

test('reject malformed pasted links before URL silently repairs them', () => {
  for (const url of ['https:example.org', 'https:///example.org', 'https:\\example.org', 'https://exa\nmple.org'])
    assert.equal(safeLink(url), false, url)
  assert.ok(safeLink(' HTTPS://example.org/中文 '))
  const r = work()
  r.platforms.ks.url = 'http:/example.org'
  assert.throws(() => validate(r), /快手/)
})
