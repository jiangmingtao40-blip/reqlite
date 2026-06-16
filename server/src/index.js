// ReqLite Server - 占位文件
// 后端提供：云同步、团队协作、API 监控
// 遵循不改变后端逻辑原则，仅提供接口能力

const http = require('http');
const port = process.env.PORT || 3001;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'ok', version: '1.0.0', message: 'ReqLite API Server' }));
});

server.listen(port, () => {
  console.log(`ReqLite Server running on port ${port}`);
});
