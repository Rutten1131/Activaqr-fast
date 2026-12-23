// Comprueba la propuesta editorial local sin ejecutar código del sitio ni usar la red.
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const root = path.resolve(__dirname, '../../../..')
const posts = require('../references/articulos.json')
const targets = require('../../activaqr-home/references/rutas.json')

function inventory(file) {
  const source = ts.createSourceFile(file, fs.readFileSync(path.join(root, file), 'utf8'), ts.ScriptTarget.Latest, true)
  const items = source.statements.flatMap(s => ts.isVariableStatement(s) ? [...s.declarationList.declarations] : [])
    .find(d => d.name.getText(source) === 'BLOG_POSTS')?.initializer
  if (!items || !ts.isArrayLiteralExpression(items)) throw Error('Revisar el formato de BLOG_POSTS en ' + file)
  return items.elements.map(item => {
    const slug = item.properties?.find(p => p.name?.getText(source) === 'slug')?.initializer
    if (!slug || !ts.isStringLiteralLike(slug)) throw Error('Slug no literal en ' + file)
    return slug.text
  })
}

function audit(rows, routes, slugs, exists) {
  const errors = []
  const ids = new Map(rows.map(p => [p.id,p]))
  const names = new Set(rows.map(p => p.slug))
  if (names.size !== rows.length || ids.size !== rows.length || new Set(slugs).size !== slugs.length)
    errors.push('ID o slug duplicado')
  for (const s of slugs) if (!names.has(s)) errors.push('Falta plan para ' + s)
  for (const [key,t] of Object.entries(routes)) {
    if (!/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(t.ruta) || !exists(t.ruta)) errors.push('Verificar ruta de ' + key)
  }
  const incoming = new Set()
  for (const p of rows) {
    if (!Number.isInteger(p.id) || p.id < 1 || !slugs.includes(p.slug)) errors.push('ID o ruta sin artículo ' + p.slug)
    if (p.accion === 'Evento') {
      if (p.destino !== null || p.relacionados.length) errors.push('Evento dentro del circuito ' + p.id)
      continue
    }
    if (!Object.hasOwn(routes,p.destino)) errors.push('Destino desconocido en ' + p.id)
    if (new Set(p.relacionados).size !== p.relacionados.length) errors.push('Enlace repetido en ' + p.id)
    for (const id of p.relacionados) {
      if (id === p.id || !ids.has(id) || ids.get(id).accion === 'Evento') errors.push('Relación inválida ' + p.id + ' → ' + id)
      else incoming.add(id)
    }
  }
  for (const p of rows) if (p.accion !== 'Evento' && !incoming.has(p.id)) errors.push('Sin enlace editorial entrante ' + p.slug)
  return errors
}

if (require.main === module) {
  const errors = audit(posts, targets, inventory('lib/blog-data.ts'), url => fs.existsSync(path.join(root,'app',url,'page.tsx')))
  const arg = process.argv[2]
  const selected = arg ? posts.filter(p => p.id === Number(arg) || p.slug === arg) : posts
  if (!selected.length) errors.push('ID o slug desconocido')
  for (const e of errors) console.error(e)
  if (errors.length) process.exitCode = 1
  else {
    console.log('Plan local validado frente al inventario. No comprueba producción ni enlaces renderizados.')
    for (const p of selected) {
      const offer = targets[p.destino]
      console.log(p.id, '/blog/' + p.slug, '→', offer?.ruta ?? 'Fuera del circuito', '·', p.accion)
      if (arg) {
        console.log(p.tarea)
        if (offer) console.log(offer.accion, '·', offer.plan ?? 'Sin plan de registro')
        for (const id of p.relacionados) console.log('  → /blog/' + posts.find(x => x.id === id).slug)
        console.log('Entradas desde',posts.filter(x=>x.relacionados.includes(p.id)).map(x=>x.id))
      }
    }
    console.log(posts.length, 'registros,',posts.reduce((s,p)=>s+p.relacionados.length,0),'relaciones propuestas')
  }
}
module.exports = {audit}
