import { commands, startPlugin, stopPlugin } from '@unbound-app/api/testing';
import { settings } from '@unbound-app/settings';
import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test';

import { buildTags } from '../src/commands/fetch-image';

const IMAGE = 'https://konachan.com/image/abc/Konachan.com%20-%201.png';

function serve(body: unknown, status = 200) {
	return spyOn(globalThis, 'fetch').mockImplementation(
		mock(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch,
	);
}

afterEach(() => {
	mock.restore();
});

describe('buildTags', () => {
	test('asks for a random safe post with the extra tags', () => {
		expect(buildTags(false, '  scenic   sky ')).toBe('rating:safe order:random scenic sky');
	});

	test('asks for an explicit post when nsfw is on', () => {
		expect(buildTags(true, '')).toBe('rating:explicit order:random');
	});
});

describe('/konosend', () => {
	afterEach(stopPlugin);

	test('registers both commands', async () => {
		await startPlugin();

		expect([...commands.registered.keys()].sort()).toEqual(['konoself', 'konosend']);
	});

	test('sends the picture URL publicly', async () => {
		const fetchSpy = serve([{ file_url: IMAGE }]);
		await startPlugin();

		expect(await commands.run('konosend', {})).toEqual({ content: IMAGE });
		expect(String(fetchSpy.mock.calls[0]?.[0])).toContain('rating%3Asafe%20order%3Arandom');
	});

	test('uses the extra tags setting', async () => {
		const fetchSpy = serve([{ file_url: IMAGE }]);
		settings.extraTags = 'scenic';
		await startPlugin();

		await commands.run('konosend', {});
		expect(String(fetchSpy.mock.calls[0]?.[0])).toContain('order%3Arandom%20scenic');
	});

	test('refuses explicit pictures outside NSFW channels without fetching', async () => {
		const fetchSpy = serve([{ file_url: IMAGE }]);
		await startPlugin();

		const reply = await commands.run('konosend', { nsfw: true });
		expect(reply).toMatchObject({ ephemeral: true });
		expect(fetchSpy).not.toHaveBeenCalled();
	});

	test('sends explicit pictures in NSFW channels', async () => {
		serve([{ file_url: IMAGE }]);
		await startPlugin();

		const channel = { id: '1', type: 0, nsfw: true };
		expect(await commands.run('konosend', { nsfw: true }, { channel })).toEqual({ content: IMAGE });
	});

	test('sends explicit pictures in DMs and group DMs', async () => {
		serve([{ file_url: IMAGE }]);
		await startPlugin();

		for (const type of [1, 3]) {
			const channel = { id: '2', type };
			expect(await commands.run('konosend', { nsfw: true }, { channel })).toEqual({ content: IMAGE });
		}
	});

	test('fixes protocol-relative URLs', async () => {
		serve([{ file_url: '//konachan.com/image/x.png' }]);
		await startPlugin();

		expect(await commands.run('konosend', {})).toEqual({ content: 'https://konachan.com/image/x.png' });
	});

	test('tells the user when nothing matched', async () => {
		serve([]);
		await startPlugin();

		expect(await commands.run('konosend', {})).toMatchObject({ ephemeral: true });
	});

	test('tells the user when Konachan errors', async () => {
		serve({}, 503);
		await startPlugin();

		const reply = await commands.run('konosend', {});
		expect(reply).toMatchObject({ ephemeral: true });
		expect(JSON.stringify(reply)).toContain('HTTP 503');
	});
});

describe('/konoself', () => {
	afterEach(stopPlugin);

	test('shows the picture only to the user, even explicit ones', async () => {
		serve([{ file_url: IMAGE }]);
		await startPlugin();

		expect(await commands.run('konoself', { nsfw: true })).toEqual({ ephemeral: true, content: IMAGE });
	});
});
