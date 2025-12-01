<?php
session_start();
include 'db_connect.php'; // same folder as this file

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $username = trim($_POST['username']);
    $password = $_POST['password'];

    // Prepare query
    $stmt = $conn->prepare("SELECT * FROM users WHERE username = ?");
    if (!$stmt) {
        die("Prepare failed: " . $conn->error);
    }
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result && $result->num_rows === 1) {
        $user = $result->fetch_assoc();

        if (password_verify($password, $user['password'])) {
            // ✅ Set session variables
            $_SESSION['user_id']  = $user['user_id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['role']     = $user['role'];
            $_SESSION['fullname'] = $user['fullname'] ?? $user['username'];

            header("Location: ../php/dashboard.php");
            exit();
        } else {
            echo "<script>alert('Incorrect username or password'); window.history.back();</script>";
        }
    } else {
        echo "<script>alert('Account not found'); window.history.back();</script>";
    }

    $stmt->close();
    $conn->close();
}
?>
