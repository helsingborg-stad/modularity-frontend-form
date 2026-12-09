import { describe, expect, it } from '@jest/globals';
import MinRows from './minRows';

function repeater(rowCount: number, validateMin: number): RepeaterInterface {
	return {
		getRowCount: () => rowCount,
		getValidateMinRows: () => validateMin,
	} as unknown as RepeaterInterface;
}

describe('Repeater MinRows', () => {
	const lang: ModularityFrontendFormLang = {
		errorRepeaterMinRows: 'Add at least one row.',
		errorRepeaterMinRowsPlural: 'Add at least %d rows.',
	};

	it('accepts a repeater that does not require rows', () => {
		const validator = new MinRows(lang);
		validator.init(repeater(0, 0));

		expect(validator.isInvalid()).toBe(false);
	});

	it('rejects a visible repeater with fewer rows than required', () => {
		const validator = new MinRows(lang);
		validator.init(repeater(0, 1));

		expect(validator.isInvalid()).toBe(validator);
		expect(validator.getFailedValidationMessage()).toBe('Add at least one row.');
	});

	it('accepts a repeater that already has the required row', () => {
		const validator = new MinRows(lang);
		validator.init(repeater(1, 1));

		expect(validator.isInvalid()).toBe(false);
	});

	it('uses the plural message when more than one row is required', () => {
		const validator = new MinRows(lang);
		validator.init(repeater(1, 2));

		expect(validator.isInvalid()).toBe(validator);
		expect(validator.getFailedValidationMessage()).toBe('Add at least 2 rows.');
	});
});
