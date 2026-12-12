import assert from 'node:assert/strict'
import test from 'node:test'
import { getProjectCategory, projectCategories } from '../src/lib/project-categories.js'

test('the catalog uses the saved category regardless of the project name', () => {
  assert.equal(getProjectCategory({ name_zh: 'Ocula', category: 'security' }), 'security')
  assert.equal(getProjectCategory({ name_en: 'Ocula', category: 'development' }), 'development')
  assert.equal(getProjectCategory({ name_zh: '新名称', category: 'security' }), 'security')
  assert.equal(getProjectCategory({ name_en: 'DataMesh', category: 'other' }), 'other')
})

test('missing or unknown categories fall back to other works', () => {
  assert.equal(getProjectCategory({ name_en: 'Qingwen' }), 'other')
  assert.equal(getProjectCategory({ category: 'unknown' }), 'other')
  assert.equal(getProjectCategory({}), 'other')
  assert.ok(projectCategories.every(category => category.zh && category.en))
  assert.equal(new Set(projectCategories.map(category => category.id)).size, projectCategories.length)
})
