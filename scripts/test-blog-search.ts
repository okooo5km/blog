import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  blogHref,
  categoryName,
  type Filters,
  type SearchPost,
  searchPosts,
} from '../lib/blog-search'

void test('生活与思考有英文默认名，优先使用编辑指定的分类名', () => {
  assert.equal(categoryName('生活与思考'), 'Life and reflections')
  assert.equal(categoryName('生活与思考', 'Journal'), 'Journal')
})

const posts: SearchPost[] = [
  { _id: 'code', title: '示例', categories: ['笔记'], tags: ['C++'], views: 0 },
  { _id: 'body', title: 'Mail 客户端', categories: ['产品'], views: 0 },
  {
    _id: 'intro',
    title: '工具',
    categories: ['工具'],
    description: 'AI 图片压缩',
    views: 0,
  },
  {
    _id: 'tag',
    title: '应用',
    categories: ['产品', '笔记'],
    tags: ['Zipic', '图片压缩'],
    views: 0,
  },
  {
    _id: 'title',
    title: '图片压缩 ZIPIC',
    categories: ['产品'],
    tags: ['Zipic'],
    views: 0,
  },
]
const texts = new Map([
  ['body', { _id: 'body', body: '批量图片压缩和转换', code: '' }],
  ['code', { _id: 'code', body: '', code: '// 图片压缩\nfoo.bar([1])' }],
])
const find = (filters: Filters) =>
  searchPosts(posts, texts, filters).map((r) => r.post._id)

void test('按标题、标签、简介、正文、代码排序，同分保留原顺序', () => {
  assert.deepEqual(find({ q: '图片压缩' }), [
    'title',
    'tag',
    'intro',
    'body',
    'code',
  ])
  assert.deepEqual(find({ category: '产品' }), ['body', 'tag', 'title'])
  assert.match(
    searchPosts(posts, texts, { q: '批量' })[0].excerpt,
    /批量图片压缩/
  )
})

void test('短词有英文边界，标点按字面匹配', () => {
  assert.deepEqual(find({ q: 'ai' }), ['intro'])
  assert.deepEqual(find({ q: 'C++' }), ['code'])
  assert.deepEqual(find({ q: 'foo.bar([1])' }), ['code'])
  assert.deepEqual(find({ q: '.*' }), [])
})

void test('关键词、分类与标签取交集，支持跨字段多词', () => {
  assert.deepEqual(
    find({ q: '应用 zipic', category: '笔记', tag: '图片压缩' }),
    ['tag']
  )
  assert.deepEqual(find({ q: '图片压缩', category: '产品', tag: 'zipic' }), [
    'title',
    'tag',
  ])
  assert.deepEqual(find({ q: 'AI', tag: 'C++' }), [])
  assert.equal(find({ q: '  ' }).length, posts.length)
})

void test('筛选链接可往返，保留特殊字符和页码', () => {
  const url = new URL(
    blogHref({ q: 'a & b', category: '笔记', tag: 'C++' }, 2),
    'https://5km.studio'
  )
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    q: 'a & b',
    category: '笔记',
    tag: 'C++',
    page: '2',
  })
  assert.equal(blogHref({}), '/blog')
})
