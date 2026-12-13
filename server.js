const http = require('node:http');

function createServer() {
    return http.createServer((request, response) => {
        if (request.url === '/health') {
            response.writeHead(200, { 'content-type': 'application/json' });
            response.end(JSON.stringify({ status: 'ok' }));
            return;
        }

        response.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
        response.end('Hello from the GitHub → Jenkins → Docker Hub demo pipeline!\n');
    });
}

if (require.main === module) {
    const port = Number(process.env.PORT || 3000);
    createServer().listen(port, '0.0.0.0', () => {
        console.log(`Demo app listening on port ${port}`);
    });
}

module.exports = { createServer };
