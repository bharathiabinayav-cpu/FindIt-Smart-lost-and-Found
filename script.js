
let reports = JSON.parse(localStorage.getItem("reports")) || [];

function showForm(type) {
    document.getElementById("formArea").innerHTML = `
        <h2>Report ${type} Item</h2>

        <form onsubmit="submitReport(event, '${type}')">
            <label>Item Name:</label><br>
            <input type="text" id="itemName" required><br><br>

            <label>Category:</label><br>
            <select id="category" required>
                <option value="">Select Category</option>
                <option>ID Card</option>
                <option>Books</option>
                <option>Electronics</option>
                <option>Water Bottle</option>
                <option>Others</option>
            </select><br><br>

            <label>Location:</label><br>
            <input type="text" id="location" required><br><br>

            <label>Date:</label><br>
            <input type="date" id="date" required><br><br>

            <label>Description:</label><br>
            <textarea id="description" required></textarea><br><br>

            <label>Upload Item Photo:</label><br>
            <input type="file" id="itemImage" accept="image/*"><br><br>

            <button type="submit">Submit Report</button>
        </form>
    `;
}

function submitReport(event, type) {
    event.preventDefault();

    const file = document.getElementById("itemImage").files[0];

    if (file && file.size > 1024 * 1024) {
        alert("Please select an image smaller than 1 MB.");
        return;
    }

    function saveReport(imageData) {
        const report = {
            type: type,
            name: document.getElementById("itemName").value,
            category: document.getElementById("category").value,
            location: document.getElementById("location").value,
            date: document.getElementById("date").value,
            description: document.getElementById("description").value,
            image: imageData,
            resolved: false
        };

        reports.push(report);
        localStorage.setItem("reports", JSON.stringify(reports));

        alert("Your report has been submitted!");

        document.getElementById("formArea").innerHTML = "";
        displayReports();
    }

    if (file) {
        const reader = new FileReader();

        reader.onload = function() {
            saveReport(reader.result);
        };

        reader.readAsDataURL(file);
    } else {
        saveReport("");
    }
}

function displayReports(filterType = "All") {
    const reportList = document.getElementById("reportList");

    if (!reportList) return;

    reportList.innerHTML = "";

    reports.forEach(function(report, index) {

        if (filterType !== "All" && report.type !== filterType) {
            return;
        }

        const card = document.createElement("div");

        card.innerHTML = `
            <h3>${report.name}</h3>
            <p>Status: ${report.type}</p>
            <p>Category: ${report.category}</p>
            <p>Location: ${report.location}</p>
            <p>Date: ${report.date}</p>
            <p>Description: ${report.description}</p>

            <p>Return Status:
                ${report.resolved ? "Returned" : "Not Yet Returned"}
            </p>

            ${report.image ? `<img src="${report.image}" width="150">` : ""}

            ${!report.resolved ? `
                <button onclick="markResolved(${index})">
                    Mark as Returned
                </button>
            ` : ""}

            <button onclick="deleteReport(${index})">
                Delete Report
            </button>
            <hr>
        `;

        reportList.appendChild(card);
    });

    updateDashboard();
}

function markResolved(index) {
    reports[index].resolved = true;

    localStorage.setItem("reports", JSON.stringify(reports));

    displayReports();

    alert("Item marked as returned!");
}

function deleteReport(index) {
    if (confirm("Are you sure you want to delete this report?")) {
        reports.splice(index, 1);

        localStorage.setItem("reports", JSON.stringify(reports));

        displayReports();

        alert("Report deleted successfully!");
    }
}

function updateDashboard() {
    const lost = reports.filter(r => r.type === "Lost").length;
    const found = reports.filter(r => r.type === "Found").length;
    const returned = reports.filter(r => r.resolved === true).length;

    document.getElementById("lostCount").textContent = lost;
    document.getElementById("foundCount").textContent = found;
    document.getElementById("returnedCount").textContent = returned;
}

function searchItems() {
    const searchText = document.getElementById("searchBox").value.toLowerCase();

    const filteredReports = reports.filter(function(report) {
        return report.name.toLowerCase().includes(searchText);
    });

    const reportList = document.getElementById("reportList");
    reportList.innerHTML = "";

    filteredReports.forEach(function(report) {
        const card = document.createElement("div");

        card.innerHTML = `
            <h3>${report.name}</h3>
            <p>Status: ${report.type}</p>
            <p>Category: ${report.category}</p>
            <p>Location: ${report.location}</p>
        `;

        reportList.appendChild(card);
    });
}

function showDateTime() {
    const now = new Date();

    document.getElementById("currentDateTime").textContent =
        now.toLocaleString();
}

showDateTime();
setInterval(showDateTime, 1000);

window.onload = function() {
    displayReports();
    updateDashboard();
};
