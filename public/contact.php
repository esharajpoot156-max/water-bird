<?php
// Receives the contact form and emails the enquiry through Brevo
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// Settings (the sender is set in brevo-config.php)
$to    = 'esharajpoot156@gmail.com';          // who receives enquiries
$limit = 50;                                 // max enquiries per IP per hour

// Sends a JSON reply and stops
function respond($code, $success) {
    http_response_code($code);
    echo json_encode(['success' => $success]);
    exit;
}

// Only accept JSON sent by POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(405, false);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) respond(415, false);

// Read the data and refuse very large requests
$raw = file_get_contents('php://input', false, null, 0, 20001);
if (strlen($raw) > 20000) respond(413, false);
$data = json_decode($raw, true);
if (!is_array($data)) respond(400, false);

// Returns one trimmed text value
function field($data, $key) {
    return isset($data[$key]) && is_string($data[$key]) ? trim($data[$key]) : '';
}

// Removes line breaks from single-line fields
function oneLine($text) {
    return trim(preg_replace('/[\r\n\t]+/', ' ', $text));
}

// Spam trap: bots fill the hidden field, so pretend it worked
if (field($data, 'website') !== '') respond(200, true);

$name    = oneLine(field($data, 'name'));
$company = oneLine(field($data, 'company'));
$phone   = oneLine(field($data, 'phone'));
$email   = oneLine(field($data, 'email'));
$service = oneLine(field($data, 'service'));
$message = field($data, 'message');

// Validate again on the server (limits are in bytes)
if ($name === '' || strlen($name) > 320) respond(422, false);
if (!preg_match('/^[0-9+ \-]{7,20}$/', $phone)) respond(422, false);
if ($message === '' || strlen($message) > 8000) respond(422, false);
if (strlen($company) > 400 || strlen($service) > 100) respond(422, false);
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) respond(422, false);

// Rate limit: remembers recent send times for each IP
$file = sys_get_temp_dir() . '/wb_' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
$handle = fopen($file, 'c+');
if ($handle) {
    flock($handle, LOCK_EX); // one request at a time
    $times = json_decode(stream_get_contents($handle), true) ?: [];
    $times = array_filter($times, fn($t) => $t > time() - 3600);
    if (count($times) >= $limit) respond(429, false);
    $times[] = time();
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode(array_values($times)));
    fclose($handle);
}

// Build the email
$body = "Name: $name\nCompany: $company\nPhone: $phone\n"
      . "Email: $email\nService: $service\n\nMessage:\n$message\n";

// Load the secret key from outside the website folder
$configFile = dirname(__DIR__, 2) . '/brevo-config.php';
if (!is_file($configFile)) respond(500, false);
$config = require $configFile;

$mail = [
    'sender'      => ['name' => 'Water Bird Website', 'email' => $config['sender']],
    'to'          => [['email' => $to]],
    'subject'     => 'New website enquiry',
    'textContent' => $body,
];
// Lets the client reply directly to the visitor
if ($email !== '') $mail['replyTo'] = ['email' => $email];

// Send through Brevo's API
$request = curl_init('https://api.brevo.com/v3/smtp/email');
curl_setopt_array($request, [
    CURLOPT_POST           => true,
    CURLOPT_HTTPHEADER     => ['api-key: ' . $config['api_key'], 'Content-Type: application/json'],
    CURLOPT_POSTFIELDS     => json_encode($mail),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 15,
]);
$response = curl_exec($request);
$status = curl_getinfo($request, CURLINFO_HTTP_CODE);

// TEMPORARY: prints the reason in the PHP terminal
error_log("Brevo status: $status | " . curl_error($request) . " | $response");

// Brevo returns 201 when it accepts the email
$sent = $status === 201;
respond($sent ? 200 : 500, $sent);