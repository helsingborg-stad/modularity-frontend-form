class StepValidator implements StepValidatorInterface {
	private builder!: FieldBuilderInterface;
	private invalidSteps: string[] = [];

	public init(builder: FieldBuilderInterface): void {
		this.builder = builder;
	}

	public getInvalidSteps(): string[] {
		return [...this.invalidSteps].sort((a, b) => Number(a) - Number(b));
	}

	public validateSteps(): boolean {
		const fieldsStepObject = this.builder.getFieldsStepObject();

		this.invalidSteps = [];
		for (const stepId in fieldsStepObject) {
			this.validateStep(stepId);
		}

		return this.invalidSteps.length === 0;
	}

	public validateStep(stepId: string): boolean {
		const fields = this.builder.getFieldsStepObject()[stepId];

		if (!fields) {
			console.error(`No fields found for step ${stepId}`);
			return true;
		}

		const valid = !Object.values(fields)
			.filter((field) => !this.isHiddenFromValidation(field))
			.map((field) => field.getValidator().validate())
			.includes(false);

		if (!valid && !this.invalidSteps.includes(stepId)) {
			this.invalidSteps.push(stepId);
		}

		if (valid && this.invalidSteps.includes(stepId)) {
			this.invalidSteps = this.invalidSteps.filter((id) => id !== stepId);
		}

		return valid;
	}

	private isHiddenFromValidation(field: FieldInterface): boolean {
		if (field.getConditionsHandler().getIsDisabled()) {
			return true;
		}

		const fields = this.builder.getFieldsObject();
		let node = field.getFieldContainer().parentElement;
		while (node) {
			const name = node.getAttribute('data-js-field-name');
			if (name && fields[name]?.getConditionsHandler().getIsDisabled()) {
				return true;
			}
			node = node.parentElement;
		}

		return false;
	}
}

export default StepValidator;
