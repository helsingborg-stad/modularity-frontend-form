type ModularityFrontendFormData = {
	placeSearchApiUrl: string;
	mapStyle?: import('@helsingborg-stad/openstreetmap').MapStyle;
	apiRoutes?: array;
};

type ModularityFrontendFormLang = {
	noResultsFound?: string;
	searchPlaceholder?: string;
	next?: string;
	previous?: string;
	submit?: string;
	atLeastOneValueIsRequired?: string;
	loading?: string;
	errorMap?: string;
	errorWysiwyg?: string;
	errorRequired?: string;
	errorRepeaterMinRows?: string;
	errorRepeaterMinRowsPlural?: string;

	loadingSuccessful?: string;

	submitInit?: string;
	submitUrlError?: string;
	submitError?: string;
	submitSuccess?: string;

	populateError?: string;

	communicationError?: string;

	nonceRequest?: string;
	nonceUrlMissing?: string;
	nonceRequestFailed?: string;
	nonceRequestSuccess?: string;

	statusTitleLoading?: string;
	statusTitleSuccess?: string;
	statusTitleError?: string;
	statusTitleSubmitting?: string;

	bold?: string;
	italic?: string;
	underline?: string;
	strikeThrough?: string;
	ulist?: string;
	olist?: string;
	link?: string;
	blockquote?: string;
	heading?: string;
	subheading?: string;
};
