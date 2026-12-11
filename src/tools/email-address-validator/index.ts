import { defineAsyncComponent } from 'vue';
import { translate as t } from '@/plugins/i18n.plugin';
import { defineTool } from '../tool';

export const tool = defineTool({
	name: t('tools.email-address-validator.title'),
	path: '/email-address-validator',
	description: t('tools.email-address-validator.description'),
	keywords: ['email', 'address', 'validate', 'syntax'],
	component: () => import('./email-address-validator.vue'),
	icon: defineAsyncComponent(() => import('@vicons/tabler/es/Mail')),
	createdAt: new Date('2026-12-11'),
	category: 'Web',
});
