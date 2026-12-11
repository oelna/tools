import { defineAsyncComponent } from 'vue';
import { translate as t } from '@/plugins/i18n.plugin';
import { defineTool } from '../tool';

export const tool = defineTool({
	name: t('tools.html-css-js-playground.title'),
	path: '/html-css-js-playground',
	description: t('tools.html-css-js-playground.description'),
	keywords: ['html', 'css', 'javascript', 'playground', 'preview'],
	component: () => import('./html-css-js-playground.vue'),
	icon: defineAsyncComponent(() => import('@vicons/tabler/es/Code')),
	createdAt: new Date('2026-12-11'),
	category: 'Development',
});
