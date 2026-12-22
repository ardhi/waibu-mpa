async function resolveFile (req) {
  const { camelCase, isEmpty } = this.app.lib._
  const { fastGlob } = this.app.lib
  const id = camelCase(req.params.id)
  const type = isEmpty(req.query.type) ? '' : `-${req.query.type}`
  const sorter = (a, b) => b.length - a.length
  let files = []
  // plugins logo
  if (id !== 'default') {
    const plugin = this.app.getPlugin(id)
    files = await fastGlob(`${plugin.dir.pkg}/extend/waibuStatic/asset/images/{logo,logo${type}}.*`)
    if (files.sort(sorter).length > 0) return files[0]
    throw this.error('_notFound', { noContent: true })
  }

  // 1. site attachment
  if (this.app.dobo) {
    const dir = this.app.getPluginDataDir('dobo')
    files = await fastGlob(`${dir}/attachment/SumbaSite/${req.site.id}/file/{logo,logo${type}}.*`)
  }
  // 2. main
  if (files.sort(sorter).length === 0) {
    files = await fastGlob(`${this.app.main.dir.pkg}/main/extend/waibuStatic/asset/images/{logo,logo${type}}.*`)
  }
  // 3. theme
  if (files.sort(sorter).length === 0) {
    const theme = this.app.waibuMpa.themes.find(item => item.name === req.theme)
    if (theme) {
      files = await fastGlob(`${theme.plugin.dir.pkg}/extend/waibuStatic/asset/theme/${theme.name}/images/{logo,logo${type}}.*`)
      if (files.length === 0) files = await fastGlob(`${theme.plugin.dir.pkg}/extend/waibuStatic/asset/theme/_common/images/{logo,logo${type}}.*`)
    }
  }
  // 4. default
  if (files.sort(sorter).length === 0) {
    const pattern = this.app.getPluginFile(`waibu:/extend/waibuStatic/asset/images/{logo,logo${type}}.*`)
    files = await fastGlob(pattern)
  }
  if (files.sort(sorter).length > 0) return files[0]
  throw this.error('_notFound', { noContent: true })
}

async function logo (req, reply) {
  const { importModule } = this.app.bajo
  const { download } = await importModule('waibu:/lib/helper.js', { asDefaultImport: false })
  return await download.call(this, resolveFile, req, reply)
}

export default logo
