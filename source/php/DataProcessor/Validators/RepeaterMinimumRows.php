<?php

namespace ModularityFrontendForm\DataProcessor\Validators;

use AcfService\AcfService;
use ModularityFrontendForm\Api\RestApiResponseStatusEnums;
use ModularityFrontendForm\Config\ConfigInterface;
use ModularityFrontendForm\Config\ModuleConfigInterface;
use ModularityFrontendForm\DataProcessor\Validators\Result\ValidationResult;
use ModularityFrontendForm\DataProcessor\Validators\Result\ValidationResultInterface;
use WP_Error;
use WP_REST_Request;
use WpService\WpService;

/**
 * Rejects a submit whose visible repeater has fewer rows than it requires.
 *
 * A repeater that is hidden by conditional logic is not required. Rows that
 * are present are still checked by the field validator.
 */
class RepeaterMinimumRows implements ValidatorInterface
{
    public function __construct(
        private WpService $wpService,
        private AcfService $acfService,
        private ConfigInterface $config,
        private ModuleConfigInterface $moduleConfigInstance,
        private ValidationResultInterface $validationResult = new ValidationResult()
    ) {
    }

    public function validate(array $data, WP_REST_Request $request): ?ValidationResultInterface
    {
        unset($request);

        $fieldKeys = $this->moduleConfigInstance->getFieldKeysRegisteredAsFormFields('key', true, false) ?? [];
        $fields = [];
        foreach ($fieldKeys as $fieldKey) {
            $field = $this->acfService->acfGetField($fieldKey);
            if (is_array($field) && isset($field['key'])) {
                $fields[$field['key']] = $field;
            }
        }

        foreach ($fields as $field) {
            if (($field['type'] ?? '') !== 'repeater') {
                continue;
            }

            $min = $this->minimumRows($field);
            if ($min < 1 || !$this->isFieldActive($field, $data, $fields)) {
                continue;
            }

            if ($this->submittedRowCount($data, (string) $field['key']) >= $min) {
                continue;
            }

            $message = $min === 1
                ? $this->wpService->__('Add at least one row.', 'modularity-frontend-form')
                : sprintf(
                    $this->wpService->__('Add at least %d rows.', 'modularity-frontend-form'),
                    $min
                );
            $input = $this->config->getFieldNamespace() . '[' . $field['key'] . ']';

            $this->validationResult->setError(new WP_Error(
                RestApiResponseStatusEnums::ValidationError->value,
                $message,
                [
                    'status' => 400,
                    'field_errors' => [
                        ['input' => $input, 'message' => $message],
                    ],
                ]
            ));
        }

        return $this->validationResult;
    }

    /**
     * @param array<string, mixed> $field
     */
    private function minimumRows(array $field): int
    {
        $min = (int) ($field['min'] ?? 0);
        $required = $field['required'] ?? 0;
        $isRequired = $required === 1 || $required === '1' || $required === true;
        if ($isRequired && $min < 1) {
            return 1;
        }

        return max(0, $min);
    }

    /**
     * @param array<string, mixed> $data
     * @param array<string, array<string, mixed>> $fields
     * @param array<string, bool> $stack
     */
    private function isFieldActive(array $field, array $data, array $fields, array $stack = []): bool
    {
        $key = (string) ($field['key'] ?? '');
        if ($key !== '' && isset($stack[$key])) {
            return false;
        }

        $logic = $field['conditional_logic'] ?? null;
        if (empty($logic) || !is_array($logic)) {
            return true;
        }

        if ($key !== '') {
            $stack[$key] = true;
        }

        foreach ($logic as $group) {
            if (!is_array($group) || $group === []) {
                continue;
            }

            $groupMatches = true;
            foreach ($group as $rule) {
                if (!$this->ruleMatches($rule, $data, $fields, $stack)) {
                    $groupMatches = false;
                    break;
                }
            }

            if ($groupMatches) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param mixed $rule
     * @param array<string, mixed> $data
     * @param array<string, array<string, mixed>> $fields
     * @param array<string, bool> $stack
     */
    private function ruleMatches(mixed $rule, array $data, array $fields, array $stack): bool
    {
        if (!is_array($rule) || empty($rule['field']) || !is_string($rule['field'])) {
            return false;
        }

        $controller = $fields[$rule['field']] ?? null;
        if (is_array($controller) && !$this->isFieldActive($controller, $data, $fields, $stack)) {
            return false;
        }

        return $this->compare(
            (string) ($rule['operator'] ?? '=='),
            $this->submittedValue($data, $rule['field']),
            (string) ($rule['value'] ?? '')
        );
    }

    /**
     * @param array<string, mixed> $data
     */
    private function submittedValue(array $data, string $fieldKey): mixed
    {
        $fields = $data[$this->config->getFieldNamespace()] ?? [];
        if (!is_array($fields) || !array_key_exists($fieldKey, $fields)) {
            return null;
        }

        return $fields[$fieldKey];
    }

    /**
     * @param array<string, mixed> $data
     */
    private function submittedRowCount(array $data, string $fieldKey): int
    {
        $rows = $this->submittedValue($data, $fieldKey);
        if (!is_array($rows)) {
            return 0;
        }

        $count = 0;
        foreach ($rows as $row) {
            if (is_array($row)) {
                $count++;
            }
        }

        return $count;
    }

    private function compare(string $operator, mixed $actual, string $expected): bool
    {
        if (is_array($actual)) {
            $values = array_map(static fn ($value): string => (string) $value, $actual);

            return match ($operator) {
                '==', '=', '===', '==contains' => in_array($expected, $values, true),
                '!=', '!==', '!=contains' => !in_array($expected, $values, true),
                '==empty' => $values === [],
                '!=empty' => $values !== [],
                default => false,
            };
        }

        $value = match ($actual) {
            null => '',
            true => '1',
            false => '0',
            default => (string) $actual,
        };

        return match ($operator) {
            '==', '=', '===', '==contains' => $value === $expected,
            '!=', '!==', '!=contains' => $value !== $expected,
            '==empty' => $value === '' || $value === '0',
            '!=empty' => $value !== '' && $value !== '0',
            '>' => is_numeric($value) && is_numeric($expected) && (float) $value > (float) $expected,
            '<' => is_numeric($value) && is_numeric($expected) && (float) $value < (float) $expected,
            default => false,
        };
    }
}
