<?php

/**
 * Router for PHP’s built-in server (.htaccess is ignored by `php -S`).
 *
 * From the `site/` directory:
 *   php -S localhost:8080 router.php
 *
 * Then open http://localhost:8080/dahk-seasons/register/
 */
declare(strict_types=1);

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$norm = $path !== '/' ? rtrim($path, '/') : '/';

$map = [
    '/api/health' => __DIR__ . '/api/health.php',
    '/api/health.php' => __DIR__ . '/api/health.php',
    '/api/products' => __DIR__ . '/api/products.php',
    '/api/products.php' => __DIR__ . '/api/products.php',
    '/api/asali-registrations' => __DIR__ . '/api/asali-registrations.php',
    '/api/asali-registrations.php' => __DIR__ . '/api/asali-registrations.php',
    '/api/asali-two-registrations' => __DIR__ . '/api/asali-two-registrations.php',
    '/api/asali-two-registrations.php' => __DIR__ . '/api/asali-two-registrations.php',
    '/api/asali-campus-registrations' => __DIR__ . '/api/asali-campus-registrations.php',
    '/api/asali-campus-registrations.php' => __DIR__ . '/api/asali-campus-registrations.php',
    '/api/asali-payment-status' => __DIR__ . '/api/asali-payment-status.php',
    '/api/asali-payment-status.php' => __DIR__ . '/api/asali-payment-status.php',
    '/api/asali-ticket.pdf' => __DIR__ . '/api/asali-ticket-pdf.php',
    '/api/asali-ticket-pdf.php' => __DIR__ . '/api/asali-ticket-pdf.php',
    '/api/dahk-registrations' => __DIR__ . '/api/dahk-registrations.php',
    '/api/dahk-registrations.php' => __DIR__ . '/api/dahk-registrations.php',
    '/api/dahk-payment-status' => __DIR__ . '/api/dahk-payment-status.php',
    '/api/dahk-payment-status.php' => __DIR__ . '/api/dahk-payment-status.php',
    '/api/dahk-ticket.pdf' => __DIR__ . '/api/dahk-ticket-pdf.php',
    '/api/dahk-ticket-pdf.php' => __DIR__ . '/api/dahk-ticket-pdf.php',
    '/api/ticket-preview' => __DIR__ . '/api/ticket-preview.php',
    '/api/ticket-preview.php' => __DIR__ . '/api/ticket-preview.php',
    '/api/tatsuniya-registrations' => __DIR__ . '/api/tatsuniya-registrations.php',
    '/api/tatsuniya-registrations.php' => __DIR__ . '/api/tatsuniya-registrations.php',
    '/api/tatsuniya-payment-status' => __DIR__ . '/api/tatsuniya-payment-status.php',
    '/api/tatsuniya-payment-status.php' => __DIR__ . '/api/tatsuniya-payment-status.php',
    '/api/kanti-orders' => __DIR__ . '/api/kanti-orders.php',
    '/api/kanti-orders.php' => __DIR__ . '/api/kanti-orders.php',
    '/api/kanti-payment-status' => __DIR__ . '/api/kanti-payment-status.php',
    '/api/kanti-payment-status.php' => __DIR__ . '/api/kanti-payment-status.php',
    '/api/hosted-pay' => __DIR__ . '/api/hosted-pay.php',
    '/api/hosted-pay.php' => __DIR__ . '/api/hosted-pay.php',
    '/api/webhooks/flutterwave' => __DIR__ . '/api/webhooks/flutterwave.php',
];

if (isset($map[$norm])) {
    require $map[$norm];
    return true;
}

return false;
