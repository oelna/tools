import { defineAsyncComponent } from 'vue';
import { defineTool } from '../tool';

export const tool = defineTool({
	name: 'XRechnung Validator (Preflight)',
	path: '/xrechnung-validator',
	description: 'Check XML structure and selected mandatory XRechnung 3.0 fields locally. Not a complete KoSIT compliance validator.',
	keywords: ['xrechnung', 'invoice', 'e-rechnung', 'ubl', 'cii', 'en16931', 'xml', 'kosit'],
	component: () => import('./xrechnung-validator.vue'),
	icon: defineAsyncComponent(() => import('@vicons/tabler/es/FileText')),
	createdAt: new Date('2026-12-11'),
	category: 'Data',
});
