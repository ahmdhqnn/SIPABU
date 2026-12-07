<?php

namespace App\Services;

use BaconQrCode\Renderer\Color\Rgb;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\Fill;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;

class QrCodeService
{
    public function svg(string $payload, int $size = 220, int $margin = 2): string
    {
        $fill = Fill::uniformColor(new Rgb(255, 255, 255), new Rgb(13, 14, 17));
        $renderer = new ImageRenderer(
            new RendererStyle($size, $margin, null, null, $fill),
            new SvgImageBackEnd
        );

        return (new Writer($renderer))->writeString($payload);
    }
}
