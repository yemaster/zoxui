// Shared by the site and the package builder. Keep metadata next to the runnable TSX.
export function parseLesson(path: string, content: string) {
  const pathMatch = /\/([a-z0-9-]+)\/\d{2}-([a-z0-9-]+)\.tsx$/.exec(path.replaceAll('\\', '/'))
  const header = /^\/\/ (.+)\r?\n\/\/ (.+)\r?\n/.exec(content)
  if (!pathMatch || !header) throw new Error('示例文件名、标题或说明不完整 ' + path)
  const [, slug, id] = pathMatch
  const [, title, description] = header
  return { slug, id, title, description, source: content.slice(header[0].length).trim() }
}
