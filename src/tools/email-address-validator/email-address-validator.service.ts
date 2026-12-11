export function validateEmailAddress(input: string): boolean {
	const value = input.trim();
	if (value.length > 254) {
		return false;
	}
	const parts = value.split('@');
	if (parts.length !== 2) {
		return false;
	}
	const [local, domain] = parts;
	if (!local || !domain || local.length > 64 || domain.length > 253) {
		return false;
	}
	if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_\x60{}|~-]+$/.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
		return false;
	}
	const labels = domain.split('.');
	return labels.length >= 2 && labels.every(label => /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(label));
}
