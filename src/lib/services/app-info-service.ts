import type { AppInfo } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import { prismaService } from '../db/prisma-service';

export const AppInfoService = {
	async getAppInfo(): Promise<AppInfo> {
		let appInfo = await prismaService.getAppInfo();

		if (!appInfo) {
			appInfo = await this.createDefaultAppInfo();
		}

		return appInfo;
	},

	async updateAppInfo(data: Prisma.AppInfoUpdateInput): Promise<AppInfo> {
		const existingAppInfo = await this.getAppInfo();

		// Use the extended prismaService method
		return prismaService.updateAppInfo(existingAppInfo.id, data);
	},

	async createDefaultAppInfo(): Promise<AppInfo> {
		// Use the extended prismaService method
		return prismaService.createAppInfo({
			name: 'Sticker Manager',
			version: '1.0.0',
			description: 'A simple Discord app to manage stickers in your server',
			author: 'fenixforever',
			license: 'MIT',
			github: 'https://github.com/fearandesire',
		});
	},
};
