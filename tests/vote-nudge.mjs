import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createVoteNudgeThrottle } from '../dist/lib/vote-nudge.js';

test('never shows a nudge above the configured probability on the first roll', () => {
	const throttle = createVoteNudgeThrottle({
		probability: 1 / 5,
		random: () => 0.5,
	});

	assert.equal(throttle.shouldShowVoteNudge('user-1'), false);
});

test('shows a nudge once the random roll lands inside the probability', () => {
	const throttle = createVoteNudgeThrottle({
		probability: 1 / 5,
		random: () => 0.1,
	});

	assert.equal(throttle.shouldShowVoteNudge('user-1'), true);
});

test('does not show a second nudge to the same user within 24 hours', () => {
	let now = 0;
	const throttle = createVoteNudgeThrottle({
		probability: 1,
		now: () => now,
		random: () => 0,
	});

	assert.equal(throttle.shouldShowVoteNudge('user-1'), true);

	now += 23 * 60 * 60 * 1000;
	assert.equal(throttle.shouldShowVoteNudge('user-1'), false);
});

test('allows a nudge again once the 24 hour cooldown has passed', () => {
	let now = 0;
	const throttle = createVoteNudgeThrottle({
		probability: 1,
		now: () => now,
		random: () => 0,
	});

	assert.equal(throttle.shouldShowVoteNudge('user-1'), true);

	now += 24 * 60 * 60 * 1000 + 1;
	assert.equal(throttle.shouldShowVoteNudge('user-1'), true);
});

test('throttles each user independently', () => {
	const now = 0;
	const throttle = createVoteNudgeThrottle({
		probability: 1,
		now: () => now,
		random: () => 0,
	});

	assert.equal(throttle.shouldShowVoteNudge('user-1'), true);
	assert.equal(throttle.shouldShowVoteNudge('user-2'), true);
});

test('roughly nudges one in five successful creates over many users', () => {
	const throttle = createVoteNudgeThrottle({ probability: 1 / 5 });
	let shown = 0;
	const total = 5000;

	for (let i = 0; i < total; i += 1) {
		if (throttle.shouldShowVoteNudge(`user-${i}`)) {
			shown += 1;
		}
	}

	const rate = shown / total;
	assert.ok(
		rate > 0.15 && rate < 0.25,
		`expected a show rate near 0.2, got ${rate}`,
	);
});
