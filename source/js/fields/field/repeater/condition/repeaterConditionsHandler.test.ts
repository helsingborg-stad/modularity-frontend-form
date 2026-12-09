import { describe, expect, it } from '@jest/globals';
import RepeaterConditionsHandler from './repeaterConditionsHandler';

function setup(conditionPasses: boolean) {
	const container = document.createElement('div');
	const ownedByField = document.createElement('input');
	ownedByField.disabled = true;
	const openInput = document.createElement('input');
	openInput.required = true;
	container.append(ownedByField, openInput);

	let passes = conditionPasses;
	const handler = new RepeaterConditionsHandler('');
	handler.init(
		{
			getFieldContainer: () => container,
			reapplyNestedControlState: () => undefined,
		} as unknown as RepeaterInterface,
		{
			build: () => [
				{
					validate: () => passes,
					getConditions: () => [],
					getConditionFieldNames: () => [],
				},
			],
		},
	);

	return {
		handler,
		container,
		ownedByField,
		openInput,
		setPasses(next: boolean) {
			passes = next;
		},
	};
}

describe('RepeaterConditionsHandler', () => {
	it('disables inputs while the repeater is hidden and restores the ones it disabled', () => {
		const view = setup(false);

		view.handler.validate();

		expect(view.handler.getIsDisabled()).toBe(true);
		expect(view.container.classList.contains('u-display--none')).toBe(true);
		expect(view.openInput.disabled).toBe(true);
		expect(view.openInput.dataset.repeaterHiddenDisabled).toBe('true');
		expect(view.ownedByField.disabled).toBe(true);
		expect(view.ownedByField.dataset.repeaterHiddenDisabled).toBeUndefined();

		view.setPasses(true);
		view.handler.validate();

		expect(view.handler.getIsDisabled()).toBe(false);
		expect(view.openInput.disabled).toBe(false);
		expect(view.openInput.dataset.repeaterHiddenDisabled).toBeUndefined();
		expect(view.ownedByField.disabled).toBe(true);
	});
});
