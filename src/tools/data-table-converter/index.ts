import { defineAsyncComponent } from 'vue';
import { translate as t } from '@/plugins/i18n.plugin';
import { defineTool } from '../tool';

export const tool = defineTool({
	name: t('tools.data-table-converter.title'),
	path: '/data-table-converter',
	description: t('tools.data-table-converter.description'),
	keywords: ['csv', 'json', 'xml', 'html', 'tsv', 'table', 'convert'],
	component: () => import('./data-table-converter.vue'),
	icon: defineAsyncComponent(() => import('@vicons/tabler/es/Braces')),
	createdAt: new Date('2026-12-11'),
	category: 'Data',
});
