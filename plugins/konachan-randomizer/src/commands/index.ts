import { commands } from '@unbound-app/api';
import type { CommandChannel, Reply } from '@unbound-app/api/commands';
import { format } from '@unbound-app/i18n';
import { settings } from '@unbound-app/settings';

import { fetchRandomImage } from './fetch-image';

const DM = 1;
const GROUP_DM = 3;

function allowsExplicit(channel: CommandChannel): boolean {
	if (channel.type === DM || channel.type === GROUP_DM) return true;

	return Reflect.get(channel, 'nsfw') === true || Reflect.get(channel, 'nsfw_') === true;
}

function privately(content: string): Reply {
	return { ephemeral: true, content };
}

async function lookUp(nsfw: boolean): Promise<{ url?: string; error?: Reply }> {
	try {
		const url = await fetchRandomImage(nsfw, settings.extraTags);

		return url ? { url } : { error: privately(format('NO_IMAGE_FOUND')) };
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		logger.warn('Konachan request failed:', reason);

		return { error: privately(format('FETCH_FAILED', { reason })) };
	}
}

/** Registers /konosend and /konoself. The Addon scope removes them when the plugin stops. */
export function startKonachanCommands() {
	commands.register({
		konosend: {
			description: 'KONOSEND_DESCRIPTION',
			options: { nsfw: commands.option.boolean({ description: 'NSFW_OPTION_DESCRIPTION' }) },
			async execute({ nsfw = false }, { channel }) {
				if (nsfw && !allowsExplicit(channel)) return privately(format('NSFW_CHANNEL_ONLY'));

				const { url, error } = await lookUp(nsfw);

				return url ? { content: url } : error;
			},
		},
		konoself: {
			description: 'KONOSELF_DESCRIPTION',
			options: { nsfw: commands.option.boolean({ description: 'NSFW_OPTION_DESCRIPTION' }) },
			async execute({ nsfw = false }) {
				const { url, error } = await lookUp(nsfw);

				return url ? privately(url) : error;
			},
		},
	});
}
