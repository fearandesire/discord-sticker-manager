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

		return prismaService.updateAppInfo(existingAppInfo.id, data);
	},

	async createDefaultAppInfo(): Promise<AppInfo> {
		return prismaService.createAppInfo({
			name: 'Sticker Manager',
			version: '1.0.0',
			description: 'A simple Discord app to manage stickers in your server',
			author: 'fenixforever',
			license: 'MIT',
			github: 'https://github.com/fearandesire',
			metadata: {
				topgg: '',
				website: '',
				globalFooter: '',
			},
		});
	},

	async updateMetadata(
		field: keyof PrismaJson.AppInfoMetadata,
		value: string,
	): Promise<AppInfo> {
		const existingAppInfo = await this.getAppInfo();
		const currentMetadata =
			existingAppInfo.metadata as PrismaJson.AppInfoMetadata;

		const updatedMetadata: PrismaJson.AppInfoMetadata = {
			...currentMetadata,
			[field]: value,
		};

		return prismaService.updateAppInfo(existingAppInfo.id, {
			metadata: updatedMetadata,
		});
	},
};
