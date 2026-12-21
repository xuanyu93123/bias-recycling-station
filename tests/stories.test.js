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
    ['service-science', 'service-science-v2-d605a91162c5.mp4', 50.021333, 65383835, 'f89ea1c14257b743edd62b6fb8931c68e5eb45515168acb500d511bb07bf75af'],
    ['economics', 'economics-v2-7d08c65f68ba.mp4', 44.708333, 7882247, '1456abafaabb83179068d13365271e33b128ce6cb2c4b9c33f8e000e08903756'],
    ['hss', 'hss-v2-bf1be7ee5583.mp4', 45.05, 13132503, 'e7a2e69ca9d21fa718530961543a4526e2ec14998ed22595c3cd2e321d075ac7'],
    ['cs', 'cs-v2-8ab414eca9c6.mp4', 58.0, 8553057, '3b305670ba37d59586a4c6a08c384470942b26fdbde2a4861799855d927b1eda'],
    ['foreign-languages', 'foreign-languages-v2-4c1311cb5443.mp4', 50.037, 11708053, 'e08b290b05b30382dc44afb833c34a4151e45446c2c88f615bc7a1aa7e72547e'],
  ]
  assert.deepEqual(getEnabledStories().map(story => story.id), delivery.map(([id]) => id))
  for (const [id, filename, seconds, bytes, imageHash] of delivery) {
    const story = getStoryById(id)
    assert.equal(decodeURIComponent(new URL(story.videoUrl).pathname), '/' + filename)
    assert.equal(story.durationSeconds, seconds)
    assert.equal(story.bytes, bytes)
    assert.equal(story.assetVersion, 'v2')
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
