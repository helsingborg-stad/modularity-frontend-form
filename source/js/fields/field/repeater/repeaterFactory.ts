import FieldValidator from '../../validation/fieldValidator';
import FieldValidatorUIHandler from '../../validation/UI/fieldValidatorUIHandler';
import NullFieldFactory from '../nullField/nullFieldFactory';
import RepeaterConditionsHandler from './condition/repeaterConditionsHandler';
import RepeaterConditionValidator from './condition/repeaterConditionValidator';
import RepeaterValueLoader from './load/repeaterValueLoader';
import Repeater from './repeater';
import RepeaterUIFactory from './UI/repeaterUIFactory';
import MinRows from './validation/minRows';

class RepeaterFactory {
	public static create(
		fieldBuilder: FieldBuilderInterface,
		fieldsInitiator: FieldsInitiatorInterface,
		field: HTMLElement,
		name: string,
		unstructuredConditions: any,
		notices: NoticeInterface,
		stepId: string,
		modularityFrontendFormLang: ModularityFrontendFormLang,
	): FieldInterface {
		const addRowButton = field.querySelector('[data-js-repeater-add-row]') as HTMLButtonElement;
		if (!addRowButton) {
			console.error('Failed to find add row button for repeater');
			return NullFieldFactory.create(field, 'repeater', name, unstructuredConditions, notices, stepId);
		}

		const repeaterUI = RepeaterUIFactory.createRepeater(fieldBuilder, fieldsInitiator, field, addRowButton, stepId);

		if (!repeaterUI) {
			console.error('Failed to create repeater UI instance');
			return NullFieldFactory.create(field, 'repeater', name, unstructuredConditions, notices, stepId);
		}

		return new Repeater(
			field,
			name,
			repeaterUI,
			new RepeaterConditionValidator(),
			new RepeaterConditionsHandler(unstructuredConditions),
			new FieldValidator(new FieldValidatorUIHandler(notices), [new MinRows(modularityFrontendFormLang)]),
			new RepeaterValueLoader(repeaterUI),
		);
	}
}

export default RepeaterFactory;
