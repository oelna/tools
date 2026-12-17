import { defineAsyncComponent } from 'vue';
import { defineTool } from '../tool';

export const tool = defineTool({
	name: 'XRechnung Viewer & Validator',
	path: '/xrechnung-validator',
	description: 'View invoice positions, parties, VAT and payment details from UBL or CII XML and run selected XRechnung 3.0 preflight checks locally.',
	keywords: ['xrechnung', 'invoice', 'viewer', 'e-rechnung', 'ubl', 'cii', 'en16931', 'xml', 'kosit'],
	component: () => import('./xrechnung-validator.vue'),
	icon: defineAsyncComponent(() => import('@vicons/tabler/es/FileText')),
	createdAt: new Date('2026-12-11'),
	category: 'Data',
});
