import { PrismaClient } from '@prisma/client';

export function createPrismaInstance() {
	const prisma = new PrismaClient({
		log: [
			{ emit: 'event', level: 'error' },
			{ emit: 'event', level: 'warn' },
		],
	});

	prisma.$on('error', (e) => {
		console.error({
			from: 'prisma',
			level: 'error',
			message: e.message,
			error: e,
		});
	});

	prisma.$on('warn', (e) => {
		console.warn({
			from: 'prisma',
			level: 'warn',
			message: e.message,
			error: e,
		});
	});

	return prisma;
}
