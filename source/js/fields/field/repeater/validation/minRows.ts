class MinRows implements ValidationControlInterface {
	private repeater!: RepeaterInterface;

	constructor(private modularityFrontendFormLang: ModularityFrontendFormLang) {}

	public init(repeater: RepeaterInterface): void {
		this.repeater = repeater;
	}

	public isInvalid(): false | ValidationControlInterface {
		const min = this.repeater.getValidateMinRows();
		if (!Number.isFinite(min) || min < 1) {
			return false;
		}

		return this.repeater.getRowCount() < min ? this : false;
	}

	public getFailedValidationMessage(): string {
		const min = this.repeater.getValidateMinRows();
		if (min <= 1) {
			return this.modularityFrontendFormLang.errorRepeaterMinRows ?? 'Add at least one row.';
		}

		const template = this.modularityFrontendFormLang.errorRepeaterMinRowsPlural ?? 'Add at least %d rows.';
		return template.replace('%d', String(min));
	}
}

export default MinRows;
