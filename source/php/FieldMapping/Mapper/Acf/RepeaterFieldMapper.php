<?php

namespace ModularityFrontendForm\FieldMapping\Mapper\Acf;

use ModularityFrontendForm\FieldMapping\Mapper\Interfaces\FieldMapperInterface;
use ModularityFrontendForm\FieldMapping\Mapper\Traits\FieldMapperConstruct;
use ModularityFrontendForm\FieldMapping\Mapper\Traits\FieldMapperGetInstance;

use ModularityFrontendForm\FieldMapping\Mapper;

class RepeaterFieldMapper implements FieldMapperInterface
{
    use FieldMapperConstruct;
    use FieldMapperGetInstance;
    private array $keyRewrites = [];
    private string $rowReplaceKey = 'MOD_FRONTEND_FORM_REPEATER_ROW_INDEX_REPLACE';

    public function map(): array
    {
        $subfields = [];

        foreach ($this->field['sub_fields'] as $subfield) {
            $this->keyRewrites[
                $subfield['key']
            ] = '[' . $this->field['key'] . '][' . $this->rowReplaceKey . '][' . $subfield['key'] . ']';
        }

        // Subfields in a repeater needs to have unique keys and ids so we rewrite them here
        foreach ($this->field['sub_fields'] as $index => $subfield) {
            $subfield['key'] = $this->keyRewrites[$subfield['key']];
            $subfield['conditional_logic'] =  $this->rewriteConditionalLogic($subfield['conditional_logic']) ?? null;
            $subfield['wrapper']['id']  = $subfield['key'] . '_' . $index;

            $mappedSubfield = (new Mapper($this->wpService, $this->lang, $this->config))->map($subfield);

            if(!is_null($mappedSubfield)) {
                $subfields[] = array_merge($mappedSubfield, [
                    'size' => 'sm',
                ]);
            }
        }

        $mapped = (new BasicFieldMapper($this->field, $this->lang, 'repeater'))->map();

        // `min` still pre-builds rows. `required` only raises the number of rows
        // that must exist before the step continues, so a hidden required
        // repeater does not start life with a blank required row.
        $autoMin = (int) ($this->field['min'] ?: 0);
        $validateMin = $autoMin;
        if (!empty($mapped['required']) && $validateMin < 1) {
            $validateMin = 1;
        }
        unset($mapped['required']);

        $mapped['fields'] = $subfields;
        $mapped['min']    = $autoMin;
        $mapped['max']    = (int) ($this->field['max'] ?: 100);

        $mapped['attributeList']['data-js-min-rows'] = $autoMin;
        $mapped['attributeList']['data-js-max-rows'] = $mapped['max'];
        $mapped['attributeList']['data-js-validate-min-rows'] = $validateMin;
        if ($validateMin > 0) {
            $mapped['attributeList']['data-js-required'] = 'true';
        }
        $mapped['buttonLabel'] = $this->field['button_label'] ?: $this->lang->newRow;

        $mapped['classList'][] = 'mod-frontend-form__repeater';
        $mapped['classList'][] = 'o-layout-grid';

        return $mapped;
    }

    private function rewriteConditionalLogic($logic)
    {
        if (!is_array($logic)) {
            return $logic;
        }

        foreach ($logic as $groupIndex => $group) {
            foreach ($group as $ruleIndex => $rule) {
                if (isset($this->keyRewrites[$rule['field']])) {
                    $logic[$groupIndex][$ruleIndex]['field'] = $this->keyRewrites[$rule['field']];
                }
            }
        }

        return $logic;
    }
}