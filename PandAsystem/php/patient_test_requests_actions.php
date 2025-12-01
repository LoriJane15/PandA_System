<?php
// php/patient_test_requests_actions.php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Not authorized']);
    exit;
}

require_once 'db_connect.php';

$action = $_POST['action'] ?? '';

if ($action === 'save_request') {
    // Gather fields
    $requestDatetime = $_POST['request_datetime'] ?? '';
    $patientName     = trim($_POST['patient_name'] ?? '');
    $patientAge      = isset($_POST['patient_age']) ? (int)$_POST['patient_age'] : null;

    $department      = trim($_POST['department'] ?? '');
    $priority        = trim($_POST['priority'] ?? '');
    $status          = trim($_POST['status'] ?? 'Pending');

    $testType        = trim($_POST['test_type'] ?? '');
    $testPrice       = isset($_POST['test_price']) ? (float)$_POST['test_price'] : 0.0;

    $otherTestName   = trim($_POST['other_test_name'] ?? '');
    $otherTestPrice  = isset($_POST['other_test_price']) && $_POST['other_test_price'] !== ''
                        ? (float)$_POST['other_test_price']
                        : 0.0; // keep numeric for binding

    $packageName     = trim($_POST['package_name'] ?? 'NONE');
    $packagePrice    = isset($_POST['package_price']) ? (float)$_POST['package_price'] : 0.0;

    $execAddon       = isset($_POST['exec_addon']) ? 1 : 0;
    $diabAddon       = isset($_POST['diab_addon']) ? 1 : 0;

    $orderedBy       = trim($_POST['ordered_by'] ?? ($_SESSION['fullname'] ?? 'Staff'));
    $totalAmount     = isset($_POST['total_amount']) ? (float)$_POST['total_amount'] : 0.0;

    // Basic validation
    if (
        $requestDatetime === '' ||
        $patientName === '' ||
        $patientAge === null ||
        $department === '' ||
        $priority === '' ||
        $testType === '' ||
        $totalAmount <= 0
    ) {
        echo json_encode([
            'status'  => 'error',
            'message' => 'Please complete all required fields and ensure the total amount is greater than zero.'
        ]);
        exit;
    }

    // Normalize datetime (from datetime-local to MySQL DATETIME)
    $requestDatetime = str_replace('T', ' ', $requestDatetime);
    if (strlen($requestDatetime) === 16) {
        $requestDatetime .= ':00';
    }

    // Ensure department is present in lab_departments table
    if ($department !== '') {
        $stmtDept = $conn->prepare("INSERT IGNORE INTO lab_departments (department_name) VALUES (?)");
        if ($stmtDept) {
            $stmtDept->bind_param("s", $department);
            $stmtDept->execute();
            $stmtDept->close();
        }
    }

    // Insert request
    $sql = "INSERT INTO patient_test_requests (
                request_datetime,
                patient_name,
                patient_age,
                department,
                priority,
                status,
                test_type,
                test_price,
                other_test_name,
                other_test_price,
                package_name,
                package_price,
                exec_addon,
                diab_addon,
                total_amount,
                ordered_by
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        echo json_encode(['status' => 'error', 'message' => 'Prepare failed: ' . $conn->error]);
        exit;
    }

    // Types: s,s,i,s,s,s,s,d,s,d,s,d,i,i,d,s  => "ssissssdsdsdiids"
    $stmt->bind_param(
        "ssissssdsdsdiids",
        $requestDatetime,
        $patientName,
        $patientAge,
        $department,
        $priority,
        $status,
        $testType,
        $testPrice,
        $otherTestName,
        $otherTestPrice,
        $packageName,
        $packagePrice,
        $execAddon,
        $diabAddon,
        $totalAmount,
        $orderedBy
    );

    if (!$stmt->execute()) {
        echo json_encode(['status' => 'error', 'message' => 'Error inserting request: ' . $conn->error]);
        $stmt->close();
        exit;
    }

    $stmt->close();

    echo json_encode(['status' => 'success', 'message' => 'Test request saved successfully.']);
    exit;
}

echo json_encode(['status' => 'error', 'message' => 'Unknown action.']);
