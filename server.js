import app from './app.js';

const PORT = Number(process.env.port) || 9000;

async function startServer() {

    let server;
    const listen = () => {
        server = app.listen(PORT, () => {
            console.log(`server running ${PORT}`);
        });

        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.log(`Port ${PORT} is in use, retrying in 1 second...`);
                setTimeout(() => {
                    if (server) server.close();
                    listen();
                }, 1000);
            } else {
                console.error('Server listen error:', err);
            }
        });
    };

    listen();

    const cleanup = () => {
        if (server) {
            server.close(() => {
                process.exit(0);
            });
        } else {
            process.exit(0);
        }
    };

    process.once('SIGTERM', cleanup);
    process.once('SIGINT', cleanup);
    process.once('SIGUSR2', cleanup);
}

startServer();
