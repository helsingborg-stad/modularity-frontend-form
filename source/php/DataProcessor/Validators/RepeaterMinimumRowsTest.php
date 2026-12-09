<?php

declare(strict_types=1);

namespace ModularityFrontendForm\DataProcessor\Validators;

use AcfService\AcfService;
use ModularityFrontendForm\Config\ConfigInterface;
use ModularityFrontendForm\Config\ModuleConfigInterface;
use ModularityFrontendForm\DataProcessor\Validators\Result\ValidationResultInterface;
use Brain\Monkey;
use PHPUnit\Framework\TestCase;
use WP_REST_Request;
use WpService\Implementations\FakeWpService;

final class RepeaterMinimumRowsTest extends TestCase
{
    protected function setUp(): void
    {
        Monkey\setUp();
        \Patchwork\redefine('WP_Error::__construct', function ($code = '', $message = '', $data = '') {
            $this->code = $code;
            $this->message = $message;
            $this->data = $data;
        });
        \Patchwork\redefine('WP_Error::get_error_message', function () {
            return $this->message;
        });
    }

    protected function tearDown(): void
    {
        Monkey\tearDown();
    }

    public function testRejectsVisibleRequiredRepeaterWithNoRows(): void
    {
        $result = $this->createMock(ValidationResultInterface::class);

        $result->expects(self::once())->method('setError')->with(self::callback(
            static fn ($error): bool => $error instanceof \WP_Error
                && $error->get_error_message() === 'Add at least one row.'
        ));

        $this->runValidator($result, [
            'mod-frontend-form' => [
                'field_toggle' => '1',
            ],
        ]);
    }

    public function testAllowsHiddenRepeaterWithNoRows(): void
    {
        $result = $this->createMock(ValidationResultInterface::class);
        $result->expects(self::never())->method('setError');

        $this->runValidator($result, [
            'mod-frontend-form' => [
                'field_toggle' => '0',
            ],
        ]);
    }

    public function testAllowsVisibleRepeaterThatContainsARow(): void
    {
        $result = $this->createMock(ValidationResultInterface::class);
        $result->expects(self::never())->method('setError');

        $this->runValidator($result, [
            'mod-frontend-form' => [
                'field_toggle' => '1',
                'field_repeater' => [
                    ['field_name' => ''],
                ],
            ],
        ]);
    }

    public function testIgnoresRepeaterThatIsNotRequired(): void
    {
        $result = $this->createMock(ValidationResultInterface::class);
        $result->expects(self::never())->method('setError');

        $this->runValidator($result, [
            'mod-frontend-form' => [
                'field_toggle' => '1',
            ],
        ], required: false);
    }

    private function runValidator(ValidationResultInterface $result, array $data, bool $required = true): void
    {
        $config = $this->createMock(ConfigInterface::class);
        $config->method('getFieldNamespace')->willReturn('mod-frontend-form');

        $module = $this->createMock(ModuleConfigInterface::class);
        $module->method('getFieldKeysRegisteredAsFormFields')->willReturn(['field_toggle', 'field_repeater']);

        $acf = $this->createMock(AcfService::class);
        $acf->method('acfGetField')->willReturnCallback(static function (string $key) use ($required): array {
            if ($key === 'field_toggle') {
                return [
                    'key' => 'field_toggle',
                    'type' => 'true_false',
                    'conditional_logic' => 0,
                ];
            }

            return [
                'key' => 'field_repeater',
                'label' => 'New organizers',
                'type' => 'repeater',
                'required' => $required ? 1 : 0,
                'min' => 0,
                'conditional_logic' => [
                    [
                        [
                            'field' => 'field_toggle',
                            'operator' => '==',
                            'value' => '1',
                        ],
                    ],
                ],
            ];
        });

        $wp = new FakeWpService([
            '__' => static fn (string $text): string => $text,
        ]);
        $request = $this->createMock(WP_REST_Request::class);
        $validator = new RepeaterMinimumRows($wp, $acf, $config, $module, $result);

        self::assertSame($result, $validator->validate($data, $request));
    }
}
