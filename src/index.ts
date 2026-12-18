import { CustomClient } from './lib/custom-client.js';

const client = new CustomClient();

function shutdown(signal: NodeJS.Signals): void {
	client.logger.info(`Received ${signal}; closing the Discord gateway`);
	void client
		.destroy()
		.then(() => {
			process.exit(0);
		})
		.catch((error: unknown) => {
			client.logger.fatal('Shutdown failed', error);
			process.exit(1);
		});
}

// process-compose sends SIGTERM (signal 15). A listener replaces Node's
// default exit, so the handler must destroy the client and then exit.
process.once('SIGTERM', () => {
	shutdown('SIGTERM');
});
process.once('SIGINT', () => {
	shutdown('SIGINT');
});

void client.start();
