const test = require('node:test')
const assert = require('node:assert/strict')
const fold = require('./fold')

test('keeps order, merges chains and removes duplicate rows', () => {
  assert.deepEqual(fold('# migration\r\n/a\t/b\r\n/b /c\n/d /b\n/a /b'), {
    rules: ['/a\t/c', '/b\t/c', '/d\t/c'], duplicates: 1, shortened: 2, errors: []
  })
})

test('reports each cycle once, excluding upstream rows', () => {
  const result = fold('/x /a\n/a /b\n/b /a\n/y /x\n/z /z\n/good /ok')
  assert.deepEqual(result.rules, [])
  assert.equal(result.errors.length, 2)
  assert.match(result.errors[0], /2, 3/)
  assert.match(result.errors[1], /5/)
})

test('blocks conflicting targets', () => {
  assert.match(fold('/a /b\n\n/a /c').errors[0], /1, 3/)
})

test('rejects unsupported syntax', () => {
  for (const row of ['/a', '/a /b /c', '/a //host', '/a /b?a', 'https://x /b', '/a /b#c']) {
    assert.equal(fold(row).errors.length, 1)
  }
})

test('preserves case, Unicode and trailing slashes', () => {
  assert.deepEqual(fold('/A /a\n/a/ /тест').rules, ['/A\t/a', '/a/\t/тест'])
})

test('resolves deep chains without recursion', () => {
  const input = Array.from({length: 50000}, (_, i) => '/' + i + ' /' + (i + 1))
  assert.equal(fold(input.join('\n')).rules[0], '/0\t/50000')
})
