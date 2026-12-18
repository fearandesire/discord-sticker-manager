import {
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle,
	type MessageActionRowComponentBuilder,
} from 'discord.js';

const TOPGG_VOTE_URL = 'https://top.gg/bot/1288305121909801061/vote';
const GITHUB_URL = 'https://github.com/fearandesire/discord-sticker-manager';

const DEFAULT_SHOW_PROBABILITY = 1 / 5;
const DEFAULT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const VOTE_NUDGE_MESSAGE =
	'Enjoying the bot? A vote or a star helps a lot.';

export interface VoteNudgeThrottleOptions {
	/** Chance (0-1) a nudge is shown once the cooldown has passed. */
	probability?: number;
	/** Minimum time between nudges for the same user, in milliseconds. */
	cooldownMs?: number;
	/** Clock override, used in tests. */
	now?: () => number;
	/** RNG override, used in tests. */
	random?: () => number;
}

export interface VoteNudgeThrottle {
	/**
	 * Decides whether a vote nudge should be shown to this user right now,
	 * and records the decision so the cooldown applies to future calls.
	 */
	shouldShowVoteNudge(userId: string): boolean;
}

/**
 * Creates an independent, in-memory throttle for the vote nudge: at most
 * `probability` of successful creates trigger a nudge, and never more than
 * one nudge per user within `cooldownMs`.
 */
export function createVoteNudgeThrottle(
	options: VoteNudgeThrottleOptions = {},
): VoteNudgeThrottle {
	const probability = options.probability ?? DEFAULT_SHOW_PROBABILITY;
	const cooldownMs = options.cooldownMs ?? DEFAULT_COOLDOWN_MS;
	const now = options.now ?? Date.now;
	const random = options.random ?? Math.random;
	const lastShownAt = new Map<string, number>();

	return {
		shouldShowVoteNudge(userId: string): boolean {
			const currentTime = now();
			const last = lastShownAt.get(userId);
			if (last !== undefined && currentTime - last < cooldownMs) {
				return false;
			}

			if (random() >= probability) {
				return false;
			}

			lastShownAt.set(userId, currentTime);
			return true;
		},
	};
}

/** Shared throttle used across sticker-creation commands. */
export const voteNudgeThrottle = createVoteNudgeThrottle();

/** Builds the link buttons shown alongside the vote nudge message. */
export function buildVoteNudgeComponents(): ActionRowBuilder<MessageActionRowComponentBuilder>[] {
	return [
		new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
			new ButtonBuilder()
				.setLabel('Vote on top.gg')
				.setStyle(ButtonStyle.Link)
				.setURL(TOPGG_VOTE_URL),
			new ButtonBuilder()
				.setLabel('Star on GitHub')
				.setStyle(ButtonStyle.Link)
				.setURL(GITHUB_URL),
		),
	];
}
