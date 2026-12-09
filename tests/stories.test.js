import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stories, getStoryById, getEnabledStories } from '../src/config/stories.js'

const spec = readFileSync(new URL('../docs/spec.md', import.meta.url), 'utf8')
const normalize = value => value.replace(/\s/g, '')

test('the five stable IDs, order, full department names, students and titles match spec §5.2', () => {
  const rows = [...spec.matchAll(/^\| (\d{2}) \| `([^`]+)` \| ([^|]+) \| ([^|]+) \| ([^|]+) \|/gm)]
  assert.equal(rows.length, 5)
  assert.equal(stories.length, 5)
  assert.equal(new Set(stories.map(story => story.id)).size, 5)
  rows.forEach(([, order, id, department, student, title], index) => {
    const story = stories[index]
    const [name, year] = student.trim().split('｜')
    assert.deepEqual(
      [story.order, story.id, story.departmentName, story.studentName, story.studentYear, story.title],
      [Number(order), id, department.trim(), name, year, title.trim()],
    )
    assert.equal(story.studentLabel, `${name}｜${year}`)
  })
})

test('every introduction matches spec §5.2.1 and cover line breaks preserve all content', () => {
  const section = spec.split('#### 5.2.1')[1].split('#### 5.2.2')[0]
  const descriptions = [...section.matchAll(/\*\*\d{2} [^\n]+\*\*\r?\n\r?\n([\s\S]*?)(?=\r?\n\r?\n\*\*|$)/g)]
  assert.equal(descriptions.length, 5)
  stories.forEach((story, index) => {
    assert.equal(normalize(story.description), normalize(descriptions[index][1]))
    assert.equal(normalize(story.coverDepartment), normalize(story.departmentName))
    assert.equal(normalize(story.coverTitle), normalize(story.title))
  })
})

test('missing official media stays null and unpublished; script estimates never become actual durations', () => {
  for (const story of stories) {
    assert.equal(story.scriptDurationSeconds, 58)
    for (const field of ['posterUrl', 'videoUrl', 'assetVersion', 'durationSeconds', 'bytes']) {
      assert.equal(story[field], null, `${story.id}.${field} is awaiting DEV-12 delivery`)
    }
    assert.equal(story.enabled, false)
  }
  assert.deepEqual(getEnabledStories(), [])
})

test('lookup returns the same immutable story and never substitutes an unknown ID', () => {
  for (const story of stories) assert.equal(getStoryById(story.id), story)
  for (const id of ['unknown', '', 'CS', 'toString', undefined, null, 1]) {
    assert.equal(getStoryById(id), undefined)
  }
  assert.throws(() => { stories[0].enabled = true }, TypeError)
  assert.throws(() => { stories.reverse() }, TypeError)
  const enabled = getEnabledStories()
  enabled.push(stories[0])
  assert.deepEqual(getEnabledStories(), [])
})
