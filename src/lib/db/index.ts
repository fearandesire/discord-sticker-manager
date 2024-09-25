import { PrismaClient } from '@prisma/client';
import { Logger } from '../logger';

export function createPrismaInstance() {
	const prisma = new PrismaClient({
		log: [
			{ emit: 'event', level: 'query' },
			{ emit: 'event', level: 'error' },
			{ emit: 'event', level: 'info' },
			{ emit: 'event', level: 'warn' },
		],
	});

	prisma.$on('error', (e) => {
		Logger.error('Prisma Error:', e);
	});

	prisma.$on('warn', (e) => {
		Logger.warn('Prisma Warning:', e);
	});

	prisma.$on('info', (e) => {
		Logger.info('Prisma Info:', e);
	});

	prisma.$on('query', (e) => {
		Logger.debug('Prisma Query:', e);
	});

	return prisma;
}
