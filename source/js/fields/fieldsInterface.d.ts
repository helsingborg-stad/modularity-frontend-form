interface FieldsInitiatorInterface {
	init(fieldBuilder: FieldBuilderInterface): void;
	initializeConditionals(fields: FieldsObject): void;
}

interface FieldInterface {
	init(conditionBuilder: ConditionBuilderInterface): void;
	getName(): string;
	getFieldContainer(): HTMLElement;
	getConditionsHandler(): ConditionsHandlerInterface;
	getConditionValidator(): ConditionValidatorInterface;
	getValidator(): FieldValidatorInterface;
	isRequired(): boolean;
	getValueLoader(): FieldValueLoaderInterface;
	hasValue(): boolean;
}

interface CheckboxInterface extends FieldInterface {
	getChoices(): NodeListOf<HTMLInputElement>;
	getSelectedChoices(): string[];
}

interface RepeaterInterface extends FieldInterface {
	getRowCount(): number;
	getMinRows(): number;
	getValidateMinRows(): number;
	getMaxRows(): number;
	reapplyNestedControlState(): void;
}

interface RadioInterface extends FieldInterface {
	getChoices(): NodeListOf<HTMLInputElement>;
	getSelectedChoice(): string;
}

interface BasicInterface extends FieldInterface {
	getField(): HTMLInputElement;
}

interface TextAreaInterface extends FieldInterface {
	getField(): HTMLTextAreaElement;
}

interface GoogleMapInterface extends FieldInterface {
	getOpenstreetmap(): OpenstreetmapInterface;
	getHiddenField(): HTMLInputElement;
}

interface WysiwygInterface extends FieldInterface {
	getEditor(): EditorInterface;
	getHiddenField(): HTMLInputElement;
}

interface SelectInterface extends FieldInterface {
	getField(): HTMLSelectElement;
	getOptions(): NodeListOf<HTMLOptionElement>;
	getSelectedOptions(): string[];
}

interface FieldBuilderInterface {
	build(field: HTMLElement, type: string, step: string): FieldInterface;
	getFieldsObject(): FieldsObject;
	getFieldsStepObject(): FieldsStepObject;
	removeField(name: string, stepId: string): void;
}

interface StepValidatorInterface {
	init(builder: FieldBuilderInterface): void;
	getInvalidSteps(): string[];
	validateSteps(): boolean;
	validateStep(stepId: string): boolean;
}

interface BasicValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: BasicInterface): void;
}

interface CheckboxValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: CheckboxInterface): void;
}

interface FileValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: FileInterface): void;
}

interface RadioValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: RadioInterface): void;
}

interface GoogleMapValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: GoogleMapInterface): void;
}

interface RepeaterValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: RepeaterInterface): void;
}

interface SelectValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: SelectInterface): void;
}

interface TextAreaValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: TextAreaInterface): void;
}

interface WysiwygValueLoaderInterface extends FieldValueLoaderInterface {
	init(field: WysiwygInterface): void;
}

interface FieldValueLoaderInterface {
	load(value: any): void;
}

interface FieldValidatorInterface {
	setServerError?(message: string): void;
	init(field: FieldInterface): void;
	validate(): boolean;
}

interface FieldValidatorUIHandlerInterface {
	init(field: FieldInterface): void;
	addInvalidNotice(message: string): void;
	removeInvalidNotice(): void;
	updateInvalidNotice(message: string): void;
}

interface ValidationControlInterface {
	init(field: FieldInterface): void;
	isInvalid(): false | ValidationControlInterface;
	getFailedValidationMessage(): string;
}

interface ConditionsHandlerInterface {
	init(parent: FieldInterface, conditionsBuilder: ConditionBuilderInterface): void;
	getConditions(): ConditionInterface[];
	getIsDisabled(): boolean;
	validate(): void;
	addValueChangeListener(field: FieldInterface): void;
	checkConditions(): void;
}

interface ConditionValidatorInterface {
	init(parent: FieldInterface): void;
	validate(condition: Condition): boolean;
}

type FieldsObject = {
	[key: string]: FieldInterface;
};

type FieldsStepObject = {
	[key: string]: {
		[key: string]: FieldInterface;
	};
};

type ValidationFieldsObject = {
	[key: string]: {
		[key: string]: FieldValidatorInterface;
	};
};
