import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
createServer((req, res) => {
  if (!['/', '/index.html'].includes(req.url)) {
    res.writeHead(404)
    res.end()
    return
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(readFileSync('index.html'))
}).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'))
