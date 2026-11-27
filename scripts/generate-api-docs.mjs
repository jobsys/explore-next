import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'src')
const START_MARKER = '<!-- API:START -->'
const END_MARKER = '<!-- API:END -->'

function escapeMdCell(text) {
  return text.replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function getJSDocDescription(node) {
  const docs = ts.getJSDocCommentsAndTags(node)
  const parts = []
  for (const doc of docs) {
    if (ts.isJSDoc(doc) && doc.comment) {
      const text =
        typeof doc.comment === 'string'
          ? doc.comment
          : doc.comment.map((c) => c.text || '').join('')
      if (text.trim()) parts.push(text.trim())
    }
  }
  return escapeMdCell(parts.join(' ').replace(/\r?\n/g, ' '))
}

function getPropTypeText(propObj, sourceFile) {
  if (!ts.isObjectLiteralExpression(propObj)) return 'any'
  const typeProp = propObj.properties.find(
    (p) => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === 'type'
  )
  if (!typeProp || !ts.isPropertyAssignment(typeProp)) return 'any'

  const init = typeProp.initializer
  if (ts.isAsExpression(init) && ts.isTypeReferenceNode(init.type)) {
    const typeArgs = init.type.typeArguments
    if (typeArgs && typeArgs.length > 0) {
      return escapeMdCell(typeArgs[0].getText(sourceFile).replace(/\s+/g, ' '))
    }
  }
  return escapeMdCell(init.getText(sourceFile).replace(/\s+/g, ' '))
}

function parsePropsFile(filePath) {
  if (!fs.existsSync(filePath)) return []
  const code = fs.readFileSync(filePath, 'utf8')
  const sf = ts.createSourceFile(filePath, code, ts.ScriptTarget.Latest, true)
  const rows = []

  sf.forEachChild((node) => {
    if (!ts.isVariableStatement(node)) return
    for (const decl of node.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || !decl.name.text.endsWith('Props')) continue
      if (!decl.initializer || !ts.isObjectLiteralExpression(decl.initializer)) continue

      for (const prop of decl.initializer.properties) {
        if (!ts.isPropertyAssignment(prop) || !ts.isIdentifier(prop.name)) continue
        const name = prop.name.text
        const description = getJSDocDescription(prop) || '-'
        const type = getPropTypeText(prop.initializer, sf)
        rows.push({ name, description, type })
      }
    }
  })

  return rows
}

function parseConfigFile(filePath) {
  if (!fs.existsSync(filePath)) return { namespace: '', entries: [] }
  const code = fs.readFileSync(filePath, 'utf8')
  const sf = ts.createSourceFile(filePath, code, ts.ScriptTarget.Latest, true)
  const entries = []
  let namespace = ''

  sf.forEachChild((node) => {
    if (!ts.isVariableStatement(node)) return
    for (const decl of node.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name)) continue
      if (decl.name.text.endsWith('Namespace') && decl.initializer && ts.isStringLiteral(decl.initializer)) {
        namespace = decl.initializer.text
      }
      if (decl.name.text.endsWith('Defaults') && decl.initializer && ts.isObjectLiteralExpression(decl.initializer)) {
        for (const prop of decl.initializer.properties) {
          if (!ts.isPropertyAssignment(prop) || !ts.isIdentifier(prop.name)) continue
          const name = prop.name.text
          const defaultVal = prop.initializer.getText(sf).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|')
          const description = getJSDocDescription(prop) || '-'
          entries.push({ name, defaultVal, description })
        }
      }
    }
  })

  return { namespace, entries }
}

function buildApiMarkdown(compName, propsRows, configInfo) {
  const defaultMap = new Map(configInfo.entries.map((e) => [e.name, e.defaultVal]))
  const lines = ['## API', '']

  if (propsRows.length > 0) {
    lines.push('### Props', '')
    lines.push('| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |')
    lines.push('| --- | --- | --- | --- | --- |')
    for (const row of propsRows) {
      const hasDefault = defaultMap.has(row.name)
      const defText = hasDefault ? `\`${defaultMap.get(row.name)}\`` : '-'
      const overridable = hasDefault ? '是' : '否'
      lines.push(`| \`${row.name}\` | ${row.description} | _${row.type}_ | ${defText} | ${overridable} |`)
    }
    lines.push('')
  }

  if (configInfo.entries.length > 0) {
    const ns = configInfo.namespace || compName
    lines.push(`### EnProvider 全局配置 (\`${ns}\`)`, '')
    lines.push('| 配置项 | 默认值 | 说明 |')
    lines.push('| --- | --- | --- |')
    for (const entry of configInfo.entries) {
      lines.push(`| \`${entry.name}\` | \`${entry.defaultVal}\` | ${entry.description} |`)
    }
    lines.push('')
  }

  return lines.join('\n').trimEnd()
}

function run() {
  if (!fs.existsSync(SRC_DIR)) return
  const dirs = fs.readdirSync(SRC_DIR, { withFileTypes: true }).filter((d) => d.isDirectory())
  let updated = 0

  for (const dir of dirs) {
    const compDir = path.join(SRC_DIR, dir.name)
    const docPath = path.join(compDir, 'docs', 'zh-CN.md')
    if (!fs.existsSync(docPath)) continue

    const propsRows = parsePropsFile(path.join(compDir, 'props.ts'))
    const configInfo = parseConfigFile(path.join(compDir, 'config.ts'))
    if (propsRows.length === 0 && configInfo.entries.length === 0) continue

    const content = fs.readFileSync(docPath, 'utf8')
    const startIdx = content.indexOf(START_MARKER)
    const endIdx = content.indexOf(END_MARKER)
    if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) continue

    const generated = buildApiMarkdown(dir.name, propsRows, configInfo)
    const nextContent =
      content.slice(0, startIdx + START_MARKER.length) +
      '\n\n' +
      generated +
      '\n\n' +
      content.slice(endIdx)

    if (nextContent !== content) {
      fs.writeFileSync(docPath, nextContent, 'utf8')
      updated++
    }
  }

  console.log(`[docs:api] Processed component docs, updated ${updated} file(s).`)
}

run()
