// js/patient_test_requests.js

document.addEventListener("DOMContentLoaded", () => {
    // ===== Sidebar toggle (same pattern as inventory.js) =====
    const sidebar    = document.querySelector(".sidebar");
    const main       = document.querySelector(".main");
    const toggleBtn  = document.getElementById("sidebarToggle");
    const toggleIcon = toggleBtn ? toggleBtn.querySelector("i") : null;

    if (toggleBtn && toggleIcon) {
        toggleBtn.addEventListener("click", () => {
            sidebar.classList.toggle("collapsed");
            main.classList.toggle("collapsed-main");

            if (sidebar.classList.contains("collapsed")) {
                toggleIcon.classList.remove("fa-angle-left");
                toggleIcon.classList.add("fa-angle-right");
            } else {
                toggleIcon.classList.remove("fa-angle-right");
                toggleIcon.classList.add("fa-angle-left");
            }
        });
    }

    // ===== Modal elements =====
    const modal        = document.getElementById("ptrModal");
    const modalClose   = document.getElementById("ptrModalClose");
    const modalCancel  = document.getElementById("ptrModalCancel");
    const btnNew       = document.getElementById("btnNewRequest");
    const form         = document.getElementById("ptrForm");

    const requestDatetimeInput = document.getElementById("ptrRequestDatetime");
    const testTypeSelect       = document.getElementById("ptrTestType");
    const testPriceInput       = document.getElementById("ptrTestPrice");
    const otherRow             = document.getElementById("ptrOthersRow");
    const otherNameInput       = document.getElementById("ptrOtherTestName");
    const otherPriceInput      = document.getElementById("ptrOtherTestPrice");

    const packageSelect        = document.getElementById("ptrPackageName");
    const packagePriceInput    = document.getElementById("ptrPackagePrice");
    const totalAmountInput     = document.getElementById("ptrTotalAmount");

    const execDetails          = document.getElementById("ptrExecutiveDetails");
    const diabDetails          = document.getElementById("ptrDiabeticDetails");
    const execAddonCheckbox    = document.getElementById("ptrExecAddon");
    const diabAddonCheckbox    = document.getElementById("ptrDiabAddon");

    // ===== Price maps =====
    const TEST_PRICES = {
        "FBS": 150,
        "SERUM URIC ACID": 250,
        "CREATININE": 350,
        "TRIGLYCERIDES": 350,
        "HDL": 300,
        "LDL": 250,
        "SGPT": 300,
        "SGOT": 300,
        "BUN": 250,
        "TSH": 700,
        "T3": 700,
        "T4": 700,
        "FT4": 800,
        "FT3": 800,
        "HbA1c": 1000,
        "PSA": 1100
    };

    const PACKAGE_PRICES = {
        "EXECUTIVE TEST PACKAGE": 1200,
        "DIABETIC TEST PACKAGE": 1900
    };

    const ADDON_PRICE_EXEC = 200;
    const ADDON_PRICE_DIAB = 200;

    function setNowToRequestDate() {
        if (!requestDatetimeInput) return;
        const now = new Date();
        const pad = (n) => (n < 10 ? "0" + n : n);
        const local = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
            now.getDate()
        )}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
        requestDatetimeInput.value = local;
    }

    function openModal() {
        if (!modal) return;
        modal.classList.add("open");
        modal.style.display = "flex";
        setNowToRequestDate();
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove("open");
        modal.style.display = "none";
        if (form) form.reset();
        // Reset extra fields
        if (otherRow) otherRow.style.display = "none";
        if (packagePriceInput) packagePriceInput.value = "";
        if (totalAmountInput) totalAmountInput.value = "";
        if (execDetails) execDetails.style.display = "none";
        if (diabDetails) diabDetails.style.display = "none";
        if (execAddonCheckbox) execAddonCheckbox.checked = false;
        if (diabAddonCheckbox) diabAddonCheckbox.checked = false;
    }

    if (btnNew)      btnNew.addEventListener("click", openModal);
    if (modalClose)  modalClose.addEventListener("click", closeModal);
    if (modalCancel) modalCancel.addEventListener("click", closeModal);

    // ===== Pricing helpers =====
    function updateTestPrice() {
        const testType = testTypeSelect.value;

        if (testType === "OTHERS") {
            // Show others row, let user type price
            if (otherRow) otherRow.style.display = "grid";
            testPriceInput.value = otherPriceInput.value || "";
            testPriceInput.readOnly = false;
        } else {
            if (otherRow) otherRow.style.display = "none";
            if (otherNameInput) otherNameInput.value = "";
            if (otherPriceInput) otherPriceInput.value = "";
            const price = TEST_PRICES[testType] || 0;
            testPriceInput.value = price > 0 ? price.toFixed(2) : "";
            testPriceInput.readOnly = true;
        }

        updateTotalAmount();
    }

    function updatePackageUI() {
        const pkg = packageSelect.value;

        if (pkg === "EXECUTIVE TEST PACKAGE") {
            packagePriceInput.value = PACKAGE_PRICES[pkg].toFixed(2);
            if (execDetails) execDetails.style.display = "block";
            if (diabDetails) diabDetails.style.display = "none";
        } else if (pkg === "DIABETIC TEST PACKAGE") {
            packagePriceInput.value = PACKAGE_PRICES[pkg].toFixed(2);
            if (execDetails) execDetails.style.display = "none";
            if (diabDetails) diabDetails.style.display = "block";
        } else {
            packagePriceInput.value = "";
            if (execDetails) execDetails.style.display = "none";
            if (diabDetails) diabDetails.style.display = "none";
            if (execAddonCheckbox) execAddonCheckbox.checked = false;
            if (diabAddonCheckbox) diabAddonCheckbox.checked = false;
        }

        updateTotalAmount();
    }

    function updateTotalAmount() {
        let testPrice = parseFloat(testPriceInput.value || "0");

        // For OTHERS, override with other price if present
        if (testTypeSelect.value === "OTHERS" && otherPriceInput && otherPriceInput.value !== "") {
            testPrice = parseFloat(otherPriceInput.value || "0");
            if (!isNaN(testPrice)) {
                testPriceInput.value = testPrice.toFixed(2);
            }
        }

        let pkgPrice = parseFloat(packagePriceInput.value || "0");
        let addons   = 0;

        if (packageSelect.value === "EXECUTIVE TEST PACKAGE" && execAddonCheckbox && execAddonCheckbox.checked) {
            addons += ADDON_PRICE_EXEC;
        }
        if (packageSelect.value === "DIABETIC TEST PACKAGE" && diabAddonCheckbox && diabAddonCheckbox.checked) {
            addons += ADDON_PRICE_DIAB;
        }

        const total = (isNaN(testPrice) ? 0 : testPrice) +
                      (isNaN(pkgPrice) ? 0 : pkgPrice) +
                      addons;

        totalAmountInput.value = total > 0 ? total.toFixed(2) : "";
    }

    if (testTypeSelect)   testTypeSelect.addEventListener("change", updateTestPrice);
    if (otherPriceInput)  otherPriceInput.addEventListener("input", updateTotalAmount);
    if (packageSelect)    packageSelect.addEventListener("change", updatePackageUI);
    if (execAddonCheckbox) execAddonCheckbox.addEventListener("change", updateTotalAmount);
    if (diabAddonCheckbox) diabAddonCheckbox.addEventListener("change", updateTotalAmount);

    if (testPriceInput)   testPriceInput.addEventListener("input", updateTotalAmount);
    if (packagePriceInput) packagePriceInput.addEventListener("input", updateTotalAmount);

    // ===== Form submit (AJAX) =====
    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const fd = new FormData(form);

            fetch("../php/patient_test_requests_actions.php", {
                method: "POST",
                body: fd
            })
                .then((res) => res.json())
                .then((data) => {
                    alert(data.message || "Saved.");
                    if (data.status === "success") {
                        window.location.reload();
                    }
                })
                .catch((err) => {
                    console.error(err);
                    alert("Error saving test request.");
                });
        });
    }

    // ===== Filters (search, department, status) =====
    const searchInput    = document.getElementById("filterSearchBox");
    const deptFilter     = document.getElementById("departmentFilter");
    const statusFilter   = document.getElementById("statusFilter");
    const resetFilters   = document.getElementById("resetFilters");
    const tableBody      = document.getElementById("testRequestsBody");

    function applyFilters() {
        if (!tableBody) return;

        const q     = (searchInput && searchInput.value ? searchInput.value : "").toLowerCase();
        const dept  = deptFilter ? deptFilter.value.toLowerCase() : "";
        const stat  = statusFilter ? statusFilter.value.toLowerCase() : "";

        const rows = tableBody.querySelectorAll("tr");
        rows.forEach((row) => {
            const patient = (row.dataset.patient || "").toLowerCase();
            const test    = (row.dataset.test || "").toLowerCase();
            const rDept   = (row.dataset.dept || "").toLowerCase();
            const rStat   = (row.dataset.status || "").toLowerCase();

            // Skip empty row (no data attributes)
            if (!row.dataset) return;

            const matchesText =
                patient.includes(q) ||
                test.includes(q) ||
                row.innerText.toLowerCase().includes(q);

            const matchesDept = !dept || rDept === dept;
            const matchesStat = !stat || rStat === stat;

            row.style.display = (matchesText && matchesDept && matchesStat) ? "" : "none";
        });
    }

    if (searchInput)  searchInput.addEventListener("input", applyFilters);
    if (deptFilter)   deptFilter.addEventListener("change", applyFilters);
    if (statusFilter) statusFilter.addEventListener("change", applyFilters);

    if (resetFilters) {
        resetFilters.addEventListener("click", () => {
            if (searchInput)  searchInput.value = "";
            if (deptFilter)   deptFilter.value = "";
            if (statusFilter) statusFilter.value = "";
            applyFilters();
        });
    }
});
