import { defineAsyncComponent } from 'vue';
import { translate as t } from '@/plugins/i18n.plugin';
import { defineTool } from '../tool';

export const tool = defineTool({
	name: t('tools.xml-text-utilities.title'),
	path: '/xml-text-utilities',
	description: t('tools.xml-text-utilities.description'),
	keywords: ['xml', 'entity', 'escape', 'unescape', 'strip', 'text'],
	component: () => import('./xml-text-utilities.vue'),
	icon: defineAsyncComponent(() => import('@vicons/tabler/es/Code')),
	createdAt: new Date('2026-12-11'),
	category: 'XML',
});
