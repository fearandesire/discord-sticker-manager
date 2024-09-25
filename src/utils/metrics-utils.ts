import prisma from '@/lib/db';
import { format, startOfDay, startOfMonth } from 'date-fns';

/**
 * Updates the daily active users count for each guild.
 * This function calculates and stores the number of unique users
 * who executed commands in each guild for a specific day.
 *
 * @param {Date} date - The date for which to update the daily active users count.
 */
async function updateDailyActiveUsers(date: Date) {
	const startOfDayDate = startOfDay(date);
	const endOfDayDate = new Date(startOfDayDate.getTime() + 24 * 60 * 60 * 1000);

	const dailyActiveUsers = await prisma.commandMetrics.groupBy({
		by: ['guildId'],
		where: {
			executedAt: {
				gte: startOfDayDate,
				lt: endOfDayDate,
			},
		},
		_count: {
			userId: true,
		},
	});

	for (const guildData of dailyActiveUsers) {
		await prisma.dailyActiveUsers.upsert({
			where: {
				date_guildId: {
					date: startOfDayDate,
					guildId: guildData.guildId,
				},
			},
			update: {
				userCount: guildData._count.userId,
			},
			create: {
				date: startOfDayDate,
				guildId: guildData.guildId,
				userCount: guildData._count.userId,
			},
		});
	}
}

/**
 * Updates the monthly active users count for each guild.
 * This function calculates and stores the number of unique users
 * who executed commands in each guild for a specific month.
 *
 * @param {Date} date - The date for which to update the monthly active users count.
 */
async function updateMonthlyActiveUsers(date: Date) {
	const startOfMonthDate = startOfMonth(date);
	const yearMonth = format(startOfMonthDate, 'yyyy-MM');

	const monthlyActiveUsers = await prisma.commandMetrics.groupBy({
		by: ['guildId'],
		where: {
			executedAt: {
				gte: startOfMonthDate,
				lt: new Date(),
			},
		},
		_count: {
			userId: true,
		},
	});

	for (const guildData of monthlyActiveUsers) {
		await prisma.monthlyActiveUsers.upsert({
			where: {
				yearMonth_guildId: {
					yearMonth: yearMonth,
					guildId: guildData.guildId,
				},
			},
			update: {
				userCount: guildData._count.userId,
			},
			create: {
				yearMonth,
				guildId: guildData.guildId,
				userCount: guildData._count.userId,
			},
		});
	}
}

// Export these functions to be used in your cron job or scheduled task
export { updateDailyActiveUsers, updateMonthlyActiveUsers };
