<?php

require __DIR__ . '/common.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    cavemen_json_response(405, ['error' => 'Method not allowed']);
    exit;
}

$eventKey = strtolower(trim((string) ($_GET['event'] ?? 'asali')));
$isDahk = $eventKey === 'dahk';
$isAsaliTwo = $eventKey === 'asali2' || $eventKey === 'asali-2';

if ($isDahk) {
    $reg = [
        'fullName' => 'Preview Guest',
        'ticketCode' => 'DAHK-PREVIEW-001',
        'attendanceType' => 'DAHK Package',
        'ticketPriceNaira' => 20000,
        'paymentStatus' => 'paid',
    ];
    $eventName = cavemen_dahk_event_name();
    $txRef = 'cavemen-dahk-preview-tx-ref';
} elseif ($isAsaliTwo) {
    $reg = [
        'fullName' => 'Preview Guest',
        'ticketCode' => 'ASALI2-PREVIEW-001',
        'attendanceType' => 'Asali 2.0',
        'ticketPriceNaira' => 25000,
        'paymentStatus' => 'paid',
    ];
    $eventName = cavemen_asali_two_event_name();
    $txRef = 'cavemen-asali-2-preview-tx-ref';
} else {
    $reg = [
        'fullName' => 'Preview Guest',
        'ticketCode' => 'ASALI-PREVIEW-001',
        'attendanceType' => 'Audience',
        'ticketPriceNaira' => 4000,
        'paymentStatus' => 'paid',
    ];
    $eventName = cavemen_event_name();
    $txRef = 'cavemen-asali-preview-tx-ref';
}

require_once cavemen_site_root() . '/lib/AsaliTicketPdfHtml.php';
require_once cavemen_site_root() . '/lib/CavemenTicketQr.php';

$venue = $isAsaliTwo ? cavemen_asali_two_venue() : cavemen_event_venue($isDahk);
$qrPng = CavemenTicketQr::pngBytes($txRef);
$previewOptions = [
    'isDahk' => $isDahk,
    'eventWhen' => $isAsaliTwo
        ? cavemen_asali_two_when()
        : ($isDahk ? cavemen_event_when(true) : 'Saturday 12 September 2026 · 6:00 PM'),
];
if ($isAsaliTwo) {
    $previewOptions['seriesLabel'] = 'ASALI 2.0';
}
$html = AsaliTicketPdfHtml::build($reg, $eventName, $venue, $txRef, $qrPng, $previewOptions);

header('Content-Type: text/html; charset=UTF-8');
header('X-Robots-Tag: noindex, nofollow');
echo $html;
