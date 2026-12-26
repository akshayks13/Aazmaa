import { parse } from '@babel/parser'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

export function strings() {
  const keys = new Set()
  function add(value) {
    const s = value.replace(/\s+/g, ' ').trim()
    if (
      /[a-zA-Z]/.test(s) &&
      !/[\u0900-\u0dff]/.test(s) &&
      !s.includes('://') &&
      !s.startsWith('/') &&
      !s.includes('var(--') &&
      !s.includes('data:') &&
      !s.includes('Bearer ')
    )
      keys.add(s)
  }
  let fServer = false
  function walk(node, p) {
    if (!node || typeof node !== 'object') return
    if (
      node.type === 'CallExpression' &&
      node.callee.name === 'ui' &&
      node.arguments[0]?.type === 'StringLiteral'
    )
      add(node.arguments[0].value)
    if (
      node.type === 'NewExpression' &&
      node.callee.name === 'Error' &&
      node.arguments[0]?.type === 'StringLiteral'
    )
      add(node.arguments[0].value)
    if (node.type === 'JSXText') add(node.value)
    if (node.type === 'StringLiteral' && !fServer) {
      let s = node.value
      if (
        p?.type === 'JSXAttribute' &&
        !['aria-label', 'title', 'alt', 'placeholder', 'label'].includes(p.name.name)
      )
        return
      if (
        (/^[A-Z]/.test(s.trim()) ||
          s.trim().includes(' ') ||
          p?.type === 'JSXAttribute' ||
          /^(by|due|attempts|attempt|min|cm|successful|left|review|pm|players|of|at|before|slots|ready|or|and|to)$/.test(
            s.trim(),
          )) &&
        !/^(M\d|[.#/]|[a-zA-Z]+\/)/.test(s.trim())
      )
        add(s)
    }
    if (!fServer && node.type === 'TemplateElement') add(node.value.cooked)
    for (const [k, v] of Object.entries(node))
      if (!['loc', 'extra', 'tokens', 'comments', 'leadingComments', 'trailingComments'].includes(k))
        walk(v, node)
  }
  for (const dir of ['src', 'shared', 'server']) {
    fServer = dir === 'server'
    for (const f of readdirSync(dir, { recursive: true })) {
      if (!/\.(ts|js|jsx)$/.test(f) || f.includes('i18n/') || /vite-env|strip.ts|^index.ts/.test(f))
        continue
      walk(
        parse(readFileSync(resolve(dir, f), 'utf8'), {
          sourceType: 'module',
          plugins: ['jsx', 'typescript'],
        }),
      )
    }
  }
  for (const item of [
    'saved',
    'extra',
    'workshop',
    'or',
    'Voice unavailable.',
    'Next recall check',
    'Your next challenge',
    'Review now',
    'Change language',
  ])
    add(item)
  return [...keys]
}
