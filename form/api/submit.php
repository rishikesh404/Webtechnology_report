<?php
/**
 * Validates a student course registration submission and returns JSON.
 * No data is stored on the server.
 */

header('Content-Type: application/json; charset=utf-8');

const VALID_GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
const VALID_BRANCHES = [
    'Computer Science (CSE)',
    'Information Science (ISE)',
    'AI & Machine Learning',
    'Electronics (ECE)',
    'Mechanical Engineering',
];
const SCORE_LIMITS = [
    'Percentage' => 100,
    'CGPA' => 10,
];

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function input(string $key): string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}

function str_len(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, [
        'ok' => false,
        'message' => 'Only POST requests are accepted.',
    ]);
}

$fields = [
    'full_name',
    'usn',
    'dob',
    'phone',
    'email',
    'gender',
    'address',
    'branch',
    'score_type',
    'score',
    'comments',
    'declaration',
];

$data = [];
foreach ($fields as $field) {
    $data[$field] = input($field);
}

$data['usn'] = strtoupper($data['usn']);
$errors = [];

if (str_len($data['full_name']) < 2 || str_len($data['full_name']) > 60
    || !preg_match("/^[A-Za-z .'-]+$/", $data['full_name'])) {
    $errors['full_name'] = 'Enter your name using letters only (2 to 60 characters).';
}

if (!preg_match('/^[A-Z0-9]{5,15}$/', $data['usn'])) {
    $errors['usn'] = 'Enter a valid USN or roll number (5 to 15 alphanumeric characters).';
}

$age = null;
$dob = DateTimeImmutable::createFromFormat('!Y-m-d', $data['dob']);
if (!$dob || $dob->format('Y-m-d') !== $data['dob']) {
    $errors['dob'] = 'Enter a valid date of birth.';
} else {
    $age = $dob->diff(new DateTimeImmutable('today'))->y;
    if ($age < 15 || $age > 100) {
        $errors['dob'] = 'Enter a valid date of birth (age 15 to 100).';
    }
}

$digits = preg_replace('/\D/', '', $data['phone']);
if (strlen($digits) < 10 || strlen($digits) > 12) {
    $errors['phone'] = 'Enter a valid phone number (10 to 12 digits).';
}

if (str_len($data['email']) > 100 || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Enter a valid email address.';
}

if (!in_array($data['gender'], VALID_GENDERS, true)) {
    $errors['gender'] = 'Select a valid gender option.';
}

if (str_len($data['address']) < 5 || str_len($data['address']) > 250) {
    $errors['address'] = 'Enter your address (5 to 250 characters).';
}

if (!in_array($data['branch'], VALID_BRANCHES, true)) {
    $errors['branch'] = 'Select a valid course or branch.';
}

if (!array_key_exists($data['score_type'], SCORE_LIMITS)) {
    $errors['score_type'] = 'Select a valid score type.';
} elseif (!is_numeric($data['score'])) {
    $errors['score'] = 'Enter a numeric score.';
} else {
    $max = SCORE_LIMITS[$data['score_type']];
    $num = (float) $data['score'];
    if ($num < 0 || $num > $max) {
        $errors['score'] = "Enter a score between 0 and {$max} for {$data['score_type']}.";
    }
}

if (str_len($data['comments']) > 200) {
    $errors['comments'] = 'Comments must be 200 characters or fewer.';
}

if ($data['declaration'] !== 'yes') {
    $errors['declaration'] = 'Please confirm the declaration.';
}

if ($errors) {
    respond(422, [
        'ok' => false,
        'message' => 'Please correct the highlighted fields.',
        'errors' => $errors,
    ]);
}

unset($data['declaration']);
$data['age'] = $age;

respond(200, [
    'ok' => true,
    'reference' => 'REG-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3))),
    'submitted_at' => date(DATE_ATOM),
    'data' => $data,
]);
