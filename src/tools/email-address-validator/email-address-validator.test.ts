import { describe, expect, it } from 'vitest';
import { validateEmailAddress } from './email-address-validator.service';

describe('email address syntax', () => {
	it.each(['name@example.com', 'first.last+tag@sub.example.org', 'a@xn--bcher-kva.de'])('accepts %s', value => {
		expect(validateEmailAddress(value)).toBe(true);
	});
	it.each(['a..b@example.com', 'a@-example.com', 'a@example', 'a@@example.com', 'a b@example.com', 'a@example.com.'])('rejects %s', value => {
		expect(validateEmailAddress(value)).toBe(false);
	});
});
