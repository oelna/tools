import { defineAsyncComponent } from 'vue';
import { translate as t } from '@/plugins/i18n.plugin';
import { defineTool } from '../tool';

export const tool = defineTool({
	name: t('tools.css-sprite-generator.title'),
	path: '/css-sprite-generator',
	description: t('tools.css-sprite-generator.description'),
	keywords: ['css', 'sprite', 'image', 'png', 'canvas'],
	component: () => import('./css-sprite-generator.vue'),
	icon: defineAsyncComponent(() => import('@vicons/tabler/es/BrandCss3')),
	createdAt: new Date('2026-12-11'),
	category: 'Web',
});
