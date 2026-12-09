class RepeaterConditionsHandler implements ConditionsHandlerInterface {
	private fieldsObject: FieldsObject = {};
	private parent: RepeaterInterface | null = null;
	private conditions: ConditionInterface[] = [];
	private isDisabled: boolean = false;
	private controlObserver: MutationObserver | null = null;

	constructor(private unstructuredConditions: any) {}

	public init(parent: RepeaterInterface, conditionsBuilder: ConditionBuilderInterface): void {
		this.parent = parent;
		this.conditions = conditionsBuilder.build(this.unstructuredConditions);
	}

	private updateDisabled(disabled: boolean): void {
		if (this.parent && this.isDisabled !== disabled) {
			this.isDisabled = disabled;

			this.parent.getFieldContainer().classList.toggle('u-display--none', disabled);
			this.syncNestedControls(disabled);
			this.checkConditions();
		}
	}

	/**
	 * Required inputs inside a hidden repeater still fail constraint validation.
	 * Disable them while the repeater is hidden, and put back the ones this
	 * handler disabled when it is shown again.
	 */
	private syncNestedControls(hidden: boolean): void {
		const container = this.parent?.getFieldContainer();
		if (!container) {
			return;
		}

		if (hidden) {
			this.disableNestedControls(container);
			if (!this.controlObserver) {
				this.controlObserver = new MutationObserver(() => {
					if (this.isDisabled) {
						this.disableNestedControls(container);
					}
				});
				this.controlObserver.observe(container, {
					subtree: true,
					childList: true,
					attributes: true,
					attributeFilter: ['disabled'],
				});
			}
			return;
		}

		this.controlObserver?.disconnect();
		this.controlObserver = null;
		this.releaseNestedControls(container);
		this.parent?.reapplyNestedControlState();
	}

	private disableNestedControls(container: HTMLElement): void {
		container
			.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')
			.forEach((control) => {
				if (control.disabled && control.dataset.repeaterHiddenDisabled !== 'true') {
					return;
				}
				control.dataset.repeaterHiddenDisabled = 'true';
				control.disabled = true;
			});
	}

	private releaseNestedControls(container: HTMLElement): void {
		container
			.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')
			.forEach((control) => {
				if (control.dataset.repeaterHiddenDisabled !== 'true') {
					return;
				}
				delete control.dataset.repeaterHiddenDisabled;
				control.disabled = false;
			});
	}

	public validate(): void {
		let isValid: boolean = false;

		for (const condition of this.getConditions()) {
			if (condition.validate()) {
				isValid = true;
				break;
			}
		}

		this.updateDisabled(!isValid);
	}

	public getIsDisabled(): boolean {
		return this.isDisabled;
	}

	public getConditions(): ConditionInterface[] {
		return this.conditions;
	}

	public addValueChangeListener(field: FieldInterface): void {
		this.fieldsObject[field.getName()] = field;
	}

	public checkConditions(): void {
		for (const fieldName in this.fieldsObject) {
			this.fieldsObject[fieldName].getConditionsHandler().validate();
		}
	}
}

export default RepeaterConditionsHandler;
