import test from 'node:test'
import { createHash } from 'node:crypto'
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

test('each official video and poster match the delivered story', () => {
  const delivery = [
    ['service-science', '偏見回收站-服科_20261208164502.mp4', 35.0, 32381741, '5ec49d7817bab8210c13f3539d24c4038385c3df64678b20538839d0569478d5'],
    ['economics', '偏見回收站-經濟_20261208183654.mp4', 37.860026, 35971635, '0ddb9732487af4f9990d0adc3079ee7ce7a013cb4b65a2f110d543a9b4ebeacb'],
    ['hss', '偏見回收站-人社_20261208193157.mp4', 40.384, 38393267, 'a09785af619578a30c439837f9edb23cf322e4ca15afee04146cd236a53bfa28'],
    ['cs', '偏見回收站-資工_20261208201405.mp4', 43.669333, 40116938, 'a1e02d048ab31e4cf3b77d07d49a61557b5fe0f19a4a32ddac92df3e3f384651'],
    ['foreign-languages', '偏見回收站-外文_20261210193018.mp4', 40.916667, 38119555, '65221f6c6b641b5bb1952d26b554c2ddbae29cd09ba14ceb28546bd026f0dbe6'],
  ]
  assert.deepEqual(getEnabledStories().map(story => story.id), delivery.map(([id]) => id))
  for (const [id, filename, seconds, bytes, imageHash] of delivery) {
    const story = getStoryById(id)
    assert.equal(decodeURIComponent(new URL(story.videoUrl).pathname), '/' + filename)
    assert.equal(story.durationSeconds, seconds)
    assert.equal(story.bytes, bytes)
    assert.equal(story.assetVersion, '2026-12-10-v1')
    assert.equal(createHash('sha256').update(readFileSync(new URL(story.posterUrl))).digest('hex'), imageHash)
  }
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
  assert.deepEqual(getEnabledStories(), stories.filter(story => story.enabled))
})
