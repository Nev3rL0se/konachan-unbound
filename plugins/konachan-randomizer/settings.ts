import { defineSettings, setting } from '@unbound-app/settings/schema';

export default defineSettings({
	extraTags: setting.string({
		default: '',
		maxLength: 200,
		title: 'EXTRA_TAGS',
		subtitle: 'EXTRA_TAGS_SUBTITLE',
		placeholder: 'EXTRA_TAGS_PLACEHOLDER',
	}),
});
