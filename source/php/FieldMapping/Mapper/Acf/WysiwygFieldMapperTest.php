<?php

namespace ModularityFrontendForm\FieldMapping\Mapper\Acf;

use ModularityFrontendForm\Config\Config;
use ModularityFrontendForm\FieldMapping\Mapper;
use PHPUnit\Framework\TestCase;
use WpService\WpService;

class WysiwygFieldMapperTest extends TestCase
{
    private const VIEW = __DIR__ . '/../../../Module/views/fields/wysiwyg.blade.php';

    public function testMapsInstructionsToDescription(): void
    {
        $mapped = $this->mapper()->map($this->wysiwygField('Describe the offer.'));

        self::assertSame('wysiwyg', $mapped['view']);
        self::assertSame('Describe the offer.', $mapped['description']);
    }

    public function testMapsEmptyInstructionsToEmptyDescription(): void
    {
        $mapped = $this->mapper()->map($this->wysiwygField(''));

        self::assertSame('', $mapped['description']);
    }

    public function testRequiredFieldIsMarkedForTheEditorValidator(): void
    {
        $mapped = $this->mapper()->map($this->wysiwygField('', true));

        self::assertSame('required', $mapped['attributeList']['data-js-required']);
        self::assertArrayNotHasKey('required', $mapped);
        self::assertContains('mod-frontend-form__wysiwyg', $mapped['classList']);
    }

    /**
     * The plugin has no Blade renderer in its test setup, so this guards the view contract:
     * the mapped description must be printed, escaped, in a c-field__description element
     * between the label and the editor's hidden field.
     */
    public function testViewRendersTheDescriptionBetweenLabelAndEditor(): void
    {
        $view = (string) file_get_contents(self::VIEW);

        $condition   = strpos($view, "@if (!empty(\$field['description']))");
        $cssClass    = strpos($view, "'c-field__description'");
        $output      = strpos($view, "{{ \$field['description'] }}");
        $label       = strpos($view, "{{ \$field['label'] }}");
        $hiddenField = strpos($view, "'data-js-wysiwyg-hidden-field'");

        self::assertNotFalse($condition, 'The view must only print a description when there is one.');
        self::assertNotFalse($cssClass, 'The description must use the c-field__description class.');
        self::assertNotFalse($output, 'The description must be printed escaped.');
        self::assertGreaterThan($label, $condition, 'The description must come after the label.');
        self::assertLessThan($hiddenField, $output, 'The description must come before the editor.');
    }

    private function mapper(): Mapper
    {
        $wpService = $this->createMock(WpService::class);
        return new Mapper($wpService, (object) ['errorRequired' => 'Required'], new Config($wpService, 'test'));
    }

    private function wysiwygField(string $instructions, bool $required = false): array
    {
        return [
            'type' => 'wysiwyg', 'key' => 'field_description', 'label' => 'Description',
            'instructions' => $instructions, 'required' => $required,
            'conditional_logic' => false,
            'wrapper' => ['id' => '', 'class' => ''],
        ];
    }
}
